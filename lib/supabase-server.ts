import { createClient } from "@supabase/supabase-js"
import type { Database } from "./database.types"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

let client: ReturnType<typeof createClient<Database>> | undefined

/**
 * Server-side Supabase client with service role key
 * 
 * This client bypasses RLS and should ONLY be used in:
 * - API routes (server-side)
 * - Server components
 * - Never in client-side code
 * 
 * The service role key has full access to your database and storage.
 * Keep it secure and never expose it to the client.
 */
export function getSupabaseServer() {
  if (!supabaseUrl) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is required")
  }

  // No fallback to the public anon key: the database is locked down with RLS,
  // so only the service role key can read or write shows.
  if (!supabaseServiceKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is required")
  }

  if (!client) {
    client = createClient<Database>(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  }
  return client
}
