"use client";

import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { useToast } from "@/app/components/toast";
import type { ActionState } from "@/lib/types";
import type { Activity } from "@/lib/types";

export function ActivityForm({
  action,
  activity,
  submitLabel,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  activity?: Activity;
  submitLabel: string;
}) {
  const { showToast } = useToast();
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    async (prev: ActionState, formData: FormData) => {
      const result = await action(prev, formData);
      if (result.success) {
        showToast(activity ? "Activity updated" : "Activity created");
        if (!activity && result.activityId) {
          router.push(`/staff/activities/${result.activityId}`);
        }
      }
      return result;
    },
    { error: "" },
  );
  return (
    <form action={formAction} className="card flex flex-col gap-4 p-5">
      {activity ? <input type="hidden" name="activityId" value={activity.id} /> : null}
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Title
        <input className="field" name="title" required defaultValue={activity?.title ?? ""} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Description
        <textarea
          className="field min-h-24"
          name="description"
          defaultValue={activity?.description ?? ""}
        />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Date
        <input
          className="field"
          name="date"
          type="date"
          required
          defaultValue={activity?.date ?? ""}
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Start time
          <input
            className="field"
            name="startTime"
            type="time"
            required
            defaultValue={activity?.startTime ?? ""}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          End time
          <input
            className="field"
            name="endTime"
            type="time"
            required
            defaultValue={activity?.endTime ?? ""}
          />
        </label>
      </div>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Capacity
        <input
          className="field"
          name="capacity"
          type="number"
          min={1}
          required
          defaultValue={activity?.capacity ?? 1}
        />
      </label>
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      <button className="btn-primary w-full sm:w-auto sm:self-start" disabled={pending} type="submit">
        {pending ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
