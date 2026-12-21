"use server";

import { redirect } from "next/navigation";
import { ensureReady } from "@/lib/seed";
import { getUserByEmail } from "@/lib/users";
import { verifyPassword } from "@/lib/password";
import { clearSession, getSession, setSession } from "@/lib/session";
import type { ActionState } from "@/lib/types";

async function loginWithRole(
  formData: FormData,
  role: "client" | "staff",
  successPath: string,
): Promise<ActionState> {
  ensureReady();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  const user = getUserByEmail(email);
  if (!user || user.role !== role || !verifyPassword(password, user.passwordHash)) {
    return { error: "Invalid email or password" };
  }
  await setSession({ id: user.id, name: user.name, email: user.email, role: user.role });
  redirect(successPath);
}

export async function loginClient(_prev: ActionState, formData: FormData) {
  return loginWithRole(formData, "client", "/activities");
}

export async function loginStaff(_prev: ActionState, formData: FormData) {
  return loginWithRole(formData, "staff", "/staff/activities");
}

export async function logout() {
  const session = await getSession();
  await clearSession();
  redirect(session?.role === "staff" ? "/staff/login" : "/login");
}
