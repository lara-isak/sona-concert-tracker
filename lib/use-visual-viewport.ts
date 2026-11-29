"use client"

import { useEffect } from "react"

/**
 * Keeps the layout in sync with the *visible* viewport so the on-screen keyboard
 * (especially on iOS, which overlays the page instead of resizing it) never hides content.
 *
 * Sets CSS variables on <html>:
 *   --vvh  visible viewport height (shrinks when the keyboard opens)
 *   --vvt  offset of the visible viewport from the top of the layout viewport
 *          (iOS pans the page when the keyboard opens; fixed elements use this to stay in view)
 *
 * Also nudges a focused text field into view (only when it's hidden), leaving
 * enough room that the field below it stays visible while typing.
 */
export function useVisualViewport() {
  useEffect(() => {
    const vv = window.visualViewport
    const root = document.documentElement

    // Fields that show a picker instead of the keyboard (dropdowns, date/time inputs)
    const usesPicker = (el: Element | null) =>
      el instanceof HTMLSelectElement ||
      (el instanceof HTMLInputElement && ["date", "time", "datetime-local", "month", "checkbox", "radio"].includes(el.type))

    const usesKeyboard = (el: Element | null): el is HTMLInputElement | HTMLTextAreaElement =>
      (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) && !usesPicker(el)

    let lastHeight = 0
    const update = () => {
      if (!vv) return
      // Moving from a text field to a dropdown hides the keyboard for a moment. Don't grow the
      // layout in that case, otherwise the sheet jumps down and back up when the keyboard returns.
      if (vv.height > lastHeight && lastHeight > 0 && usesPicker(document.activeElement)) return
      lastHeight = vv.height
      root.style.setProperty("--vvh", `${vv.height}px`)
      root.style.setProperty("--vvt", `${vv.offsetTop}px`)
      // iOS pans the whole document when the keyboard opens. On the main page our layout is
      // already sized to the visible area, so undo the pan to keep the header in view.
      // Dialogs follow the pan via --vvt, so leave it alone there (undoing it causes jitter).
      const dialogOpen = document.querySelector('[data-slot="dialog-content"]') !== null
      if (!dialogOpen && window.scrollY !== 0) window.scrollTo(0, 0)
    }

    const findScrollParent = (el: HTMLElement | null): HTMLElement | null => {
      while (el && el !== document.body) {
        const { overflowY } = getComputedStyle(el)
        if ((overflowY === "auto" || overflowY === "scroll") && el.scrollHeight > el.clientHeight) return el
        el = el.parentElement
      }
      return null
    }

    // Space to keep visible below a focused field, so the next field isn't hidden
    const ROOM_BELOW = 96
    const ROOM_ABOVE = 16

    let focusTimer: ReturnType<typeof setTimeout> | undefined
    const onFocusIn = (e: FocusEvent) => {
      const target = e.target
      if (!usesKeyboard(target as Element)) return
      const field = target as HTMLElement
      clearTimeout(focusTimer)
      // Wait for the keyboard animation to finish and the layout to resize
      focusTimer = setTimeout(() => {
        const container = findScrollParent(field.parentElement)
        if (!container) return
        const containerRect = container.getBoundingClientRect()
        const targetRect = field.getBoundingClientRect()
        // Only scroll when the field (plus a bit of room for the next one) is actually out of view
        let delta = 0
        if (targetRect.bottom + ROOM_BELOW > containerRect.bottom) {
          delta = targetRect.bottom + ROOM_BELOW - containerRect.bottom
        } else if (targetRect.top - ROOM_ABOVE < containerRect.top) {
          delta = targetRect.top - ROOM_ABOVE - containerRect.top
        }
        if (Math.abs(delta) > 1) container.scrollBy({ top: delta, behavior: "smooth" })
      }, 300)
    }

    // When focus leaves a dropdown, catch up on any viewport change we skipped
    let blurTimer: ReturnType<typeof setTimeout> | undefined
    const onFocusOut = () => {
      clearTimeout(blurTimer)
      blurTimer = setTimeout(update, 100)
    }

    update()
    vv?.addEventListener("resize", update)
    vv?.addEventListener("scroll", update)
    document.addEventListener("focusin", onFocusIn)
    document.addEventListener("focusout", onFocusOut)
    return () => {
      vv?.removeEventListener("resize", update)
      vv?.removeEventListener("scroll", update)
      document.removeEventListener("focusin", onFocusIn)
      document.removeEventListener("focusout", onFocusOut)
      clearTimeout(focusTimer)
      clearTimeout(blurTimer)
    }
  }, [])
}
