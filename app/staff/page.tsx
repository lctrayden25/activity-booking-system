import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

async function StaffRedirect() {
  const session = await getSession();
  redirect(session?.role === "staff" ? "/staff/activities" : "/staff/login");
  return null;
}

export default function StaffHomePage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-stone-500">Loading...</p>}>
      <StaffRedirect />
    </Suspense>
  );
}
