import Link from "next/link";
import { LogoutButton } from "@/app/components/logout-button";

export function ClientNav() {
  return (
    <nav className="sticky top-0 z-10 border-b border-stone-200/80 bg-[#f4f1ea]/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-4 text-sm font-medium">
          <span className="text-teal-800">Activity Booking</span>
          <Link className="text-stone-600 hover:text-stone-900" href="/activities">
            Activities
          </Link>
          <Link className="text-stone-600 hover:text-stone-900" href="/bookings">
            My bookings
          </Link>
        </div>
        <LogoutButton />
      </div>
    </nav>
  );
}
