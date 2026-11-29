import { NextRequest, NextResponse } from "next/server"
import { SESSION_COOKIE, SESSION_MAX_AGE, expectedSessionToken, isCorrectPassword } from "@/lib/auth"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  const token = await expectedSessionToken()
  if (!token) {
    console.error("APP_PASSWORD is not set; login is disabled")
    return NextResponse.json({ error: "Login is not configured on the server" }, { status: 503 })
  }

  let password = ""
  try {
    const body = await request.json()
    password = typeof body?.password === "string" ? body.password : ""
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }

  if (!(await isCorrectPassword(password))) {
    // Slow down repeated guessing
    await new Promise((resolve) => setTimeout(resolve, 750))
    return NextResponse.json({ error: "Wrong password" }, { status: 401 })
  }

  const response = NextResponse.json({ ok: true })
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  })
  return response
}
