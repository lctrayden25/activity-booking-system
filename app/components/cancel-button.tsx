"use client";

import { useActionState } from "react";
import { cancelOwnBooking } from "@/app/actions/bookings";

export function CancelButton({ bookingId }: { bookingId: number }) {
  const [state, action, pending] = useActionState(cancelOwnBooking, { error: "" });
  return (
    <form action={action} className="mt-4 flex flex-col gap-2">
      <input type="hidden" name="bookingId" value={bookingId} />
      <button className="btn-secondary w-full sm:w-auto sm:self-start" disabled={pending} type="submit">
        {pending ? "Cancelling..." : "Cancel"}
      </button>
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
    </form>
  );
}
