import { NextResponse, type NextRequest } from "next/server"
import { SESSION_COOKIE, isValidSession } from "@/lib/auth"

// Paths reachable without logging in
const PUBLIC_PATHS = [
  "/login",
  "/api/auth/login",
  "/api/email/inbound", // Resend webhook, verified by its signing secret
  "/api/cron/", // Vercel cron, verified by CRON_SECRET
  "/manifest.webmanifest",
  "/icon",
  "/apple-icon",
]

// Entries ending in "/" match everything under them; others must match exactly
function isPublic(pathname: string): boolean {
  return PUBLIC_PATHS.some((path) => (path.endsWith("/") ? pathname.startsWith(path) : pathname === path))
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  if (isPublic(pathname)) return NextResponse.next()

  if (await isValidSession(request.cookies.get(SESSION_COOKIE)?.value)) {
    return NextResponse.next()
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const loginUrl = new URL("/login", request.url)
  if (pathname !== "/") loginUrl.searchParams.set("next", pathname + search)
  return NextResponse.redirect(loginUrl)
}

export const config = {
  // Everything except Next.js internals and the favicon
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
