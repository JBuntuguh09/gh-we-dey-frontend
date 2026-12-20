// Next.js 16 "proxy" (formerly middleware): a fast check that a session exists.
// Real authorization happens in every page and server action, and in the API.
import { NextResponse, type NextRequest } from "next/server";
import { readToken, SESSION_COOKIE } from "@/lib/jwt";

export function proxy(req: NextRequest) {
  if (readToken(req.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();

  const url = new URL("/login", req.url);
  url.searchParams.set("next", req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
