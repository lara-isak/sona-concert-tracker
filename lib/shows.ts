export type Show = {
  id?: string
  show: string
  date: string
  city: string
  venue: string
  ticket: "YES" | "NO"
  ticketVendor: string
  ticketLocation: string
  attendance: "YES" | "NO" | "NOT YET" | "CANCELLED" | "POSTPONED"
  note?: string
}

// Helper function to get day of week from date
export function getDayOfWeek(date: string): string {
  return new Date(date).toLocaleDateString("en-US", { weekday: "long" })
}
