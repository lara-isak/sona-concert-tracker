import type { Show } from "./shows"

const API_BASE = "/api/shows"

// fetch wrapper: if the session has expired, go to the login page
async function apiFetch(input: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(input, init)
  if (response.status === 401 && typeof window !== "undefined") {
    window.location.href = "/login"
  }
  return response
}

// Helper function to extract error message from response
async function getErrorMessage(response: Response, defaultMessage: string): Promise<string> {
  try {
    const error = await response.json()
    return error.error || defaultMessage
  } catch {
    return `HTTP ${response.status}: ${response.statusText}`
  }
}

export async function fetchShows(): Promise<Show[]> {
  try {
    const response = await apiFetch(API_BASE)
    if (!response.ok) {
      throw new Error("Failed to fetch shows")
    }
    const data = await response.json()
    return data.shows || []
  } catch (error) {
    console.error("Error fetching shows:", error)
    throw error
  }
}

export async function createShow(show: Show): Promise<Show> {
  try {
    const response = await apiFetch(API_BASE, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(show),
    })

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, "Failed to create show"))
    }

    const data = await response.json()
    // Transform back to Show format
    const dbShow = data.show
    return {
      id: dbShow.id,
      show: dbShow.show,
      date: dbShow.date,
      city: dbShow.city,
      venue: dbShow.venue,
      ticket: dbShow.ticket,
      ticketVendor: dbShow.ticket_vendor,
      ticketLocation: dbShow.ticket_location,
      attendance: dbShow.attendance,
      note: dbShow.note || undefined,
    }
  } catch (error) {
    console.error("Error creating show:", error)
    throw error
  }
}

export async function updateShow(show: Show & { id: string }): Promise<Show> {
  try {
    const response = await apiFetch(API_BASE, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(show),
    })

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, "Failed to update show"))
    }

    const data = await response.json()
    return data.show
  } catch (error) {
    console.error("Error updating show:", error)
    throw error
  }
}

export async function deleteShow(id: string): Promise<void> {
  try {
    const response = await apiFetch(`${API_BASE}?id=${encodeURIComponent(id)}`, { method: "DELETE" })

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, "Failed to delete show"))
    }
  } catch (error) {
    console.error("Error deleting show:", error)
    throw error
  }
}
