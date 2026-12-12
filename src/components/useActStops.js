import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { svhPx } from './viewport.js'

/**
 * One push, one stop. A wheel or trackpad push, a swipe or an arrow key glides to the next stop, and
 * the rest of that push (its momentum) is swallowed. Every page stops with its top edge on the top
 * of the screen, so its entrance can play from there.
 *
 * Stops, in page order:
 *   - a scene with acts: one per act marker (it registers them with `useActStops`)
 *   - a page that fits the screen, or holds it with a sticky stage: its top
 *   - a page taller than the screen: its top, then its section breaks, then its bottom edge
 *
 * An act may pass `held(actIndex)`: while it is still playing, a push onward waits for it.
 * Going back is never held.
 */
const QUIET_MS = 180 // a wheel push is over once the wheel has been still this long
const REPUSH_MS = 900 // after this, a clearly harder push counts as a new one
const SWIPE_PX = 24
const FOOT_PX = 70 // kept clear for the floating index at the bottom

const scenes = new Map()
const gesture = { locked: false, lockedAt: 0, lastAt: 0, lastSize: 0 }
let glideRaf = 0
let glideDir = 0

/** Layout offset from the top of the document; entrance transforms do not count. */
const offsetOf = (el) => {
  let y = 0
  for (let node = el; node; node = node.offsetParent) y += node.offsetTop
  return y
}

/** The pieces a tall page is built from, as [top, bottom] pairs measured from the top of the page. */
function blocksOf(section, vh, room) {
  const base = offsetOf(section)
  const found = []
  const walk = (el, depth) => {
    for (const child of el.children) {
      if (!child.offsetHeight) continue
      const { position } = getComputedStyle(child)
      if (position === 'absolute' || position === 'fixed') continue
      // `data-page` is laid out as one screen: it gets one stop, with its own top on the screen top
      if (child.hasAttribute('data-page')) {
        const top = offsetOf(child) - base
        found.push([top, top + Math.min(child.offsetHeight, room)])
      } else if (child.offsetHeight > vh * 0.75 && child.children.length && depth < 6) walk(child, depth + 1)
      else {
        const top = offsetOf(child) - base
        found.push([top, top + child.offsetHeight])
      }
    }
  }
  walk(section, 0)
  found.sort((a, b) => a[0] - b[0])

  // things side by side are one block
  const rows = []
  for (const [top, bottom] of found) {
    const last = rows[rows.length - 1]
    if (last && top < last[1] - 4) last[1] = Math.max(last[1], bottom)
    else rows.push([top, bottom])
  }
  // a heading or rule stays with what follows it
  for (let i = 0; i < rows.length - 1; ) {
    const short = rows[i][1] - rows[i][0] < vh * 0.2
    if (short && rows[i + 1][1] - rows[i][0] <= room) rows.splice(i, 2, [rows[i][0], rows[i + 1][1]])
    else i += 1
  }
  return rows
}

/** Stops inside one page, measured from its top. */
function pageStops(section) {
  const vh = svhPx()
  const end = section.offsetHeight - vh
  if (end <= vh * 0.06) return [0]
  const pinned = [...section.children].some(
    (c) => c.offsetHeight >= vh * 0.9 && getComputedStyle(c).position === 'sticky',
  )
  if (pinned) return [0]

  const head = document.querySelector('header')?.offsetHeight || 72
  const room = vh - head - FOOT_PX
  const blocks = blocksOf(section, vh, room)
  const screens = [...section.querySelectorAll('[data-page]')].map((el) => offsetOf(el) - offsetOf(section) - head)
  const stops = [0]
  let last = 0
  while (last < end - 1) {
    const unseen = blocks.find(([, bottom]) => bottom > last + vh - FOOT_PX + 4)
    if (!unseen) break
    let next = unseen[0] - head
    if (next <= last + vh * 0.25) next = last + room // one block taller than the screen
    if (next > end - vh * 0.1) next = end
    // never stop just short of a one-screen page, or step over it: land on it
    const screen = screens.find((y) => y > last + 8 && y <= next + vh * 0.25)
    if (screen !== undefined) next = screen
    stops.push(Math.round(next))
    last = next
  }
  // drop a last little step that would show nothing the bottom edge does not
  if (stops.length > 2) {
    const [pen, tail] = stops.slice(-2)
    const lost = blocks.some(([top]) => top >= pen + head / 2 && top < tail + head / 2)
    if (tail - pen < vh * 0.2 && !lost) stops.splice(-2, 1)
  }
  return stops
}

/** Every stop on the site, top to bottom. */
function allStops() {
  const limit = document.documentElement.scrollHeight - window.innerHeight
  const list = []
  document.querySelectorAll('.page-shell > section').forEach((section) => {
    // a scene registers its track, which may be the page itself or a box inside it
    const key = [...scenes.keys()].find((el) => section.contains(el))
    const scene = key && scenes.get(key)
    const top = offsetOf(section)
    const marks = scene ? [...key.querySelectorAll(scene.selector)] : []
    const at = marks.length ? marks.map(offsetOf) : pageStops(section).map((s) => top + s)
    at.forEach((y, act) => list.push({ y: Math.min(Math.round(y), limit), scene, act }))
  })
  return list
}

/** What a push should do: `{ target }` to glide, `{ hold: true }` to wait, or null to leave it be. */
function plan(dir) {
  // turning back mid-glide is allowed; pushing on waits for the page to arrive
  if (glideRaf && dir === glideDir) return { hold: true }
  const y = window.scrollY
  const stops = allStops()
  if (dir > 0) {
    const here = [...stops].reverse().find((s) => s.y <= y + 8)
    if (here?.scene?.held.current?.(here.act)) return { hold: true }
    const next = stops.find((s) => s.y > y + 8)
    return next ? { target: next.y } : null
  }
  const prev = [...stops].reverse().find((s) => s.y < y - 8)
  return prev ? { target: prev.y } : null
}

const stopGlide = () => {
  cancelAnimationFrame(glideRaf)
  glideRaf = 0
}

function glide(top) {
  stopGlide()
  const from = window.scrollY
  const dist = top - from
  glideDir = Math.sign(dist)
  // the flight of the mark from the Opening to The Name is scrubbed by the scroll: give it time
  const flight = from < svhPx() * 0.5 || top < svhPx() * 0.5
  const ms = flight ? 1600 : Math.min(1100, 560 + Math.abs(dist) * 0.45)
  const t0 = performance.now()
  const step = (now) => {
    const u = Math.min(1, Math.max(0, (now - t0) / ms))
    const k = u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2
    window.scrollTo({ top: from + dist * k, behavior: 'instant' })
    glideRaf = u < 1 ? requestAnimationFrame(step) : 0
  }
  glideRaf = requestAnimationFrame(step)
}

/** Overlays, inner scrollers and a zoomed-in phone keep the browser's own scrolling. */
function leaveAlone(target) {
  if ((window.visualViewport?.scale ?? 1) > 1.01) return true
  if (document.querySelector('.lightbox-backdrop, .astrolabe-modal-backdrop')) return true
  for (let el = target; el instanceof Element && el !== document.body; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true
  }
  return false
}

function onWheel(e) {
  if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY) || leaveAlone(e.target)) return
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
  const move = plan(Math.sign(delta))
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
  if (!dir || leaveAlone(e.target)) return
  const move = plan(dir)
  if (!move) return
  e.preventDefault()
  if (move.target !== undefined && !e.repeat) glide(move.target)
}

let touch = null

function onTouchStart(e) {
  touch = e.touches.length === 1 && !leaveAlone(e.target) ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null
}

function onTouchMove(e) {
  if (!touch || e.touches.length > 1) return
  const dx = touch.x - e.touches[0].clientX
  const dy = touch.y - e.touches[0].clientY
  if (touch.move === undefined) {
    if (!dy || Math.abs(dx) > Math.abs(dy)) return
    touch.move = e.cancelable ? plan(Math.sign(dy)) : null
  }
  if (!touch.move) return
  if (e.cancelable) e.preventDefault()
  if (!touch.fired && touch.move.target !== undefined && Math.abs(dy) > SWIPE_PX) {
    touch.fired = true
    glide(touch.move.target)
  }
}

const onClick = (e) => {
  if (e.target.closest?.('button, a')) stopGlide()
}

/** Mounted once for the whole page. With reduced motion, scrolling is left entirely to the browser. */
export function usePageStops() {
  const reduce = useReducedMotion()
  useEffect(() => {
    if (reduce) return undefined
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKey)
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    // a click may start its own scroll (index, "follow into" buttons): let it have the page
    window.addEventListener('click', onClick, true)
    return () => {
      stopGlide()
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('click', onClick, true)
    }
  }, [reduce])
}

/** A scene with acts: `selector` finds one marker per act inside the section. */
export function useActStops(sectionRef, selector, held) {
  const heldRef = useRef(held)
  heldRef.current = held

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined
    scenes.set(section, { selector, held: heldRef })
    return () => scenes.delete(section)
  }, [sectionRef, selector])
}
