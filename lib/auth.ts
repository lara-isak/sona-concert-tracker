/**
 * Minimal single-user auth: one password (APP_PASSWORD env var), stored nowhere else.
 * After logging in, the browser gets an httpOnly cookie holding an HMAC derived from the
 * password, so changing APP_PASSWORD logs out every device.
 *
 * Uses Web Crypto only, so it works in both the proxy and route handlers.
 */

export const SESSION_COOKIE = "sona_session"
export const SESSION_MAX_AGE = 60 * 60 * 24 * 365 // 1 year

const encoder = new TextEncoder()

async function hmacHex(key: string, message: string): Promise<string> {
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  )
  const signature = await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(message))
  return Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, "0")).join("")
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

/** The session token for the configured password, or null if no password is configured. */
export async function expectedSessionToken(): Promise<string | null> {
  const password = process.env.APP_PASSWORD
  if (!password) return null
  return hmacHex(password, "sona-session-v1")
}

export async function isValidSession(token: string | undefined): Promise<boolean> {
  if (!token) return false
  const expected = await expectedSessionToken()
  return expected !== null && constantTimeEqual(token, expected)
}

/** Compares a submitted password to APP_PASSWORD without leaking timing information. */
export async function isCorrectPassword(submitted: string): Promise<boolean> {
  const password = process.env.APP_PASSWORD
  if (!password) return false
  // Compare HMACs (fixed length) instead of the raw strings
  const [a, b] = await Promise.all([hmacHex("sona-login", submitted), hmacHex("sona-login", password)])
  return constantTimeEqual(a, b)
}
