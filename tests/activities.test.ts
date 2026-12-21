import { beforeEach, expect, test } from "vitest";
import { resetDbForTests, getDb } from "@/lib/db";
import { seedDatabase } from "@/lib/seed";
import { createBooking } from "@/lib/bookings";
import { createActivity, updateActivity } from "@/lib/activities";
import { activityStartInstant } from "@/lib/time";

beforeEach(() => {
  resetDbForTests();
  seedDatabase();
});

test("capacity cannot drop below current active bookings", () => {
  const db = getDb();
  const alice = db.prepare("SELECT id FROM users WHERE email = ?").get("alice@example.com") as { id: number };
  const bob = db.prepare("SELECT id FROM users WHERE email = ?").get("bob@example.com") as { id: number };
  const yoga = db.prepare("SELECT id, date, title, description, start_time, end_time FROM activities WHERE title = ?").get("Morning Yoga") as {
    id: number;
    date: string;
    title: string;
    description: string | null;
    start_time: string;
    end_time: string;
  };
  const now = activityStartInstant(yoga.date, "08:00");
  createBooking({ actorId: alice.id, clientId: alice.id, activityId: yoga.id, now });
  createBooking({ actorId: bob.id, clientId: bob.id, activityId: yoga.id, now });
  expect(
    updateActivity(yoga.id, {
      title: yoga.title,
      description: yoga.description,
      date: yoga.date,
      startTime: yoga.start_time,
      endTime: yoga.end_time,
      capacity: 1,
    }),
  ).toEqual({ ok: false, error: "Capacity cannot be lower than current bookings" });
});

test("time edit that overlaps a booked client's other activity is rejected", () => {
  const db = getDb();
  const alice = db.prepare("SELECT id FROM users WHERE email = ?").get("alice@example.com") as { id: number };
  const yoga = db.prepare("SELECT id, date FROM activities WHERE title = ?").get("Morning Yoga") as { id: number; date: string };
  const swim = db.prepare("SELECT id, title, description, date, start_time, end_time, capacity FROM activities WHERE title = ?").get("Midday Swim") as {
    id: number;
    title: string;
    description: string | null;
    date: string;
    start_time: string;
    end_time: string;
    capacity: number;
  };
  const now = activityStartInstant(yoga.date, "08:00");
  createBooking({ actorId: alice.id, clientId: alice.id, activityId: yoga.id, now });
  createBooking({ actorId: alice.id, clientId: alice.id, activityId: swim.id, now });
  expect(
    updateActivity(swim.id, {
      title: swim.title,
      description: swim.description,
      date: swim.date,
      startTime: "10:30",
      endTime: "11:30",
      capacity: swim.capacity,
    }),
  ).toEqual({ ok: false, error: "This change would overlap an existing client booking" });
});

test("createActivity rejects inverted times", () => {
  expect(
    createActivity({
      title: "Bad",
      description: null,
      date: "2026-12-30",
      startTime: "12:00",
      endTime: "11:00",
      capacity: 3,
    }),
  ).toEqual({ ok: false, error: "Start time must be before end time" });
});
