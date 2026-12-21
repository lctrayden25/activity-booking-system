"use client";

import { useActionState } from "react";
import { staffCancelBooking } from "@/app/actions/activities";

export function StaffCancelButton({
  bookingId,
  activityId,
}: {
  bookingId: number;
  activityId: number;
}) {
  const [state, action, pending] = useActionState(staffCancelBooking, { error: "" });
  return (
    <form action={action} className="flex flex-col gap-1">
      <input type="hidden" name="bookingId" value={bookingId} />
      <input type="hidden" name="activityId" value={activityId} />
      <button className="btn-secondary px-3 py-1.5 text-sm" disabled={pending} type="submit">
        {pending ? "Cancelling..." : "Cancel"}
      </button>
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
    </form>
  );
}
