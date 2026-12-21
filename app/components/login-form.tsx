"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { ActionState } from "@/lib/types";

export function LoginForm({
  action,
  title,
  subtitle,
  alternateHref,
  alternateLabel,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  title: string;
  subtitle: string;
  alternateHref: string;
  alternateLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, { error: "" });
  return (
    <main className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center px-4 py-12">
      <div className="card p-6 sm:p-8">
        <p className="text-sm font-medium tracking-wide text-teal-800">Activity Booking</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-stone-500">{subtitle}</p>
        <form action={formAction} className="mt-6 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Email
            <input className="field" name="email" type="email" required />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Password
            <input className="field" name="password" type="password" required />
          </label>
          {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
          <button className="btn-primary w-full" disabled={pending} type="submit">
            {pending ? "Signing in..." : "Log in"}
          </button>
        </form>
        <p className="mt-5 text-sm text-stone-500">
          <Link className="font-medium text-teal-800 underline-offset-4 hover:underline" href={alternateHref}>
            {alternateLabel}
          </Link>
        </p>
      </div>
    </main>
  );
}
