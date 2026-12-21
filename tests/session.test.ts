import { expect, test } from "vitest";
import { decodeSession, encodeSession } from "@/lib/session";

test("round-trips a signed session", () => {
  const token = encodeSession({
    id: 1,
    name: "Alice Chen",
    email: "alice@example.com",
    role: "client",
  });
  expect(decodeSession(token)?.email).toBe("alice@example.com");
});

test("rejects a tampered session", () => {
  const token = encodeSession({
    id: 1,
    name: "Alice Chen",
    email: "alice@example.com",
    role: "client",
  });
  expect(decodeSession(`${token}x`)).toBeNull();
});
