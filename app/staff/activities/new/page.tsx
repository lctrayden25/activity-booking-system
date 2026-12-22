import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createActivityAction } from "@/app/actions/activities";
import { ActivityForm } from "@/app/components/activity-form";
import { StaffNav } from "@/app/components/staff-nav";
import { getSession } from "@/lib/session";

export default async function NewActivityPage() {
  await connection();
  const session = await getSession();
  if (!session || session.role !== "staff") redirect("/staff/login");

  return (
    <>
      <StaffNav />
      <main className="mx-auto flex w-full max-w-xl flex-col gap-4 px-4 py-8">
        <Link className="w-fit text-sm font-medium text-stone-600 hover:text-stone-900" href="/staff/activities">
          ← Back
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight">New activity</h1>
        <ActivityForm action={createActivityAction} submitLabel="Create activity" />
      </main>
    </>
  );
}
