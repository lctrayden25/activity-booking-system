import Link from "next/link";
import { LogoutButton } from "@/app/components/logout-button";

export function StaffNav() {
  return (
    <nav className="sticky top-0 z-10 border-b border-stone-200/80 bg-[#f4f1ea]/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link className="text-sm font-semibold text-teal-800" href="/staff/activities">
          Staff CMS
        </Link>
        <LogoutButton />
      </div>
    </nav>
  );
}
