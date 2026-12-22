"use server";

import { revalidatePath } from "next/cache";
import { createActivity, updateActivity } from "@/lib/activities";
import { cancelBooking, createBooking } from "@/lib/bookings";
import { ensureReady } from "@/lib/seed";
import { getSession } from "@/lib/session";
import type { ActionState } from "@/lib/types";

async function requireStaff() {
  const session = await getSession();
  if (!session || session.role !== "staff") return null;
  return session;
}

function readActivityForm(formData: FormData) {
  return {
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? "") || null,
    date: String(formData.get("date") ?? ""),
    startTime: String(formData.get("startTime") ?? "").slice(0, 5),
    endTime: String(formData.get("endTime") ?? "").slice(0, 5),
    capacity: Number(formData.get("capacity")),
  };
}

export async function createActivityAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  ensureReady();
  if (!(await requireStaff())) return { error: "Forbidden" };
  const result = createActivity(readActivityForm(formData));
  if (!result.ok) return { error: result.error };
  revalidatePath("/staff/activities");
  revalidatePath(`/staff/activities/${result.activityId}`);
  return { error: "", success: true, activityId: result.activityId };
}

export async function updateActivityAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  ensureReady();
  if (!(await requireStaff())) return { error: "Forbidden" };
  const activityId = Number(formData.get("activityId"));
  const result = updateActivity(activityId, readActivityForm(formData));
  if (!result.ok) return { error: result.error };
  revalidatePath("/staff/activities");
  revalidatePath(`/staff/activities/${activityId}`);
  return { error: "", success: true };
}

export async function staffBookForClient(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  ensureReady();
  const session = await requireStaff();
  if (!session) return { error: "Forbidden" };
  const activityId = Number(formData.get("activityId"));
  const result = createBooking({
    actorId: session.id,
    clientId: Number(formData.get("clientId")),
    activityId,
  });
  if (!result.ok) return { error: result.error };
  revalidatePath(`/staff/activities/${activityId}`);
  revalidatePath("/staff/activities");
  return { error: "", success: true };
}

export async function staffCancelBooking(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  ensureReady();
  const session = await requireStaff();
  if (!session) return { error: "Forbidden" };
  const activityId = Number(formData.get("activityId"));
  const result = cancelBooking({
    actorId: session.id,
    bookingId: Number(formData.get("bookingId")),
  });
  if (!result.ok) return { error: result.error };
  revalidatePath(`/staff/activities/${activityId}`);
  revalidatePath("/staff/activities");
  return { error: "" };
}
