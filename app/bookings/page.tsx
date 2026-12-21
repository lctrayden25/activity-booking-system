import { connection } from "next/server";
import { redirect } from "next/navigation";
import { CancelButton } from "@/app/components/cancel-button";
import { ClientNav } from "@/app/components/client-nav";
import { listClientBookings } from "@/lib/bookings";
import { ensureReady } from "@/lib/seed";
import { getSession } from "@/lib/session";
import { hasActivityStarted } from "@/lib/time";

type ClientBookingRow = {
  id: number;
  status: "active" | "cancelled";
  title: string;
  date: string;
  start_time: string;
  end_time: string;
  // cancelled_by: number;
  cancelled_by_name: string | null;
  cancelled_by_role: "client" | "staff" | null;
  cancelled_at: string | null;
};

export default async function BookingsPage() {
  await connection();
  ensureReady();
  const session = await getSession();
  if (!session || session.role !== "client") redirect("/login");
  const bookings = listClientBookings(session.id) as ClientBookingRow[];

  const cancelledByText = (booking: ClientBookingRow) => {
    if (booking.status === "active") return "Active";
    if (booking.cancelled_by_role === "client") return "Cancelled";
    if (booking.cancelled_by_role === "staff") return `Cancelled by ${booking.cancelled_by_name}`;
    return "Cancelled";
  }

  return (
    <>
      <ClientNav />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-8">
        <div>
          <p className="text-sm font-medium text-teal-800">Hello, {session.name}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">My bookings</h1>
        </div>
        {bookings.length === 0 ? (
          <p className="card p-5 text-sm text-stone-500">No bookings yet.</p>
        ) : null}
        {bookings.map((booking) => (
          <article key={booking.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{booking.title}</h2>
                <p className="mt-1 text-sm text-stone-600">
                  {booking.date} · {booking.start_time}-{booking.end_time}
                </p>
              </div>
              <span
                className={`badge ${booking.status === "active"
                  ? "bg-teal-50 text-teal-800"
                  : "bg-stone-200 text-stone-600"
                  }`}
              >
                {cancelledByText(booking)}
              </span>
            </div>
            {booking.status === "active" && !hasActivityStarted(booking.date, booking.start_time) ? (
              <CancelButton bookingId={booking.id} />
            ) : null}
          </article>
        ))}
      </main>
    </>
  );
}
