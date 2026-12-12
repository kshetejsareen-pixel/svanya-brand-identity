import { useEffect } from 'react'
import { useReducedMotion } from 'framer-motion'
import { MEMORY, REWIND } from './sceneMemory.js'

const HEADER = 90 // px covered by the top bar
const FOOT = 80 // px covered by the index at the bottom
const STEP = 380 // ms between elements; `data-step` overrides it

/**
 * One element at a time, from the top. Every `[data-beat]` in the section arrives in reading order, once
 * it is on screen and the page is still. Anything already scrolled past is simply there, so the way back
 * up finds the page finished. A `[data-beat-once]` panel plays once; content swapped into it later
 * (another tab) shows straight away. Going back to the opening starts over. The look is in the stylesheet.
 */
export function useReadingOrder(ref) {
  const reduce = useReducedMotion()

  useEffect(() => {
    const section = ref.current
    if (!section || reduce) return undefined
    let timer = 0
    let next = 0
    let movedAt = 0

    const waiting = () =>
      Array.from(section.querySelectorAll('[data-beat]:not([data-on])')).filter((el) => !el.closest('[data-played]'))

    const show = (el, instantly) => {
      if (instantly) el.dataset.now = ''
      el.dataset.on = ''
      el.dispatchEvent(new CustomEvent('beat'))
    }

    const tick = () => {
      const t = performance.now()
      let due = t >= next && t - movedAt > 140
      waiting().forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.bottom < HEADER) show(el, true)
        else if (due && r.top < window.innerHeight - FOOT) {
          show(el)
          next = t + Number(el.dataset.step || STEP)
          due = false
        }
      })
      section.querySelectorAll('[data-beat-once][data-on]:not([data-played])').forEach((panel) => {
        if (!panel.querySelector('[data-beat]:not([data-on])')) panel.dataset.played = ''
      })
    }

    // The clock only runs while the section is on screen.
    const io = new IntersectionObserver(([entry]) => {
      clearInterval(timer)
      if (!entry.isIntersecting) return
      next = performance.now() + 200
      timer = setInterval(tick, 60)
    })
    io.observe(section)

    const moved = () => {
      movedAt = performance.now()
    }
    // Jumped straight past: it is finished when the visitor comes back up to it.
    const remember = () => {
      if (section.hasAttribute('data-done') && section.getBoundingClientRect().bottom <= 1) {
        waiting().forEach((el) => show(el, true))
      }
    }
    const rewind = () => {
      section.querySelectorAll('[data-on], [data-played]').forEach((el) => {
        delete el.dataset.on
        delete el.dataset.now
        delete el.dataset.played
      })
    }

    window.addEventListener('scroll', moved, { passive: true })
    window.addEventListener(MEMORY, remember)
    window.addEventListener(REWIND, rewind)
    return () => {
      clearInterval(timer)
      io.disconnect()
      window.removeEventListener('scroll', moved)
      window.removeEventListener(MEMORY, remember)
      window.removeEventListener(REWIND, rewind)
    }
  }, [ref, reduce])
}
