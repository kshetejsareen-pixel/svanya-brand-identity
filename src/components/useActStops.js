import { useEffect } from 'react'

/**
 * Keeps a multi-act scene to one act per push, using the scroll-stop markers inside it.
 *
 * Trackpad and wheel: the browser's proximity snapping lets a strong swipe fly past a stop, so inside
 * the scene a push glides to the next act and the rest of that swipe (its momentum) is swallowed.
 * The page is only ever carried the way you pushed. Touch keeps the browser's own snapping.
 *
 * Proximity snapping also pulls a small scroll back to the stop it started from, which on the last act
 * traps you. So once you are resting there it lets go, and takes hold again when you are clear of it.
 */
const QUIET_MS = 180 // a swipe is over once the wheel has been still this long
const REPUSH_MS = 900 // after this, a clearly harder push counts as a new swipe

export function useActStops(sectionRef, selector) {
  useEffect(() => {
    const stops = [...(sectionRef.current?.querySelectorAll(selector) || [])]
    if (!stops.length) return undefined
    const last = stops[stops.length - 1]

    let locked = false
    let lockedAt = 0
    let lastAt = 0
    let lastSize = 0

    const onWheel = (e) => {
      if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      const now = performance.now()
      const delta = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY
      const size = Math.abs(delta)
      const pushedAgain = now - lockedAt > REPUSH_MS && size > 30 && size > lastSize * 1.6
      if (locked && (now - lastAt > QUIET_MS || pushedAgain)) locked = false
      lastAt = now
      lastSize = size
      if (locked) {
        e.preventDefault()
        return
      }

      const y = window.scrollY
      const at = stops.map((s) => Math.round(s.getBoundingClientRect().top + y))
      const first = at[0]
      const end = at[at.length - 1]
      const down = delta > 0
      const target = down ? at.find((t) => t > y + 8) : [...at].reverse().find((t) => t < y - 8)
      // only inside the scene, or on a push that would carry into it
      const inPlay = down ? y > first - 8 || y + delta > first : y < end + 8 || y + delta < end
      if (target === undefined || !inPlay) return

      e.preventDefault()
      locked = true
      lockedAt = now
      window.scrollTo({ top: target, behavior: 'smooth' })
    }

    const offset = () => last.getBoundingClientRect().top // 0 while resting on it
    let timer = 0
    const check = () => {
      clearTimeout(timer)
      if (offset() > 8 || offset() < -window.innerHeight * 0.4) last.style.scrollSnapAlign = ''
      timer = setTimeout(() => {
        if (Math.abs(offset()) < 8) last.style.scrollSnapAlign = 'none'
      }, 350)
    }

    check()
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('scroll', check, { passive: true })
    return () => {
      clearTimeout(timer)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('scroll', check)
    }
  }, [sectionRef, selector])
}
