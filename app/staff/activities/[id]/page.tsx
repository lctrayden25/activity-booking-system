import Link from "next/link";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { updateActivityAction } from "@/app/actions/activities";
import { ActivityForm } from "@/app/components/activity-form";
import { StaffBookingForm } from "@/app/components/staff-booking-form";
import { StaffCancelButton } from "@/app/components/staff-cancel-button";
import { StaffNav } from "@/app/components/staff-nav";
import { getActivityById } from "@/lib/activities";
import { listActivityBookings } from "@/lib/bookings";
import { ensureReady } from "@/lib/seed";
import { getSession } from "@/lib/session";
import { listClients } from "@/lib/users";

type ActivityBookingRow = {
  id: number;
  status: "active" | "cancelled";
  client_name: string;
  client_email: string;
};

export default async function StaffActivityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  ensureReady();
  const session = await getSession();
  if (!session || session.role !== "staff") redirect("/staff/login");

  const { id } = await params;
  const activity = getActivityById(Number(id));
  if (!activity) notFound();

  const bookings = listActivityBookings(activity.id) as ActivityBookingRow[];
  const clients = listClients();

  return (
    <>
      <StaffNav />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8">
        <Link className="w-fit text-sm font-medium text-stone-600 hover:text-stone-900" href="/staff/activities">
          ← Back
        </Link>
        <div>
          <p className="text-sm font-medium text-teal-800">
            {activity.date} · {activity.startTime}-{activity.endTime}
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{activity.title}</h1>
        </div>
        <ActivityForm action={updateActivityAction} activity={activity} submitLabel="Save changes" />
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">Book for a client</h2>
          <StaffBookingForm activityId={activity.id} clients={clients} />
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">Bookings</h2>
          {bookings.length === 0 ? (
            <p className="card p-5 text-sm text-stone-500">No bookings yet.</p>
          ) : null}
          {bookings.map((booking) => (
            <article
              key={booking.id}
              className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-semibold">{booking.client_name}</p>
                <p className="text-sm text-stone-500">{booking.client_email}</p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`badge ${
                    booking.status === "active"
                      ? "bg-teal-50 text-teal-800"
                      : "bg-stone-200 text-stone-600"
                  }`}
                >
                  {booking.status}
                </span>
                {booking.status === "active" ? (
                  <StaffCancelButton bookingId={booking.id} activityId={activity.id} />
                ) : null}
              </div>
            </article>
          ))}
        </section>
      </main>
    </>
  );
}
