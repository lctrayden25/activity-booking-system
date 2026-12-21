import { getDb } from "@/lib/db";
import type { Role, SessionUser, User } from "@/lib/types";

function mapUser(row: {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: Role;
}): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role,
  };
}

export function getUserByEmail(email: string): User | null {
  const row = getDb()
    .prepare("SELECT id, name, email, password_hash, role FROM users WHERE email = ?")
    .get(email) as
    | { id: number; name: string; email: string; password_hash: string; role: Role }
    | undefined;
  return row ? mapUser(row) : null;
}

export function getUserById(id: number): User | null {
  const row = getDb()
    .prepare("SELECT id, name, email, password_hash, role FROM users WHERE id = ?")
    .get(id) as
    | { id: number; name: string; email: string; password_hash: string; role: Role }
    | undefined;
  return row ? mapUser(row) : null;
}

export function listClients(): Array<Pick<SessionUser, "id" | "name" | "email">> {
  return getDb()
    .prepare("SELECT id, name, email FROM users WHERE role = 'client' ORDER BY name")
    .all() as Array<Pick<SessionUser, "id" | "name" | "email">>;
}
