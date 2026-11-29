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
 * Also scrolls a focused form field to the middle of its scroll container,
 * so the field below it stays visible while typing.
 */
export function useVisualViewport() {
  useEffect(() => {
    const vv = window.visualViewport
    const root = document.documentElement

    const update = () => {
      if (!vv) return
      root.style.setProperty("--vvh", `${vv.height}px`)
      root.style.setProperty("--vvt", `${vv.offsetTop}px`)
      // iOS pans the whole document when the keyboard opens; our layout is already sized
      // to the visible area, so undo the pan to keep the header in view.
      if (window.scrollY !== 0) window.scrollTo(0, 0)
    }

    const findScrollParent = (el: HTMLElement | null): HTMLElement | null => {
      while (el && el !== document.body) {
        const { overflowY } = getComputedStyle(el)
        if ((overflowY === "auto" || overflowY === "scroll") && el.scrollHeight > el.clientHeight) return el
        el = el.parentElement
      }
      return null
    }

    let focusTimer: ReturnType<typeof setTimeout> | undefined
    const onFocusIn = (e: FocusEvent) => {
      const target = e.target
      if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement)) {
        return
      }
      clearTimeout(focusTimer)
      // Wait for the keyboard animation to finish and the layout to resize
      focusTimer = setTimeout(() => {
        const container = findScrollParent(target.parentElement)
        if (!container) return
        const containerRect = container.getBoundingClientRect()
        const targetRect = target.getBoundingClientRect()
        const top =
          container.scrollTop + targetRect.top - containerRect.top - (container.clientHeight - targetRect.height) / 2
        container.scrollTo({ top: Math.max(0, top), behavior: "smooth" })
      }, 300)
    }

    update()
    vv?.addEventListener("resize", update)
    vv?.addEventListener("scroll", update)
    document.addEventListener("focusin", onFocusIn)
    return () => {
      vv?.removeEventListener("resize", update)
      vv?.removeEventListener("scroll", update)
      document.removeEventListener("focusin", onFocusIn)
      clearTimeout(focusTimer)
    }
  }, [])
}
