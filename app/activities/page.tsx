import { connection } from "next/server";
import { redirect } from "next/navigation";
import { BookButton } from "@/app/components/book-button";
import { ClientNav } from "@/app/components/client-nav";
import { listActivitiesWithCapacity } from "@/lib/activities";
import { ensureReady } from "@/lib/seed";
import { getSession } from "@/lib/session";

export default async function ActivitiesPage() {
  await connection();
  ensureReady();
  const session = await getSession();
  if (!session || session.role !== "client") redirect("/login");
  const activities = listActivitiesWithCapacity();
  console.log({ activities });

  return (
    <>
      <ClientNav />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-8">
        <div>
          <p className="text-sm font-medium text-teal-800">Hello, {session.name}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Activities</h1>
        </div>
        {activities.map((activity) => (
          <article key={activity.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{activity.title}</h2>
                {activity.description ? (
                  <p className="mt-1 text-sm text-stone-500">{activity.description}</p>
                ) : null}
              </div>
              <span
                className={`badge ${activity.started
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
            <p className="mt-3 text-sm text-stone-600">
              {activity.date} · {activity.startTime}-{activity.endTime}
            </p>
            <BookButton
              activityId={activity.id}
              disabled={activity.started || activity.remainingCapacity <= 0}
            />
          </article>
        ))}
      </main>
    </>
  );
}
