import { useEffect } from 'react'

/**
 * Stage manners for the logo. It is on stage only while its own dock has room on screen:
 * enters once most of the dock is clear of the header and the index, leaves before the dock
 * reaches the edge. No scroll maths, so it can never drift across the copy.
 */
const ENTER = 0.82
const EXIT = 0.42

// The diamonds behind every scene answer the logo: a ring of light on arrival (dir 1),
// a softer one as it leaves (dir -1). AmbientCanvas listens.
export function sendRipple(el, dir = 1) {
  const r = el.getBoundingClientRect()
  window.dispatchEvent(
    new CustomEvent('svanya:ripple', {
      detail: { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width * 0.6, dir },
    })
  )
}

export function useMarkPresence(ref, { ripple = true, once = false } = {}) {
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const dock = el.closest('.mark-dock') || el
    let on = false
    const io = new IntersectionObserver(
      ([entry]) => {
        const k = entry.intersectionRatio
        const next = on ? k > EXIT : k >= ENTER
        if (next === on) return
        on = next
        dock.classList.toggle('is-present', on)
        if (ripple) sendRipple(dock, on ? 1 : -1)
        if (on && once) io.disconnect()
      },
      { rootMargin: '-78px 0px -84px 0px', threshold: [0, 0.2, EXIT, 0.6, ENTER, 1] }
    )
    io.observe(dock)
    return () => {
      io.disconnect()
      dock.classList.remove('is-present')
    }
  }, [ref, ripple, once])
}
