import { getDb } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { addDays, todayInHongKong } from "@/lib/time";

export function seedDatabase() {
  const db = getDb();
  const userCount = db.prepare("SELECT COUNT(*) AS count FROM users").get() as { count: number };
  if (userCount.count > 0) return;

  const insertUser = db.prepare(
    "INSERT INTO users (name, email, password_hash, role) VALUES (@name, @email, @passwordHash, @role)",
  );
  const passwordHash = hashPassword("password123");
  insertUser.run({ name: "Staff User", email: "staff@example.com", passwordHash, role: "staff" });
  insertUser.run({ name: "Alice Chen", email: "alice@example.com", passwordHash, role: "client" });
  insertUser.run({ name: "Bob Lee", email: "bob@example.com", passwordHash, role: "client" });

  const today = todayInHongKong();
  const insertActivity = db.prepare(`
    INSERT INTO activities (title, description, date, start_time, end_time, capacity)
    VALUES (@title, @description, @date, @startTime, @endTime, @capacity)
  `);
  insertActivity.run({
    title: "Morning Yoga",
    description: "Beginner session",
    date: addDays(today, 10), // in case activity is end when you test the app, edit the date to a future date
    startTime: "10:00",
    endTime: "11:00",
    capacity: 2,
  });
  insertActivity.run({
    title: "Midday Swim",
    description: null,
    date: addDays(today, 10),
    startTime: "11:00",
    endTime: "12:00",
    capacity: 4,
  });
  insertActivity.run({
    title: "Past Workshop",
    description: "Already started demo activity",
    date: addDays(today, -1),
    startTime: "09:00",
    endTime: "10:00",
    capacity: 5,
  });
}

export function ensureReady() {
  getDb();
  seedDatabase();
}
