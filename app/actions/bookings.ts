"use server";

import { revalidatePath } from "next/cache";
import { ensureReady } from "@/lib/seed";
import { cancelBooking, createBooking } from "@/lib/bookings";
import { getSession } from "@/lib/session";
import type { ActionState } from "@/lib/types";

export async function bookActivity(_prev: ActionState, formData: FormData): Promise<ActionState> {
  ensureReady();
  const session = await getSession();
  if (!session || session.role !== "client") return { error: "Forbidden" };
  const activityId = Number(formData.get("activityId"));
  const result = createBooking({ actorId: session.id, clientId: session.id, activityId });
  if (!result.ok) return { error: result.error };
  revalidatePath("/activities");
  revalidatePath("/bookings");
  return { error: "", success: true };
}

export async function cancelOwnBooking(_prev: ActionState, formData: FormData): Promise<ActionState> {
  ensureReady();
  const session = await getSession();
  if (!session || session.role !== "client") return { error: "Forbidden" };
  const bookingId = Number(formData.get("bookingId"));
  const result = cancelBooking({ actorId: session.id, bookingId });
  if (!result.ok) return { error: result.error };
  revalidatePath("/activities");
  revalidatePath("/bookings");
  return { error: "" };
}
