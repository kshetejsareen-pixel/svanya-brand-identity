import { useEffect, useRef } from 'react'
import { svhPx } from './viewport.js'

/**
 * One push, one act. Scenes register their scroll-stop markers; inside them a wheel or trackpad push,
 * a swipe or an arrow key glides to the next act, and the rest of that push (its momentum) is
 * swallowed. Past the last act the same push carries on to the next scene. The page only ever moves
 * the way you pushed.
 *
 * A scene may pass `held(actIndex)`: while that act is still playing, a push onward waits for it.
 * Going back is never held.
 */
const QUIET_MS = 180 // a wheel push is over once the wheel has been still this long
const REPUSH_MS = 900 // after this, a clearly harder push counts as a new one
const SWIPE_PX = 24

const scenes = new Set()
const gesture = { locked: false, lockedAt: 0, lastAt: 0, lastSize: 0 }

const measure = (scene) => {
  const y = window.scrollY
  const at = [...scene.section.querySelectorAll(scene.selector)].map((s) => Math.round(s.getBoundingClientRect().top + y))
  return { scene, at, first: at[0], end: at[at.length - 1], bottom: Math.round(scene.section.getBoundingClientRect().bottom + y) }
}

/** What a push should do: `{ target }` to glide, `{ hold: true }` to wait, or null to scroll freely. */
function plan(dir, reach) {
  const y = window.scrollY
  const list = [...scenes].map(measure).filter((m) => m.at.length).sort((a, b) => a.first - b.first)
  const inside = list.find((m) => y >= m.first - 8 && y < m.bottom - 8)

  if (inside) {
    const act = Math.max(0, inside.at.filter((t) => t <= y + 8).length - 1)
    if (dir > 0) {
      if (inside.scene.held.current?.(act)) return { hold: true }
      return { target: inside.at.find((t) => t > y + 8) ?? inside.bottom }
    }
    const back = [...inside.at].reverse().find((t) => t < y - 8)
    if (back !== undefined) return { target: back }
    const above = list.find((m) => Math.abs(m.bottom - inside.first) < 8)
    return { target: above ? above.end : Math.max(0, inside.first - svhPx()) }
  }

  // not in a scene, but this push would carry into one: stop at its nearest act
  if (dir > 0) {
    const next = list.find((m) => y < m.first - 8 && y + reach >= m.first)
    return next ? { target: next.first } : null
  }
  const prev = [...list].reverse().find((m) => y >= m.bottom - 8 && y - reach <= m.end)
  return prev ? { target: prev.end } : null
}

const glide = (top) => window.scrollTo({ top, behavior: 'smooth' })

function onWheel(e) {
  if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
  const now = performance.now()
  const delta = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY
  const size = Math.abs(delta)
  const pushedAgain = now - gesture.lockedAt > REPUSH_MS && size > 30 && size > gesture.lastSize * 1.6
  if (gesture.locked && (now - gesture.lastAt > QUIET_MS || pushedAgain)) gesture.locked = false
  gesture.lastAt = now
  gesture.lastSize = size
  if (gesture.locked) {
    e.preventDefault()
    return
  }
  // a scroll already under way cannot be stopped, so do not fight it
  const move = e.cancelable && plan(Math.sign(delta), size)
  if (!move) return
  e.preventDefault()
  gesture.locked = true
  gesture.lockedAt = now
  if (move.target !== undefined) glide(move.target)
}

function onKey(e) {
  if (e.altKey || e.ctrlKey || e.metaKey) return
  const space = e.key === ' '
  if (space && e.target.closest?.('button, a, input, textarea, select')) return
  const dir =
    e.key === 'ArrowDown' || e.key === 'PageDown' || (space && !e.shiftKey)
      ? 1
      : e.key === 'ArrowUp' || e.key === 'PageUp' || (space && e.shiftKey)
        ? -1
        : 0
  const move = dir && plan(dir, 0)
  if (!move) return
  e.preventDefault()
  if (move.target !== undefined && !e.repeat) glide(move.target)
}

// Touch is handled per scene, so the rest of the page keeps the browser's own scrolling.
function touchHandlers() {
  let touch = null
  return {
    touchstart: (e) => {
      touch = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null
    },
    touchmove: (e) => {
      if (!touch || e.touches.length > 1) return
      const dx = touch.x - e.touches[0].clientX
      const dy = touch.y - e.touches[0].clientY
      if (touch.move === undefined) {
        if (!dy || Math.abs(dx) > Math.abs(dy) * 1.5) return
        touch.move = e.cancelable ? plan(Math.sign(dy), 0) : null
      }
      if (!touch.move) return
      if (e.cancelable) e.preventDefault()
      if (!touch.fired && touch.move.target !== undefined && Math.abs(dy) > SWIPE_PX) {
        touch.fired = true
        glide(touch.move.target)
      }
    },
  }
}

export function useActStops(sectionRef, selector, held) {
  const heldRef = useRef(held)
  heldRef.current = held

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined
    const scene = { section, selector, held: heldRef }
    const touch = touchHandlers()
    if (!scenes.size) {
      window.addEventListener('wheel', onWheel, { passive: false })
      window.addEventListener('keydown', onKey)
    }
    scenes.add(scene)
    section.addEventListener('touchstart', touch.touchstart, { passive: true })
    section.addEventListener('touchmove', touch.touchmove, { passive: false })
    return () => {
      scenes.delete(scene)
      section.removeEventListener('touchstart', touch.touchstart)
      section.removeEventListener('touchmove', touch.touchmove)
      if (!scenes.size) {
        window.removeEventListener('wheel', onWheel)
        window.removeEventListener('keydown', onKey)
      }
    }
  }, [sectionRef, selector])
}
