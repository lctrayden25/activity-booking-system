import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { StaffNav } from "@/app/components/staff-nav";
import { listActivitiesWithCapacity } from "@/lib/activities";
import { ensureReady } from "@/lib/seed";
import { getSession } from "@/lib/session";

export default async function StaffActivitiesPage() {
  await connection();
  ensureReady();
  const session = await getSession();
  if (!session || session.role !== "staff") redirect("/staff/login");
  const activities = listActivitiesWithCapacity();

  return (
    <>
      <StaffNav />
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-teal-800">Hello, {session.name}</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">Activities</h1>
          </div>
          <Link className="btn-primary" href="/staff/activities/new">
            New activity
          </Link>
        </div>
        {activities.map((activity) => (
          <Link
            key={activity.id}
            className="card block p-5 transition hover:-translate-y-0.5"
            href={`/staff/activities/${activity.id}`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{activity.title}</h2>
                <p className="mt-1 text-sm text-stone-600">
                  {activity.date} · {activity.startTime}-{activity.endTime}
                </p>
              </div>
              <span
                className={`badge ${
                  activity.started
                    ? "bg-stone-200 text-stone-700"
                    : activity.remainingCapacity <= 0
                      ? "bg-amber-100 text-amber-800"
                      : "bg-teal-50 text-teal-800"
                }`}
              >
                {activity.started
                  ? "Started"
                  : activity.remainingCapacity <= 0
                    ? "Full"
                    : `${activity.remainingCapacity} left`}
              </span>
            </div>
          </Link>
        ))}
      </main>
    </>
  );
}
