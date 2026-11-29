"use client"

import { Fragment, useState, useMemo, useEffect, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Search, MapPin, Ticket, FileText, Plus, X, Edit, Trash2, ArrowUp } from "lucide-react"
import { toast } from "sonner"
import { ShowFormFields } from "@/components/show-form-fields"
import { useVisualViewport } from "@/lib/use-visual-viewport"
import { getDayOfWeek, type Show } from "@/lib/shows"
import { fetchShows, createShow, updateShow, deleteShow } from "@/lib/shows-api"

// Constants
const ATTENDANCE_FILTERS = ["All", "Attended", "Not Attended", "Upcoming"] as const

// Helper function to extract show data from form
function extractShowFromForm(form: HTMLFormElement): Omit<Show, "id"> | null {
  const formData = new FormData(form)
  const dateStr = formData.get("date") as string
  if (!dateStr) {
    toast.error("Please select a date.")
    return null
  }

  const show: Omit<Show, "id"> = {
    show: (formData.get("show") as string).trim(),
    date: dateStr,
    city: (formData.get("city") as string).trim(),
    venue: (formData.get("venue") as string).trim(),
    ticket: (formData.get("ticket") as string) === "YES" ? "YES" : "NO",
    ticketVendor: (formData.get("ticketVendor") as string).trim(),
    ticketLocation: (formData.get("ticketLocation") as string).trim(),
    attendance: (formData.get("attendance") as string) as Show["attendance"],
    note: (formData.get("note") as string)?.trim() || undefined,
  }

  if (!show.show || !show.city || !show.venue) {
    toast.error("Please fill in all required fields (Show, City, Venue).")
    return null
  }

  return show
}

// Helper function to normalize date (set hours to 0)
function normalizeDate(date: Date | string): Date {
  const d = typeof date === "string" ? new Date(date) : date
  d.setHours(0, 0, 0, 0)
  return d
}

// Helper function to check if show is upcoming
function isUpcoming(show: Show, today: Date): boolean {
  if (show.attendance !== "NOT YET") return false
  const showDate = normalizeDate(show.date)
  return showDate >= today
}

// "March" (or "March 2025" when the list spans years) from a "YYYY-MM" key
function formatMonthHeading(monthKey: string, includeYear: boolean): string {
  const [year, month] = monthKey.split("-").map(Number)
  return new Date(year, month - 1, 1).toLocaleDateString("en-US", {
    month: "long",
    ...(includeYear && { year: "numeric" }),
  })
}

// Attendance Badge Component
function AttendanceBadge({ show, today }: { show: Show; today: Date }) {
  if (show.attendance === "YES") {
    return (
      <Badge variant="outline" className="border-green-500/50 text-green-400 bg-green-500/10 font-mono text-xs shadow-[0_0_10px_rgba(34,197,94,0.2)]">
        ATTENDED
      </Badge>
    )
  }

  if (show.attendance === "NO") {
    return (
      <Badge variant="outline" className="border-border/50 text-muted-foreground font-mono text-xs">
        NOT ATTENDED
      </Badge>
    )
  }

  if (show.attendance === "CANCELLED") {
    return (
      <Badge variant="outline" className="border-destructive/50 text-destructive bg-destructive/10 font-mono text-xs">
        CANCELLED
      </Badge>
    )
  }

  if (show.attendance === "POSTPONED") {
    return (
      <Badge variant="outline" className="border-neon-orange/50 text-neon-orange bg-neon-orange/10 font-mono text-xs">
        POSTPONED
      </Badge>
    )
  }

  if (show.attendance === "NOT YET") {
    const showDate = normalizeDate(show.date)
    const isTodayOrFuture = showDate >= today

    if (isTodayOrFuture) {
      return (
        <Badge className="bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/50 shadow-[0_0_10px_rgba(0,255,255,0.2)] font-mono text-xs">
          UPCOMING
        </Badge>
      )
    } else {
      return (
        <Badge variant="outline" className="border-border/50 text-muted-foreground font-mono text-xs">
          NOT ATTENDED
        </Badge>
      )
    }
  }

  return null
}

function ShowEditForm({
  show,
  onSubmit,
  onCancel,
  onDelete,
  isSaving,
}: {
  show: Show
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void
  onCancel: () => void
  onDelete: () => void
  isSaving: boolean
}) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  return (
    <form onSubmit={onSubmit} className="min-w-0 space-y-4">
      <ShowFormFields show={show} />
      <DialogFooter className="gap-2 sm:justify-between">
        {confirmingDelete ? (
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <Button
              type="button"
              onClick={onDelete}
              variant="destructive"
              className="w-full font-mono text-xs sm:w-auto"
              disabled={isSaving}
            >
              <Trash2 className="w-4 h-4 mr-1" />
              {isSaving ? "Deleting..." : "Yes, delete"}
            </Button>
            <Button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              variant="ghost"
              className="w-full font-mono text-xs sm:w-auto"
              disabled={isSaving}
            >
              Keep show
            </Button>
          </div>
        ) : (
          <Button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            variant="ghost"
            className="w-full font-mono text-xs text-destructive hover:text-destructive hover:bg-destructive/10 sm:w-auto"
            disabled={isSaving}
          >
            <Trash2 className="w-4 h-4 mr-1" />
            Delete
          </Button>
        )}
        {!confirmingDelete && (
          <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row">
            <Button type="button" onClick={onCancel} variant="outline" className="w-full font-mono text-xs sm:w-auto" disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" className="w-full font-mono text-xs sm:w-auto" disabled={isSaving}>
              {isSaving ? "Updating..." : "Update Show"}
            </Button>
          </div>
        )}
      </DialogFooter>
    </form>
  )
}

export default function ShowTracker() {
  const [shows, setShows] = useState<Show[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [attendedFilter, setAttendedFilter] = useState<(typeof ATTENDANCE_FILTERS)[number]>("All")
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString())
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingShow, setEditingShow] = useState<Show | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [showBackToTop, setShowBackToTop] = useState(false)
  useVisualViewport()
  const hasScrolledToNextRef = useRef(false)
  const hasSetInitialYearRef = useRef(false)
  const mainRef = useRef<HTMLElement>(null)
  const mobileYearsRef = useRef<HTMLDivElement>(null)

  // Memoize today's date to avoid recalculating
  const today = useMemo(() => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    return date
  }, [])

  // Next upcoming show (earliest date >= today with attendance NOT YET)
  const nextShowId = useMemo(() => {
    const upcoming = shows
      .filter((show) => show.id && isUpcoming(show, today))
      .sort((a, b) => a.date.localeCompare(b.date))
    return upcoming[0]?.id ?? null
  }, [shows, today])

  // Load shows from API on mount
  useEffect(() => {
    const loadShows = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const data = await fetchShows()
        setShows(data)
      } catch (err) {
        setError("Failed to load shows. Please refresh the page.")
        console.error("Error loading shows:", err)
      } finally {
        setIsLoading(false)
      }
    }
    loadShows()
  }, [])

  // On first load: select the year of the next upcoming show (once)
  useEffect(() => {
    if (hasSetInitialYearRef.current || shows.length === 0) return

    if (nextShowId) {
      const nextShow = shows.find((show) => show.id === nextShowId)
      if (nextShow) {
        hasSetInitialYearRef.current = true
        const year = nextShow.date.substring(0, 4)
        if (year !== selectedYear) setSelectedYear(year)
        return
      }
    }

    const yearSet = new Set(shows.map((show) => show.date.substring(0, 4)))
    const sortedYears = Array.from(yearSet).sort()
    if (sortedYears.length > 0 && !sortedYears.includes(selectedYear)) {
      hasSetInitialYearRef.current = true
      setSelectedYear(sortedYears[sortedYears.length - 1])
    } else if (sortedYears.length > 0) {
      hasSetInitialYearRef.current = true
    }
  }, [shows, selectedYear, nextShowId])

  const years = useMemo(() => {
    const yearSet = new Set(shows.map((show) => show.date.substring(0, 4)))
    return Array.from(yearSet).sort()
  }, [shows])

  // When searching, look across all years instead of just the selected one
  const isSearching = searchQuery.trim() !== ""

  const filteredShows = useMemo(() => {
    const searchLower = searchQuery.trim().toLowerCase()
    return shows.filter((show) => {
      const matchesSearch =
        show.show.toLowerCase().includes(searchLower) ||
        show.city.toLowerCase().includes(searchLower) ||
        show.venue.toLowerCase().includes(searchLower)

      const isAttended = show.attendance === "YES"
      const isNotAttended = show.attendance === "NO" || show.attendance === "CANCELLED" || show.attendance === "POSTPONED"
      const showIsUpcoming = isUpcoming(show, today)

      const matchesAttended =
        attendedFilter === "All" ||
        (attendedFilter === "Attended" && isAttended) ||
        (attendedFilter === "Not Attended" && isNotAttended) ||
        (attendedFilter === "Upcoming" && showIsUpcoming)
      const matchesYear = searchLower !== "" || show.date.startsWith(selectedYear)

      return matchesSearch && matchesAttended && matchesYear
    })
  }, [shows, searchQuery, attendedFilter, selectedYear, today])

  // Show the back-to-top button once the user has scrolled down a bit
  useEffect(() => {
    const container = mainRef.current
    if (!container) return
    const onScroll = () => setShowBackToTop(container.scrollTop > 400)
    onScroll()
    container.addEventListener("scroll", onScroll, { passive: true })
    return () => container.removeEventListener("scroll", onScroll)
  }, [])

  // Keep the selected year visible in the horizontally scrolling mobile year row
  useEffect(() => {
    const row = mobileYearsRef.current
    const button = row?.querySelector<HTMLElement>(`[data-year="${isSearching ? "all" : selectedYear}"]`)
    if (!row || !button) return
    const left = button.offsetLeft - row.offsetLeft - (row.clientWidth - button.offsetWidth) / 2
    row.scrollTo({ left: Math.max(0, left), behavior: "smooth" })
  }, [selectedYear, years, isSearching])

  // On first load, scroll to the next upcoming show
  useEffect(() => {
    if (hasScrolledToNextRef.current || isLoading || !nextShowId) return
    if (!filteredShows.some((show) => show.id === nextShowId)) return

    const card = document.getElementById(`show-${nextShowId}`)
    const container = mainRef.current
    if (!card || !container) return
    // If the card is the first of its month, scroll to the month heading above it
    const prev = card.previousElementSibling
    const el = prev instanceof HTMLElement && prev.hasAttribute("data-month-heading") ? prev : card

    hasScrolledToNextRef.current = true
    // Scroll only the main container (not the document) so the mobile header stays visible
    requestAnimationFrame(() => {
      const offset =
        el.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop - 16
      container.scrollTo({ top: Math.max(0, offset), behavior: "smooth" })
    })
  }, [isLoading, nextShowId, filteredShows])

  const stats = useMemo(() => {
    const yearShows = shows.filter((show) => show.date.startsWith(selectedYear))
    const attended = yearShows.filter((show) => show.attendance === "YES").length
    const upcoming = yearShows.filter((show) => isUpcoming(show, today)).length

    return {
      total: yearShows.length,
      upcoming,
      attended,
    }
  }, [shows, selectedYear, today])

  const allTimeStats = useMemo(
    () => ({
      total: shows.length,
      attended: shows.filter((show) => show.attendance === "YES").length,
      upcoming: shows.filter((show) => isUpcoming(show, today)).length,
    }),
    [shows, today]
  )

  const handleAddShow = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    if (!form) return

    const newShow = extractShowFromForm(form)
    if (!newShow) return

    try {
      setIsSaving(true)
      await createShow(newShow)
      const data = await fetchShows()
      setShows(data)
      form.reset()
      setShowAddForm(false)
      toast.success(`Added ${newShow.show}`)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to save show"
      toast.error(`Failed to save show: ${errorMessage}`)
      console.error("Save error:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleEditShow = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    if (!form || !editingShow?.id) return

    const showData = extractShowFromForm(form)
    if (!showData) return

    const updatedShow: Show & { id: string } = {
      ...showData,
      id: editingShow.id,
    }

    try {
      setIsSaving(true)
      await updateShow(updatedShow)
      const data = await fetchShows()
      setShows(data)
      setEditingShow(null)
      toast.success(`Updated ${updatedShow.show}`)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to update show"
      toast.error(`Failed to update show: ${errorMessage}`)
      console.error("Update error:", error)
    } finally {
      setIsSaving(false)
    }
  }

  // Picking a year ends a search (search looks across all years)
  const selectYear = (year: string) => {
    setSelectedYear(year)
    setSearchQuery("")
  }
  const isYearActive = (year: string) => !isSearching && selectedYear === year

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
    } finally {
      window.location.href = "/login"
    }
  }

  const scrollToTop = (e?: React.MouseEvent) => {
    e?.stopPropagation()
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleDeleteShow = async () => {
    if (!editingShow?.id) return
    try {
      setIsSaving(true)
      await deleteShow(editingShow.id)
      const deletedId = editingShow.id
      const deletedName = editingShow.show
      setShows((prev) => prev.filter((show) => show.id !== deletedId))
      setEditingShow(null)
      toast.success(`Deleted ${deletedName}`)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to delete show"
      toast.error(`Failed to delete show: ${errorMessage}`)
      console.error("Delete error:", error)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex flex-col md:flex-row h-[var(--vvh,100dvh)] bg-background overflow-hidden">
      {/* Mobile Header */}
      {/* Tapping the header scrolls the list back to the top (like tapping the status bar in iOS apps) */}
      <div
        onClick={scrollToTop}
        className="md:hidden shrink-0 border-b border-border/50 bg-card/30 backdrop-blur-sm p-4 flex items-center justify-between gap-4"
      >
        <button type="button" onClick={scrollToTop} aria-label="Scroll to top" className="shrink-0 text-left">
          <h1
            className="text-xl font-bold tracking-wider text-neon-cyan font-mono"
            style={{ textShadow: "0 0 20px oklch(0.72 0.21 195 / 0.5)" }}
          >
            SONA
          </h1>
          <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider mt-0.5">SHOW TRACKER</p>
        </button>
        <div
          ref={mobileYearsRef}
          className="flex gap-2 min-w-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {isSearching && (
            <span
              data-year="all"
              className="shrink-0 px-3 py-1.5 rounded-md font-mono text-xs bg-primary/20 text-primary border border-primary/50"
            >
              ALL
            </span>
          )}
          {years.map((year) => (
            <button
              key={year}
              data-year={year}
              onClick={() => selectYear(year)}
              className={`shrink-0 px-3 py-1.5 rounded-md font-mono text-xs transition-all ${
                isYearActive(year)
                  ? "bg-primary/20 text-primary border border-primary/50"
                  : "text-muted-foreground hover:text-foreground border border-transparent"
              }`}
            >
              {year}
            </button>
          ))}
        </div>
      </div>

      {/* Sidebar - Hidden on mobile */}
      <aside className="hidden md:flex w-64 border-r border-border/50 bg-card/30 backdrop-blur-sm flex-col">
        <div className="p-6 border-b border-border/50">
          <h1
            className="text-2xl font-bold tracking-wider text-neon-cyan font-mono"
            style={{ textShadow: "0 0 20px oklch(0.72 0.21 195 / 0.5)" }}
          >
                  SONA
          </h1>
                <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider mt-1">SHOW TRACKER</p>
        </div>

        <div className="flex-1 p-4">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-wider text-muted-foreground font-mono px-2 mb-3">Year</p>
            {isSearching && (
              <div
                className="w-full px-4 py-3 rounded-md font-mono text-sm bg-primary/20 text-primary border border-primary/50 shadow-[0_0_15px_rgba(0,255,255,0.3)]"
                style={{ textShadow: "0 0 10px oklch(0.72 0.21 195 / 0.5)" }}
              >
                ALL YEARS
                <span className="block text-xs text-muted-foreground mt-0.5" style={{ textShadow: "none" }}>
                  Searching · pick a year to clear
                </span>
              </div>
            )}
            {years.map((year) => (
              <button
                key={year}
                onClick={() => selectYear(year)}
                className={`w-full text-left px-4 py-3 rounded-md font-mono text-sm transition-all ${
                  isYearActive(year)
                    ? "bg-primary/20 text-primary border border-primary/50 shadow-[0_0_15px_rgba(0,255,255,0.3)]"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50 border border-transparent"
                }`}
                style={isYearActive(year) ? { textShadow: "0 0 10px oklch(0.72 0.21 195 / 0.5)" } : {}}
              >
                {year}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 border-t border-border/50">
          <div className="space-y-2 text-xs font-mono">
            <p className="uppercase tracking-wider text-muted-foreground mb-3">All time</p>
            <div className="flex justify-between text-muted-foreground">
              <span>SHOWS</span>
              <span className="text-neon-cyan">{allTimeStats.total}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>ATTENDED</span>
              <span className="text-green-400">{allTimeStats.attended}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>UPCOMING</span>
              <span className="text-neon-magenta">{allTimeStats.upcoming}</span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full text-left pt-3 text-muted-foreground hover:text-foreground uppercase tracking-wider"
            >
              Log out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main ref={mainRef} className="flex-1 min-h-0 overflow-auto">
        <div className="max-w-7xl mx-auto p-4 pb-28 md:p-8 space-y-6 md:space-y-8">
          {/* Header */}
          <div className="space-y-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              {/* Stats */}
              <div className="flex gap-4 md:gap-6 text-sm font-mono">
                <div className="text-center">
                  <div
                    className="text-2xl md:text-3xl font-bold text-neon-magenta"
                    style={{ textShadow: "0 0 15px oklch(0.7 0.24 330 / 0.5)" }}
                  >
                    {stats.upcoming}
                  </div>
                  <div className="text-xs md:text-sm text-muted-foreground uppercase tracking-wider">Upcoming</div>
                </div>
                <div className="text-center">
                  <div
                    className="text-2xl md:text-3xl font-bold text-green-400"
                    style={{ textShadow: "0 0 15px rgba(34,197,94,0.5)" }}
                  >
                    {stats.attended}
                  </div>
                  <div className="text-xs md:text-sm text-muted-foreground uppercase tracking-wider">Attended</div>
                </div>
                <div className="text-center">
                  <div
                    className="text-2xl md:text-3xl font-bold text-neon-cyan"
                    style={{ textShadow: "0 0 15px oklch(0.72 0.21 195 / 0.5)" }}
                  >
                    {stats.total}
                  </div>
                  <div className="text-xs md:text-sm text-muted-foreground uppercase tracking-wider">Total</div>
                </div>
              </div>
              <div className="hidden md:flex gap-2">
                <Button
                  onClick={() => {
                    setShowAddForm(true)
                    setEditingShow(null)
                  }}
                  variant="default"
                  size="sm"
                  className="font-mono text-xs"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Show
                </Button>
              </div>
            </div>
          </div>

          {/* Filters */}
          <Card className="p-4 md:p-6 bg-card/50 backdrop-blur-sm border-border/50 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
            <div className="space-y-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search by show, city, venue…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-10 bg-input/50 border-border/50 focus:border-primary/50 focus:shadow-[0_0_10px_rgba(0,255,255,0.2)] transition-all"
                />
                {isSearching && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-1 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-foreground"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              {isSearching && (
                <p className="text-xs text-muted-foreground font-mono -mt-2">
                  Searching all years · {filteredShows.length} {filteredShows.length === 1 ? "result" : "results"}
                </p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Attended Filter */}
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wider text-muted-foreground font-mono">Attended</label>
                  <div className="flex gap-2">
                    {ATTENDANCE_FILTERS.map((filter) => (
                      <Button
                        key={filter}
                        onClick={() => setAttendedFilter(filter)}
                        variant={attendedFilter === filter ? "default" : "outline"}
                        size="sm"
                        className={`text-xs ${
                          attendedFilter === filter
                            ? "bg-primary/20 text-primary border-primary/50 hover:bg-primary/30 shadow-[0_0_10px_rgba(0,255,255,0.2)]"
                            : "border-border/50 hover:border-primary/30 hover:text-primary"
                        }`}
                      >
                        {filter}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Card>

                {/* Loading State */}
                {isLoading && (
                  <div className="space-y-4" aria-busy="true" aria-label="Loading shows">
                    {[0, 1, 2].map((i) => (
                      <Card key={i} className="p-4 md:p-6 bg-card/30 border-border/50 animate-pulse">
                        <div className="flex items-start gap-3 md:gap-4">
                          <div className="min-w-[60px] md:min-w-[80px] flex flex-col items-center gap-2">
                            <div className="h-6 w-8 rounded bg-muted/60" />
                            <div className="h-3 w-10 rounded bg-muted/40" />
                          </div>
                          <div className="flex-1 space-y-3">
                            <div className="h-5 w-2/3 rounded bg-muted/60" />
                            <div className="h-3 w-1/2 rounded bg-muted/40" />
                            <div className="flex gap-2 pt-1">
                              <div className="h-5 w-20 rounded bg-muted/40" />
                              <div className="h-5 w-16 rounded bg-muted/40" />
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}

                {/* Error State */}
                {error && !isLoading && (
                  <Card className="p-8 md:p-12 bg-card/30 backdrop-blur-sm border-border/50 text-center">
                    <div className="space-y-3">
                      <div
                        className="text-2xl md:text-4xl font-mono text-destructive"
                        style={{ textShadow: "0 0 20px oklch(0.577 0.245 27.325 / 0.5)" }}
                      >
                        ERROR
                      </div>
                      <p className="text-muted-foreground font-mono text-xs md:text-sm">{error}</p>
                      <Button
                        onClick={async () => {
                          try {
                            setIsLoading(true)
                            setError(null)
                            const data = await fetchShows()
                            setShows(data)
                          } catch (err) {
                            setError("Failed to load shows. Please refresh the page.")
                          } finally {
                            setIsLoading(false)
                          }
                        }}
                        variant="outline"
                        size="sm"
                        className="font-mono text-xs"
                      >
                        Retry
                      </Button>
                    </div>
                  </Card>
                )}

                {/* Show List */}
                {!isLoading && !error && filteredShows.length === 0 ? (
            <Card className="p-8 md:p-12 bg-card/30 backdrop-blur-sm border-border/50 text-center">
              <div className="space-y-3">
                <div
                  className="text-2xl md:text-4xl font-mono text-neon-magenta"
                  style={{ textShadow: "0 0 20px oklch(0.7 0.24 330 / 0.5)" }}
                >
                  NO DATA FOUND
                </div>
                <p className="text-muted-foreground font-mono text-xs md:text-sm">
                  No shows match your current filters
                </p>
                {(isSearching || attendedFilter !== "All") && (
                  <Button
                    onClick={() => {
                      setSearchQuery("")
                      setAttendedFilter("All")
                    }}
                    variant="outline"
                    size="sm"
                    className="font-mono text-xs"
                  >
                    Clear filters
                  </Button>
                )}
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredShows.map((show, index) => {
                const showDate = normalizeDate(show.date)
                const isNextShow = show.id === nextShowId
                const monthKey = show.date.substring(0, 7)
                const isFirstOfMonth = index === 0 || filteredShows[index - 1].date.substring(0, 7) !== monthKey

                return (
                  <Fragment key={show.id || index}>
                  {isFirstOfMonth && (
                    <div
                      data-month-heading
                      className={`flex items-center gap-3 ${index === 0 ? "" : "pt-4"}`}
                    >
                      <h2 className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-mono shrink-0">
                        {formatMonthHeading(monthKey, isSearching)}
                      </h2>
                      <div className="h-px flex-1 bg-border/50" />
                    </div>
                  )}
                  <Card
                    id={show.id ? `show-${show.id}` : undefined}
                    className={`p-4 md:p-6 backdrop-blur-sm transition-all duration-300 scroll-mt-4 ${
                      isNextShow
                        ? "bg-primary/5 border-primary/40 shadow-[0_0_20px_rgba(0,255,255,0.12)]"
                        : "bg-card/50 border-border/50 hover:border-primary/30 hover:shadow-[0_0_20px_rgba(0,255,255,0.1)]"
                    }`}
                  >
                    <div className="flex flex-col gap-4">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-start gap-3 md:gap-4">
                          <div className="text-center min-w-[60px] md:min-w-[80px]">
                            <div
                              className="text-xl md:text-2xl font-bold text-neon-cyan font-mono"
                              style={{ textShadow: "0 0 10px oklch(0.72 0.21 195 / 0.5)" }}
                            >
                              {showDate.getDate()}
                            </div>
                            <div className="text-xs text-muted-foreground uppercase tracking-wider font-mono">
                              {showDate.toLocaleDateString("en-US", { month: "short" })}
                            </div>
                            {isSearching && (
                              <div className="text-xs text-muted-foreground font-mono">{showDate.getFullYear()}</div>
                            )}
                            <div className="text-xs text-muted-foreground font-mono hidden md:block">{getDayOfWeek(show.date)}</div>
                          </div>

                          <div className="flex-1 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-lg md:text-xl font-bold text-foreground">{show.show}</h3>
                              {show.id && (
                                <Button
                                  onClick={() => {
                                    setEditingShow({ ...show })
                                    setShowAddForm(false)
                                  }}
                                  variant="ghost"
                                  size="sm"
                                  className="h-11 w-11 -mr-2 -mt-2 md:h-8 md:w-8 md:mr-0 md:mt-0 p-0 shrink-0 text-muted-foreground hover:text-foreground"
                                  aria-label={`Edit ${show.show}`}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-2 md:gap-3 text-xs md:text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <MapPin className="w-3 h-3 md:w-4 md:h-4 text-neon-magenta" />
                                <span>{show.city}</span>
                              </div>
                              <span className="text-border">•</span>
                              <span className="line-clamp-1">{show.venue}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <AttendanceBadge show={show} today={today} />
                        {show.ticket === "YES" && (
                          <>
                            {show.ticketVendor && show.ticketVendor.trim() !== "" && (
                              <Badge
                                variant="outline"
                                className="border-neon-purple/50 text-neon-purple bg-neon-purple/10 font-mono text-xs"
                              >
                                <Ticket className="w-3 h-3 mr-1" />
                                {show.ticketVendor}
                              </Badge>
                            )}
                            {show.ticketLocation && show.ticketLocation.trim() !== "" && show.ticketLocation !== "N/A" && (
                              <Badge variant="outline" className="border-border/50 text-muted-foreground font-mono text-xs">
                                {show.ticketLocation}
                              </Badge>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {show.note && (
                      <div className="mt-3 pt-3 border-t border-border/30">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className="border-neon-orange/50 text-neon-orange bg-neon-orange/10 font-mono text-xs"
                          >
                            <FileText className="w-3 h-3 mr-1" />
                            NOTE
                          </Badge>
                          <p className="text-sm text-muted-foreground italic">{show.note}</p>
                        </div>
                      </div>
                    )}
                  </Card>
                  </Fragment>
                )
              })}
            </div>
          )}
        </div>
      </main>

      {/* Back to top (desktop only; on mobile, tap the header) */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Back to top"
        tabIndex={showBackToTop ? 0 : -1}
        className={`hidden md:flex fixed right-8 bottom-8 z-40 h-12 w-12 items-center justify-center rounded-full border border-primary/50 bg-card/80 text-primary backdrop-blur-sm shadow-[0_0_15px_rgba(0,255,255,0.3)] transition-all duration-300 hover:bg-primary/20 ${
          showBackToTop ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        <ArrowUp className="w-5 h-5" />
      </button>

      {/* Floating add button (mobile) */}
      <button
        type="button"
        onClick={() => {
          setShowAddForm(true)
          setEditingShow(null)
        }}
        aria-label="Add show"
        className="md:hidden fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_0_20px_rgba(0,255,255,0.4)] transition-transform active:scale-95"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Add show dialog */}
      <Dialog
        open={showAddForm}
        onOpenChange={(open) => {
          if (!open && !isSaving) setShowAddForm(false)
        }}
      >
        <DialogContent className="max-h-[calc(var(--vvh,100dvh)*0.9)] overflow-y-auto overflow-x-hidden bg-card/95 backdrop-blur-sm border-border/50 sm:max-w-2xl">
          <DialogHeader className="pr-8 text-left">
            <DialogTitle className="font-mono">Add Show</DialogTitle>
            <DialogDescription className="font-mono text-xs">Fill in the details for a new show</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddShow} className="min-w-0 space-y-4">
            <ShowFormFields />
            <DialogFooter className="gap-2 sm:justify-end">
              <Button
                type="button"
                onClick={() => setShowAddForm(false)}
                variant="outline"
                className="w-full font-mono text-xs sm:w-auto"
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button type="submit" className="w-full font-mono text-xs sm:w-auto" disabled={isSaving}>
                {isSaving ? "Adding..." : "Add Show"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!editingShow}
        onOpenChange={(open) => {
          if (!open && !isSaving) setEditingShow(null)
        }}
      >
        <DialogContent className="max-h-[calc(var(--vvh,100dvh)*0.9)] overflow-y-auto overflow-x-hidden bg-card/95 backdrop-blur-sm border-border/50 sm:max-w-2xl">
          {editingShow && (
            <>
              <DialogHeader className="pr-8 text-left">
                <DialogTitle className="font-mono">Edit Show</DialogTitle>
                <DialogDescription className="font-mono text-xs">
                  Update details for {editingShow.show}
                </DialogDescription>
              </DialogHeader>
              <ShowEditForm
                key={editingShow.id}
                show={editingShow}
                onSubmit={handleEditShow}
                onCancel={() => setEditingShow(null)}
                onDelete={handleDeleteShow}
                isSaving={isSaving}
              />
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
