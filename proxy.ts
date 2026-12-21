import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { decodeSession } from "@/lib/session";

export function proxy(request: NextRequest) {
  const session = decodeSession(request.cookies.get("session")?.value);
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/staff")) {
    if (pathname === "/staff/login") {
      if (session?.role === "staff") {
        return NextResponse.redirect(new URL("/staff/activities", request.url));
      }
      return NextResponse.next();
    }
    if (session?.role !== "staff") {
      return NextResponse.redirect(new URL("/staff/login", request.url));
    }
    return NextResponse.next();
  }

  if (pathname === "/login") {
    if (session?.role === "client") {
      return NextResponse.redirect(new URL("/activities", request.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/activities") || pathname.startsWith("/bookings")) {
    if (session?.role !== "client") {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
