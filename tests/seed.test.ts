import { beforeEach, expect, test } from "vitest";
import { getDb, resetDbForTests } from "@/lib/db";
import { seedDatabase } from "@/lib/seed";
import { verifyPassword } from "@/lib/password";

beforeEach(() => {
  resetDbForTests();
});

test("seed creates staff, two clients, and a started activity", () => {
  seedDatabase();
  const db = getDb();
  const users = db.prepare("SELECT email, role, password_hash FROM users ORDER BY email").all() as Array<{
    email: string;
    role: string;
    password_hash: string;
  }>;
  expect(users.map((user) => user.email)).toEqual([
    "alice@example.com",
    "bob@example.com",
    "staff@example.com",
  ]);
  expect(users.find((user) => user.email === "staff@example.com")?.role).toBe("staff");
  expect(verifyPassword("password123", users[0].password_hash)).toBe(true);

  const activities = db.prepare("SELECT title, date FROM activities").all() as Array<{
    title: string;
    date: string;
  }>;
  expect(activities.length).toBeGreaterThanOrEqual(3);
});
