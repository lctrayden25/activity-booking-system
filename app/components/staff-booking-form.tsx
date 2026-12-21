"use client";

import { useActionState } from "react";
import { staffBookForClient } from "@/app/actions/activities";
import { useToast } from "@/app/components/toast";
import type { ActionState } from "@/lib/types";

export function StaffBookingForm({
  activityId,
  clients,
}: {
  activityId: number;
  clients: Array<{ id: number; name: string; email: string }>;
}) {
  const { showToast } = useToast();
  const [state, action, pending] = useActionState(
    async (prev: ActionState, formData: FormData) => {
      const result = await staffBookForClient(prev, formData);
      if (result.success) showToast("Booking successful");
      return result;
    },
    { error: "" },
  );
  return (
    <form action={action} className="card flex flex-col gap-4 p-5">
      <input type="hidden" name="activityId" value={activityId} />
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Client
        <select className="field" name="clientId" required defaultValue="">
          <option value="" disabled>
            Select a client
          </option>
          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.name} ({client.email})
            </option>
          ))}
        </select>
      </label>
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      <button className="btn-primary w-full sm:w-auto sm:self-start" disabled={pending} type="submit">
        {pending ? "Booking..." : "Book for client"}
      </button>
    </form>
  );
}
