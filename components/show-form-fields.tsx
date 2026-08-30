import { Input } from "@/components/ui/input"
import type { Show } from "@/lib/shows"

export const ATTENDANCE_STATUSES = ["NOT YET", "YES", "NO", "CANCELLED", "POSTPONED"] as const

const fieldClass = "font-mono text-base md:text-xs"
const selectClass =
  "w-full px-3 py-2 rounded-md bg-input/50 border border-border/50 text-foreground focus:border-primary/50 focus:outline-none font-mono text-base md:text-xs"

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="text-xs uppercase tracking-wider text-muted-foreground font-mono">{children}</label>
  )
}

export function ShowFormFields({ show }: { show?: Show }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <FieldLabel>Show Name *</FieldLabel>
        <Input name="show" defaultValue={show?.show} required className={fieldClass} />
      </div>
      <div className="space-y-2">
        <FieldLabel>Date *</FieldLabel>
        <Input name="date" type="date" defaultValue={show?.date} required className={fieldClass} />
      </div>
      <div className="space-y-2">
        <FieldLabel>City *</FieldLabel>
        <Input name="city" defaultValue={show?.city} required className={fieldClass} />
      </div>
      <div className="space-y-2">
        <FieldLabel>Venue *</FieldLabel>
        <Input name="venue" defaultValue={show?.venue} required className={fieldClass} />
      </div>
      <div className="space-y-2">
        <FieldLabel>Ticket (YES/NO)</FieldLabel>
        <select name="ticket" defaultValue={show?.ticket ?? "NO"} className={selectClass}>
          <option value="YES">YES</option>
          <option value="NO">NO</option>
        </select>
      </div>
      <div className="space-y-2">
        <FieldLabel>Ticket Vendor</FieldLabel>
        <Input name="ticketVendor" defaultValue={show?.ticketVendor} className={fieldClass} />
      </div>
      <div className="space-y-2">
        <FieldLabel>Ticket Location</FieldLabel>
        <Input name="ticketLocation" defaultValue={show?.ticketLocation} className={fieldClass} />
      </div>
      <div className="space-y-2">
        <FieldLabel>Attendance Status</FieldLabel>
        <select name="attendance" defaultValue={show?.attendance ?? "NOT YET"} className={selectClass}>
          {ATTENDANCE_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2 md:col-span-2">
        <FieldLabel>Note</FieldLabel>
        <Input name="note" defaultValue={show?.note ?? ""} className={fieldClass} />
      </div>
    </div>
  )
}
