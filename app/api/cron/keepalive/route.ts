import { NextRequest, NextResponse } from "next/server"
import { getSupabaseServer } from "@/lib/supabase-server"

export const dynamic = "force-dynamic"

function isAuthorized(request: NextRequest): boolean {
  const cronSecret = process.env.CRON_SECRET

  if (!cronSecret) {
    return process.env.NODE_ENV !== "production"
  }

  const authHeader = request.headers.get("authorization")
  return authHeader === `Bearer ${cronSecret}`
}

function todayUtcDate(): string {
  return new Date().toISOString().slice(0, 10)
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const supabase = getSupabaseServer()

  const { error: pingError } = await supabase.from("shows").select("id").limit(1)

  if (pingError) {
    console.error("Keepalive ping failed:", pingError)
    return NextResponse.json({ error: pingError.message }, { status: 500 })
  }

  const today = todayUtcDate()

  const { data: updated, error: updateError } = await supabase
    .from("shows")
    // @ts-ignore - Supabase type inference issue with update
    .update({ attendance: "YES" })
    .eq("attendance", "NOT YET")
    .lt("date", today)
    .select("id")

  if (updateError) {
    console.error("Auto-attend update failed:", updateError)
    return NextResponse.json({ error: updateError.message }, { status: 500 })
  }

  return NextResponse.json({
    ok: true,
    markedAttended: updated?.length ?? 0,
  })
}
