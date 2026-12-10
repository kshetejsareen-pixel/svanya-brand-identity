import { useEffect, useRef } from 'react'
import { animate, useMotionValue, useReducedMotion } from 'framer-motion'
import { svhPx } from './viewport.js'

/**
 * Run-to-finish progress for scroll scenes.
 *
 * A scene used to follow the scroll position through a spring, so whatever was half drawn when
 * you stopped scrolling stayed half drawn. This hook keeps the same shape (a MotionValue from 0
 * to 1 that every useTransform curve reads) but moves it on a clock instead:
 *
 *   - `stops` are the resting values, where a beat is fully shown (read them off the plateaus in
 *     the scene's useTransform curves).
 *   - `bounds` are the scroll positions where the scene hands over from one beat to the next.
 *     Default: halfway between stops.
 *   - Crossing a bound starts a tween to that beat's stop. It runs all the way through, even if
 *     you stop scrolling or lift your finger.
 *   - Carrying on in the same direction pushes the tween on to the next stop without stopping.
 *   - Reversing waits for the tween in flight to land, then plays back.
 *
 * `stepwise` never skips a stop: scroll straight past three beats and each plays out in full, in order.
 * `lock: { ref, holdAt }` (with stepwise) makes one gesture move exactly one beat: when you scroll
 * past a bound the page is parked inside the next beat's zone (at holdAt[stop], a 0-1 fraction of
 * the track) and held still until that beat has played out, so a fast fling can neither skip a
 * beat nor carry you out of the scene while it plays. Programmatic scrolls (nav clicks) are never held.
 * Reduced motion jumps straight to the stop.
 */
const EASE_SETTLE = [0.4, 0, 0.12, 1]
const EASE_CARRY = [0.25, 0.55, 0.3, 1]

// Cinematic pace: every beat plays this much slower than its raw per-scene timing.
export const BEAT_PACE = 1.65

// A beat landing is an impact: the diamond field answers with a ring of light, as it does when
// the logo docks in Scene 02.
function landRipple() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(
    new CustomEvent('svanya:ripple', {
      detail: { x: window.innerWidth / 2, y: window.innerHeight * 0.5, r: 60, dir: 1 },
    })
  )
}

export function useBeatProgress(source, stops, options = {}) {
  const { bounds, perUnit = 3.4, min = 1, max = 2.6, hysteresis = 0.012, impact = true, stepwise = false, lock = null, legTime = null } = options
  const reduce = useReducedMotion()
  const out = useMotionValue(stops[0])
  const stopsRef = useRef(stops)
  const boundsRef = useRef(bounds)
  const lockRef = useRef(lock)
  const legRef = useRef(legTime)
  legRef.current = legTime
  lockRef.current = lock
  stopsRef.current = stops
  boundsRef.current = bounds

  useEffect(() => {
    const st = stopsRef.current
    const edges = boundsRef.current || st.slice(1).map((s, i) => (st[i] + s) / 2)

    const zoneAt = (p) => edges.filter((e) => p > e).length
    let zone = zoneAt(source.get())
    let heading = zone // the stop we are at, or travelling to
    let dir = 0
    let ctrl = null
    let pending = null
    let target = zone // stepwise: the beat we are heading for, reached one stop at a time
    const hold = lockRef.current
    let locked = false
    let holdTop = 0
    let unlockTimer = 0
    let lastWheelAt = 0
    let lastTouchAt = 0
    const gesture = () => {
      const now = performance.now()
      return now - lastWheelAt < 700 || now - lastTouchAt < 2600
    }
    const unlock = () => {
      locked = false
      clearTimeout(unlockTimer)
    }

    out.set(st[zone])

    const run = (idx, carry) => {
      if (ctrl) ctrl.stop()
      const to = st[idx]
      const from = out.get()
      const dist = Math.abs(to - from)
      heading = idx
      if (dist < 1e-4) {
        out.set(to)
        ctrl = null
        if (heading === target) unlock()
        return
      }
      dir = Math.sign(to - from)
      // legTime(destinationIndex, direction) -> seconds lets one leg run longer or shorter than the rest
      const custom = legRef.current ? legRef.current(idx, dir) : undefined
      const dur = custom ?? BEAT_PACE * Math.min(max, Math.max(carry ? min * 0.7 : min, dist * perUnit))
      ctrl = animate(out, to, {
        duration: dur,
        ease: carry ? EASE_CARRY : EASE_SETTLE,
        onComplete: () => {
          ctrl = null
          if (impact) landRipple()
          if (stepwise && target !== heading) {
            run(heading + Math.sign(target - heading), false)
            return
          }
          unlock()
          const next = pending
          pending = null
          if (next !== null && next !== heading) run(next, false)
        },
      })
    }

    const onZone = (z) => {
      if (reduce) {
        out.set(st[z])
        heading = z
        return
      }
      if (stepwise) {
        // Never skip a stop: every beat in between plays out in full on the way to the target.
        target = z
        if (!ctrl && z !== heading) run(heading + Math.sign(z - heading), false)
        return
      }
      if (!ctrl) {
        run(z, false)
        return
      }
      if (z === heading) {
        pending = null
        return
      }
      const beyond = dir > 0 ? st[z] > st[heading] : st[z] < st[heading]
      if (beyond) {
        pending = null
        run(z, true)
      } else {
        pending = z
      }
    }

    const park = (n) => {
      const el = hold.ref.current
      if (!el) return false
      const span = Math.max(1, el.offsetHeight - svhPx())
      holdTop = el.getBoundingClientRect().top + window.scrollY + span * hold.holdAt[n]
      locked = true
      clearTimeout(unlockTimer)
      unlockTimer = setTimeout(unlock, 12000) // never trap anyone
      window.scrollTo({ top: holdTop, behavior: 'instant' })
      return true
    }

    const unsub = source.on('change', (p) => {
      if (locked) return
      let z = zone
      while (z < edges.length && p > edges[z] + hysteresis) z += 1
      while (z > 0 && p < edges[z - 1] - hysteresis) z -= 1
      if (z !== zone) {
        if (hold && stepwise && !reduce && gesture()) {
          // One gesture, one beat: take a single step and hold the page until it has played.
          const n = zone + Math.sign(z - zone)
          if (park(n)) {
            zone = n
            onZone(n)
            return
          }
        }
        zone = z
        onZone(z)
      }
    })

    // While a beat plays the page is held: wheel, touch and keys do nothing, and any drift is undone.
    const onWheelIn = (e) => {
      lastWheelAt = performance.now()
      if (locked) e.preventDefault()
    }
    const onTouchIn = (e) => {
      lastTouchAt = performance.now()
      if (locked && e.cancelable) e.preventDefault()
    }
    const onKeyIn = (e) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key)) {
        lastWheelAt = performance.now()
        if (locked) e.preventDefault()
      }
    }
    const onPin = () => {
      if (locked && Math.abs(window.scrollY - holdTop) > 1) window.scrollTo({ top: holdTop, behavior: 'instant' })
    }
    if (hold && stepwise && !reduce) {
      window.addEventListener('wheel', onWheelIn, { passive: false })
      window.addEventListener('touchstart', onTouchIn, { passive: false })
      window.addEventListener('touchmove', onTouchIn, { passive: false })
      window.addEventListener('touchend', onTouchIn, { passive: true })
      window.addEventListener('keydown', onKeyIn)
      window.addEventListener('scroll', onPin, { passive: true })
    }

    return () => {
      unsub()
      unlock()
      window.removeEventListener('wheel', onWheelIn)
      window.removeEventListener('touchstart', onTouchIn)
      window.removeEventListener('touchmove', onTouchIn)
      window.removeEventListener('touchend', onTouchIn)
      window.removeEventListener('keydown', onKeyIn)
      window.removeEventListener('scroll', onPin)
      if (ctrl) ctrl.stop()
    }
  }, [source, out, reduce, perUnit, min, max, hysteresis, impact, stepwise])

  return out
}
