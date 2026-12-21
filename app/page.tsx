import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

async function HomeRedirect() {
  const session = await getSession();
  redirect(session?.role === "client" ? "/activities" : "/login");
  return null;
}

export default function HomePage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-stone-500">Loading...</p>}>
      <HomeRedirect />
    </Suspense>
  );
}
