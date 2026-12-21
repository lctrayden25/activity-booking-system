import { beforeEach, expect, test } from "vitest";
import { resetDbForTests, getDb } from "@/lib/db";
import { seedDatabase } from "@/lib/seed";
import { createBooking, cancelBooking, listClientBookings } from "@/lib/bookings";
import { activityStartInstant } from "@/lib/time";

function ids() {
  const db = getDb();
  const staff = db.prepare("SELECT id FROM users WHERE email = ?").get("staff@example.com") as { id: number };
  const alice = db.prepare("SELECT id FROM users WHERE email = ?").get("alice@example.com") as { id: number };
  const bob = db.prepare("SELECT id FROM users WHERE email = ?").get("bob@example.com") as { id: number };
  const yoga = db.prepare("SELECT id, date, start_time FROM activities WHERE title = ?").get("Morning Yoga") as {
    id: number;
    date: string;
    start_time: string;
  };
  const swim = db.prepare("SELECT id FROM activities WHERE title = ?").get("Midday Swim") as { id: number };
  const past = db.prepare("SELECT id FROM activities WHERE title = ?").get("Past Workshop") as { id: number };
  return { staff: staff.id, alice: alice.id, bob: bob.id, yoga, swim: swim.id, past: past.id };
}

beforeEach(() => {
  resetDbForTests();
  seedDatabase();
});

test("full activity is rejected", () => {
  const { alice, bob, yoga } = ids();
  const now = activityStartInstant(yoga.date, "08:00");
  expect(createBooking({ actorId: alice, clientId: alice, activityId: yoga.id, now }).ok).toBe(true);
  expect(createBooking({ actorId: bob, clientId: bob, activityId: yoga.id, now }).ok).toBe(true);
  getDb()
    .prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)")
    .run("Cara Ng", "cara@example.com", "x", "client");
  const cara = getDb().prepare("SELECT id FROM users WHERE email = ?").get("cara@example.com") as {
    id: number;
  };
  const third = createBooking({ actorId: cara.id, clientId: cara.id, activityId: yoga.id, now });
  expect(third).toEqual({ ok: false, error: "Activity is full" });
});

test("duplicate active booking is rejected", () => {
  const { alice, yoga } = ids();
  const now = activityStartInstant(yoga.date, "08:00");
  expect(createBooking({ actorId: alice, clientId: alice, activityId: yoga.id, now }).ok).toBe(true);
  expect(createBooking({ actorId: alice, clientId: alice, activityId: yoga.id, now })).toEqual({
    ok: false,
    error: "You already have an active booking for this activity",
  });
});

test("overlapping booking is rejected", () => {
  const { alice, yoga } = ids();
  const db = getDb();
  db.prepare(
    "INSERT INTO activities (title, description, date, start_time, end_time, capacity) VALUES (?, ?, ?, ?, ?, ?)",
  ).run("Overlap Class", null, yoga.date, "10:30", "11:30", 5);
  const overlap = db.prepare("SELECT id FROM activities WHERE title = ?").get("Overlap Class") as { id: number };
  const now = activityStartInstant(yoga.date, "08:00");
  expect(createBooking({ actorId: alice, clientId: alice, activityId: yoga.id, now }).ok).toBe(true);
  expect(createBooking({ actorId: alice, clientId: alice, activityId: overlap.id, now })).toEqual({
    ok: false,
    error: "This booking overlaps another active booking",
  });
});

test("adjacent slots are allowed", () => {
  const { alice, yoga, swim } = ids();
  const now = activityStartInstant(yoga.date, "08:00");
  expect(createBooking({ actorId: alice, clientId: alice, activityId: yoga.id, now }).ok).toBe(true);
  expect(createBooking({ actorId: alice, clientId: alice, activityId: swim, now }).ok).toBe(true);
});

test("booking after start is rejected", () => {
  const { alice, past } = ids();
  expect(createBooking({ actorId: alice, clientId: alice, activityId: past })).toEqual({
    ok: false,
    error: "Activity has already started",
  });
});

test("cancellation after start is rejected", () => {
  const { alice, yoga } = ids();
  const before = activityStartInstant(yoga.date, "08:00");
  const created = createBooking({ actorId: alice, clientId: alice, activityId: yoga.id, now: before });
  expect(created.ok).toBe(true);
  if (!created.ok) return;
  const after = activityStartInstant(yoga.date, "10:00");
  expect(cancelBooking({ actorId: alice, bookingId: created.bookingId, now: after })).toEqual({
    ok: false,
    error: "Activity has already started",
  });
});

test("rebooking after cancellation is allowed", () => {
  const { alice, yoga } = ids();
  const now = activityStartInstant(yoga.date, "08:00");
  const created = createBooking({ actorId: alice, clientId: alice, activityId: yoga.id, now });
  expect(created.ok).toBe(true);
  if (!created.ok) return;
  expect(cancelBooking({ actorId: alice, bookingId: created.bookingId, now }).ok).toBe(true);
  expect(createBooking({ actorId: alice, clientId: alice, activityId: yoga.id, now }).ok).toBe(true);
});

test("client cannot cancel another client's booking", () => {
  const { alice, bob, yoga } = ids();
  const now = activityStartInstant(yoga.date, "08:00");
  const created = createBooking({ actorId: alice, clientId: alice, activityId: yoga.id, now });
  expect(created.ok).toBe(true);
  if (!created.ok) return;
  expect(cancelBooking({ actorId: bob, bookingId: created.bookingId, now })).toEqual({
    ok: false,
    error: "Forbidden",
  });
});

test("client history does not include another client's bookings", () => {
  const { alice, bob, yoga } = ids();
  const now = activityStartInstant(yoga.date, "08:00");
  createBooking({ actorId: alice, clientId: alice, activityId: yoga.id, now });
  expect(listClientBookings(bob)).toEqual([]);
});

test("staff booking on behalf of a client still follows capacity rules", () => {
  const { staff, alice, bob, yoga } = ids();
  const now = activityStartInstant(yoga.date, "08:00");
  expect(createBooking({ actorId: staff, clientId: alice, activityId: yoga.id, now }).ok).toBe(true);
  expect(createBooking({ actorId: staff, clientId: bob, activityId: yoga.id, now }).ok).toBe(true);
  const db = getDb();
  db.prepare(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
  ).run("Cara Ng", "cara@example.com", "x", "client");
  const cara = db.prepare("SELECT id FROM users WHERE email = ?").get("cara@example.com") as { id: number };
  expect(createBooking({ actorId: staff, clientId: cara.id, activityId: yoga.id, now })).toEqual({
    ok: false,
    error: "Activity is full",
  });
});

test("staff-created booking records staff as creator and client as owner", () => {
  const { staff, alice, yoga } = ids();
  const now = activityStartInstant(yoga.date, "08:00");
  const created = createBooking({ actorId: staff, clientId: alice, activityId: yoga.id, now });
  expect(created.ok).toBe(true);
  if (!created.ok) return;
  const row = getDb()
    .prepare("SELECT client_id, created_by, status FROM bookings WHERE id = ?")
    .get(created.bookingId) as { client_id: number; created_by: number; status: string };
  expect(row).toEqual({ client_id: alice, created_by: staff, status: "active" });
});
