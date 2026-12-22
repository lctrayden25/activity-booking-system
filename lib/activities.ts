import { getDb } from "@/lib/db";
import { hasActivityStarted, timesOverlap } from "@/lib/time";
import type { Activity } from "@/lib/types";

type ActivityRow = {
  id: number;
  title: string;
  description: string | null;
  date: string;
  start_time: string;
  end_time: string;
  capacity: number;
};

export function mapActivity(row: ActivityRow): Activity {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    date: row.date,
    startTime: row.start_time,
    endTime: row.end_time,
    capacity: row.capacity,
  };
}

export function getActivityById(id: number): Activity | null {
  const row = getDb()
    .prepare(
      "SELECT id, title, description, date, start_time, end_time, capacity FROM activities WHERE id = ?",
    )
    .get(id) as ActivityRow | undefined;
  return row ? mapActivity(row) : null;
}

export function listActivitiesWithCapacity(now: Date = new Date()) {
  const rows = getDb()
    .prepare(
      `SELECT a.id, a.title, a.description, a.date, a.start_time, a.end_time, a.capacity,
              COUNT(b.id) AS active_count
       FROM activities a
       LEFT JOIN bookings b ON b.activity_id = a.id AND b.status = 'active'
       GROUP BY a.id
       ORDER BY a.date, a.start_time`,
    )
    .all() as Array<ActivityRow & { active_count: number }>;

  return rows.map((row) => ({
    ...mapActivity(row),
    remainingCapacity: row.capacity - row.active_count,
    started: hasActivityStarted(row.date, row.start_time, now),
  }));
}

export function createActivity(input: {
  title: string;
  description: string | null;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
}): { ok: true; activityId: number } | { ok: false; error: string } {
  const error = validateActivityInput(input);
  if (error) return { ok: false, error };
  const result = getDb()
    .prepare(
      `INSERT INTO activities (title, description, date, start_time, end_time, capacity)
       VALUES (@title, @description, @date, @startTime, @endTime, @capacity)`,
    )
    .run(input);
  return { ok: true, activityId: Number(result.lastInsertRowid) };
}

export function updateActivity(
  id: number,
  input: {
    title: string;
    description: string | null;
    date: string;
    startTime: string;
    endTime: string;
    capacity: number;
  },
): { ok: true } | { ok: false; error: string } {
  const error = validateActivityInput(input);
  if (error) return { ok: false, error };

  const db = getDb();
  const run = db.transaction(() => {
    const current = getActivityById(id);
    if (!current) return { ok: false as const, error: "Activity not found" };

    const activeCount = (
      db
        .prepare("SELECT COUNT(*) AS count FROM bookings WHERE activity_id = ? AND status = 'active'")
        .get(id) as { count: number }
    ).count;
    if (input.capacity < activeCount) {
      return { ok: false as const, error: "Capacity cannot be lower than current bookings" };
    }

    const timeChanged =
      current.date !== input.date ||
      current.startTime !== input.startTime ||
      current.endTime !== input.endTime;
    if (timeChanged && wouldOverlapBookedClients(id, input)) {
      return { ok: false as const, error: "This change would overlap an existing client booking" };
    }

    db.prepare(
      `UPDATE activities
       SET title = @title, description = @description, date = @date,
           start_time = @startTime, end_time = @endTime, capacity = @capacity
       WHERE id = @id`,
    ).run({ id, ...input });

    return { ok: true as const };
  });

  return run.immediate();
}

function validateActivityInput(input: {
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
}): string | null {
  if (!input.title.trim()) return "Title is required";
  if (!input.date) return "Date is required";
  if (input.startTime >= input.endTime) return "Start time must be before end time";
  if (!Number.isInteger(input.capacity) || input.capacity <= 0) {
    return "Capacity must be a positive integer";
  }
  return null;
}

function wouldOverlapBookedClients(
  activityId: number,
  input: { date: string; startTime: string; endTime: string },
): boolean {
  const clientIds = getDb()
    .prepare("SELECT client_id FROM bookings WHERE activity_id = ? AND status = 'active'")
    .all(activityId) as Array<{ client_id: number }>;

  for (const { client_id } of clientIds) {
    const others = getDb()
      .prepare(
        `SELECT a.date, a.start_time, a.end_time
         FROM bookings b
         JOIN activities a ON a.id = b.activity_id
         WHERE b.client_id = ? AND b.status = 'active' AND b.activity_id != ?`,
      )
      .all(client_id, activityId) as Array<{ date: string; start_time: string; end_time: string }>;
    if (
      others.some(
        (other) =>
          other.date === input.date &&
          timesOverlap(other.start_time, other.end_time, input.startTime, input.endTime),
      )
    ) {
      return true;
    }
  }
  return false;
}
