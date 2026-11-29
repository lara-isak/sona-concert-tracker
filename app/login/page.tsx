"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

// Only allow redirects back into this app
function safeNext(): string {
  const next = new URLSearchParams(window.location.search).get("next")
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/"
}

export default function LoginPage() {
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })
      if (response.ok) {
        window.location.replace(safeNext())
        return
      }
      const data = await response.json().catch(() => null)
      setError(data?.error ?? "Login failed")
      setPassword("")
    } catch {
      setError("Couldn't reach the server. Check your connection.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm p-6 md:p-8 bg-card/50 backdrop-blur-sm border-border/50 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <h1
              className="text-2xl font-bold tracking-wider text-neon-cyan font-mono"
              style={{ textShadow: "0 0 20px oklch(0.72 0.21 195 / 0.5)" }}
            >
              SONA
            </h1>
            <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider mt-1">Show Tracker</p>
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="text-xs uppercase tracking-wider text-muted-foreground font-mono">
              Password
            </label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              autoFocus
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "login-error" : undefined}
              className="font-mono text-base md:text-sm bg-input/50 border-border/50 focus:border-primary/50"
            />
            {error && (
              <p id="login-error" role="alert" className="text-xs font-mono text-destructive">
                {error}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full font-mono text-xs" disabled={isSubmitting || !password}>
            {isSubmitting ? "Checking..." : "Log in"}
          </Button>
        </form>
      </Card>
    </div>
  )
}
