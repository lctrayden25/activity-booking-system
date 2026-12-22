import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const dataDir = path.join(process.cwd(), "data");
const defaultPath = path.join(dataDir, "app.db");

let db: Database.Database | null = null;
let dbPath = process.env.SQLITE_PATH ?? defaultPath;

export function setDbPathForTests(nextPath: string) {
  dbPath = nextPath;
  if (db) {
    db.close();
    db = null;
  }
}

export function getDb(): Database.Database {
  if (db) return db;
  dbPath = process.env.SQLITE_PATH ?? dbPath;
  if (dbPath !== ":memory:") {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  db = new Database(dbPath);
  db.pragma("foreign_keys = ON");
  db.pragma('journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('client', 'staff'))
    );
    CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      capacity INTEGER NOT NULL CHECK (capacity > 0)
    );
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      activity_id INTEGER NOT NULL REFERENCES activities(id),
      client_id INTEGER NOT NULL REFERENCES users(id),
      status TEXT NOT NULL CHECK (status IN ('active', 'cancelled')),
      created_by INTEGER NOT NULL REFERENCES users(id),
      created_at TEXT NOT NULL,
      cancelled_by INTEGER REFERENCES users(id),
      cancelled_at TEXT
    );

    CREATE UNIQUE INDEX IF NOT EXISTS bookings_one_active_per_client
      ON bookings (activity_id, client_id)
      WHERE status = 'active';
  `);

  // <CREATE UNIQUE INDEX IF NOT EXISTS bookings_one_active_per_client> add duplicate checking on database level

  return db;
}

export function resetDbForTests() {
  setDbPathForTests(":memory:");
  const database = getDb();
  database.exec(`
    DELETE FROM bookings;
    DELETE FROM activities;
    DELETE FROM users;
  `);
}
