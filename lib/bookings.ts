import { getDb } from "@/lib/db";
import { getActivityById } from "@/lib/activities";
import { getUserById } from "@/lib/users";
import { hasActivityStarted, timesOverlap } from "@/lib/time";
import type { BookingStatus } from "@/lib/types";

type Result<T> = ({ ok: true } & T) | { ok: false; error: string };

export function createBooking(input: {
  actorId: number;
  clientId: number;
  activityId: number;
  now?: Date;
}): Result<{ bookingId: number }> {
  const now = input.now ?? new Date();
  const actor = getUserById(input.actorId);
  const client = getUserById(input.clientId);
  const activity = getActivityById(input.activityId);
  if (!actor || !client || !activity) return { ok: false, error: "Booking not found" };
  if (client.role !== "client") return { ok: false, error: "Forbidden" };
  if (actor.role === "client" && actor.id !== client.id) return { ok: false, error: "Forbidden" };
  if (actor.role !== "client" && actor.role !== "staff") return { ok: false, error: "Forbidden" };
  if (hasActivityStarted(activity.date, activity.startTime, now)) {
    return { ok: false, error: "Activity has already started" };
  }

  const db = getDb();
  const run = db.transaction(() => {
    const duplicate = db
      .prepare(
        "SELECT id FROM bookings WHERE activity_id = ? AND client_id = ? AND status = 'active'",
      )
      .get(activity.id, client.id);
    if (duplicate) {
      return { ok: false as const, error: "You already have an active booking for this activity" };
    }

    const activeCount = (
      db
        .prepare("SELECT COUNT(*) AS count FROM bookings WHERE activity_id = ? AND status = 'active'")
        .get(activity.id) as { count: number }
    ).count;
    if (activeCount >= activity.capacity) {
      return { ok: false as const, error: "Activity is full" };
    }

    const others = db
      .prepare(
        `SELECT a.date, a.start_time, a.end_time
         FROM bookings b
         JOIN activities a ON a.id = b.activity_id
         WHERE b.client_id = ? AND b.status = 'active'`,
      )
      .all(client.id) as Array<{ date: string; start_time: string; end_time: string }>;
    const overlaps = others.some(
      (other) =>
        other.date === activity.date &&
        timesOverlap(other.start_time, other.end_time, activity.startTime, activity.endTime),
    );
    if (overlaps) {
      return { ok: false as const, error: "This booking overlaps another active booking" };
    }

    const inserted = db
      .prepare(
        `INSERT INTO bookings (activity_id, client_id, status, created_by, created_at)
         VALUES (?, ?, 'active', ?, ?)`,
      )
      .run(activity.id, client.id, actor.id, now.toISOString());
    return { ok: true as const, bookingId: Number(inserted.lastInsertRowid) };
  });

  return run.immediate();
}

export function cancelBooking(input: {
  actorId: number;
  bookingId: number;
  now?: Date;
}): { ok: true } | { ok: false; error: string } {
  const now = input.now ?? new Date();
  const db = getDb();

  const run = db.transaction(() => {
    const actor = getUserById(input.actorId);
    if (!actor) return { ok: false as const, error: "Forbidden" };

    const booking = db
      .prepare("SELECT id, activity_id, client_id, status FROM bookings WHERE id = ?")
      .get(input.bookingId) as
      | { id: number; activity_id: number; client_id: number; status: BookingStatus }
      | undefined;
    if (!booking || booking.status !== "active") {
      return { ok: false as const, error: "Booking not found" };
    }
    if (actor.role === "client" && actor.id !== booking.client_id) {
      return { ok: false as const, error: "Forbidden" };
    }
    if (actor.role !== "client" && actor.role !== "staff") {
      return { ok: false as const, error: "Forbidden" };
    }

    const activity = getActivityById(booking.activity_id);
    if (!activity) return { ok: false as const, error: "Booking not found" };
    if (hasActivityStarted(activity.date, activity.startTime, now)) {
      return { ok: false as const, error: "Activity has already started" };
    }

    const updated = db
      .prepare(
        `UPDATE bookings
         SET status = 'cancelled', cancelled_by = ?, cancelled_at = ?
         WHERE id = ? AND status = 'active'`,
      )
      .run(actor.id, now.toISOString(), booking.id);

    if (updated.changes === 0) {
      return { ok: false as const, error: "Booking not found" };
    }
    return { ok: true as const };
  });

  return run.immediate();
}

export function listClientBookings(clientId: number) {
  return getDb()
    .prepare(
      `SELECT b.id, b.status, b.created_at, b.cancelled_at,
              a.title, a.date, a.start_time, a.end_time, 
              u.name AS cancelled_by_name, u.role AS cancelled_by_role
       FROM bookings b
       JOIN activities a ON a.id = b.activity_id
       LEFT JOIN users u ON u.id = b.cancelled_by
       WHERE b.client_id = ?
       ORDER BY a.date, a.start_time`,
    )
    .all(clientId);
}

export function listActivityBookings(activityId: number) {
  return getDb()
    .prepare(
      `SELECT b.id, b.status, b.created_at, b.cancelled_at,
              u.name AS client_name, u.email AS client_email
       FROM bookings b
       JOIN users u ON u.id = b.client_id
       WHERE b.activity_id = ?
       ORDER BY b.created_at`,
    )
    .all(activityId);
}
