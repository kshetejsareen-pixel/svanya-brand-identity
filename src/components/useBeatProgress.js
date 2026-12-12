import { useEffect, useRef } from 'react'
import { animate, useMotionValue, useReducedMotion } from 'framer-motion'
import { REWIND } from './sceneMemory.js'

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
 * `follow` is for scenes with several acts: the tween turns towards whichever act you are on, straight
 * away. The page itself is never moved or held. Parking it used to shove the scroll back against the
 * wheel or finger, which showed as a jerk in everything that drifts with the page.
 * An act already seen on this journey plays quickly when you pass back over it.
 * Reduced motion jumps straight to the stop.
 */
const EASE_SETTLE = [0.4, 0, 0.12, 1]
const EASE_CARRY = [0.25, 0.55, 0.3, 1]
const REVISIT_SECONDS = 0.7

// Cinematic pace: every beat plays this much slower than its raw per-scene timing.
export const BEAT_PACE = 1.65

// A beat landing is an impact: the diamond field answers with a ring of light, as it does when
// the logo docks in Scene 02.
export function landRipple() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(
    new CustomEvent('svanya:ripple', {
      detail: { x: window.innerWidth / 2, y: window.innerHeight * 0.5, r: 60, dir: 1 },
    })
  )
}

export function useBeatProgress(source, stops, options = {}) {
  const { bounds, perUnit = 3.4, min = 1, max = 2.6, hysteresis = 0.012, impact = true, follow = false, legTime = null, legPath = null } = options
  const reduce = useReducedMotion()
  const out = useMotionValue(stops[0])
  const stopsRef = useRef(stops)
  const boundsRef = useRef(bounds)
  const legRef = useRef(legTime)
  legRef.current = legTime
  const pathRef = useRef(legPath)
  pathRef.current = legPath
  stopsRef.current = stops
  boundsRef.current = bounds

  useEffect(() => {
    const st = stopsRef.current
    const edges = boundsRef.current || st.slice(1).map((s, i) => (st[i] + s) / 2)

    const zoneAt = (p) => edges.filter((e) => p > e).length
    let zone = zoneAt(source.get())
    let reached = zone // the furthest beat seen on this journey
    const onRewind = () => {
      reached = 0
    }
    window.addEventListener(REWIND, onRewind)
    let heading = zone // the stop we are at, or travelling to
    let dir = 0
    let ctrl = null
    let pending = null

    out.set(st[zone])

    const run = (idx, carry, seconds) => {
      if (ctrl) ctrl.stop()
      const to = st[idx]
      const from = out.get()
      const dist = Math.abs(to - from)
      heading = idx
      if (dist < 1e-4) {
        out.set(to)
        ctrl = null
        return
      }
      dir = Math.sign(to - from)
      // legTime(destinationIndex, direction) -> seconds lets one leg run longer or shorter than the rest
      const custom = legRef.current ? legRef.current(idx, dir) : undefined
      const dur = seconds ?? custom ?? BEAT_PACE * Math.min(max, Math.max(carry ? min * 0.7 : min, dist * perUnit))
      // legPath(destinationIndex, direction, from) -> { keys, times, duration } choreographs a leg with its
      // own holds; keys are the progress values passed through on the way. It is never hurried as a
      // revisit: having brushed past an act is not the same as having watched it.
      const path = pathRef.current ? pathRef.current(idx, dir, from) : undefined
      ctrl = animate(out, path ? [from, ...path.keys, to] : to, {
        duration: path ? path.duration : dur,
        times: path?.times,
        ease: path ? 'easeInOut' : carry ? EASE_CARRY : EASE_SETTLE,
        onComplete: () => {
          ctrl = null
          if (impact && (path || !seconds)) landRipple()
          const next = pending
          pending = null
          if (next !== null && next !== heading) run(next, false)
        },
      })
    }

    const onZone = (z, revisit) => {
      if (reduce) {
        out.set(st[z])
        heading = z
        return
      }
      if (follow) {
        pending = null
        if (ctrl || z !== heading) run(z, Boolean(ctrl), revisit ? REVISIT_SECONDS : undefined)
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

    const unsub = source.on('change', (p) => {
      let z = zone
      while (z < edges.length && p > edges[z] + hysteresis) z += 1
      while (z > 0 && p < edges[z - 1] - hysteresis) z -= 1
      if (z !== zone) {
        const revisit = z <= reached
        zone = z
        reached = Math.max(reached, z)
        onZone(z, revisit)
      }
    })

    return () => {
      unsub()
      window.removeEventListener(REWIND, onRewind)
      if (ctrl) ctrl.stop()
    }
  }, [source, out, reduce, perUnit, min, max, hysteresis, impact, follow])

  return out
}
