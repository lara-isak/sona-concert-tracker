import { Input } from "@/components/ui/input"
import type { Show } from "@/lib/shows"

export const DEFAULT_TICKET_LOCATION = "In Files"

export const ATTENDANCE_STATUSES = ["NOT YET", "YES", "NO", "CANCELLED", "POSTPONED"] as const

const fieldClass = "w-full min-w-0 font-mono text-base md:text-xs"
const formControlClass =
  "box-border h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base text-foreground shadow-xs outline-none transition-[color,box-shadow] font-mono md:text-xs dark:bg-input/30 focus-visible:border-ring/70 focus-visible:ring-ring/25 focus-visible:ring-[2px] appearance-none dark:[color-scheme:dark]"
const selectClass = formControlClass
const fieldWrapper = "min-w-0 w-full space-y-2"

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="text-xs uppercase tracking-wider text-muted-foreground font-mono">{children}</label>
  )
}

export function ShowFormFields({ show }: { show?: Show }) {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
      <div className={fieldWrapper}>
        <FieldLabel>Show Name *</FieldLabel>
        <Input name="show" defaultValue={show?.show} required className={fieldClass} />
      </div>
      <div className={fieldWrapper}>
        <FieldLabel>Date *</FieldLabel>
        <Input name="date" type="date" defaultValue={show?.date} required className={fieldClass} />
      </div>
      <div className={fieldWrapper}>
        <FieldLabel>City *</FieldLabel>
        <Input name="city" defaultValue={show?.city} required className={fieldClass} />
      </div>
      <div className={fieldWrapper}>
        <FieldLabel>Venue *</FieldLabel>
        <Input name="venue" defaultValue={show?.venue} required className={fieldClass} />
      </div>
      <div className={fieldWrapper}>
        <FieldLabel>Ticket (YES/NO)</FieldLabel>
        <select name="ticket" defaultValue={show?.ticket ?? "NO"} className={selectClass}>
          <option value="YES">YES</option>
          <option value="NO">NO</option>
        </select>
      </div>
      <div className={fieldWrapper}>
        <FieldLabel>Ticket Vendor</FieldLabel>
        <Input name="ticketVendor" defaultValue={show?.ticketVendor} className={fieldClass} />
      </div>
      <div className={fieldWrapper}>
        <FieldLabel>Ticket Location</FieldLabel>
        <Input name="ticketLocation" defaultValue={show ? show.ticketLocation : DEFAULT_TICKET_LOCATION} className={fieldClass} />
      </div>
      <div className={fieldWrapper}>
        <FieldLabel>Attendance Status</FieldLabel>
        <select name="attendance" defaultValue={show?.attendance ?? "NOT YET"} className={selectClass}>
          {ATTENDANCE_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>
      <div className={`${fieldWrapper} md:col-span-2`}>
        <FieldLabel>Note</FieldLabel>
        <Input name="note" defaultValue={show?.note ?? ""} className={fieldClass} />
      </div>
    </div>
  )
}
