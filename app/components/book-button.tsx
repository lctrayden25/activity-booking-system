"use client";

import { useActionState } from "react";
import { bookActivity } from "@/app/actions/bookings";
import { useToast } from "@/app/components/toast";
import type { ActionState } from "@/lib/types";

export function BookButton({ activityId, disabled }: { activityId: number; disabled: boolean }) {
  const { showToast } = useToast();
  const [state, action, pending] = useActionState(
    async (prev: ActionState, formData: FormData) => {
      const result = await bookActivity(prev, formData);
      if (result.success) showToast("Booking successful");
      return result;
    },
    { error: "" },
  );
  return (
    <form action={action} className="mt-4 flex flex-col gap-2">
      <input type="hidden" name="activityId" value={activityId} />
      <button className="btn-primary w-full sm:w-auto sm:self-start" disabled={disabled || pending} type="submit">
        {pending ? "Booking..." : "Book"}
      </button>
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
    </form>
  );
}
