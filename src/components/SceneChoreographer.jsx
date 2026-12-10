import { useEffect } from 'react'
import { useReducedMotion } from 'framer-motion'

/**
 * Site-wide choreography layer. It does three things, all with transform / opacity only:
 *
 * 1. ARRIVAL  — adds `is-arrived` to a scene while it sits in the middle of the screen, so CSS can run a
 *    timed entrance (elements marked `.cho`) and replay it the next time the scene is reached.
 * 2. SCRIPT   — marks the elements of pinned scenes that enter on that timeline (who, when, how far).
 * 3. EXIT     — publishes `--exit` (0 to 1) as a scene's last screen leaves, so its content hands over
 *    to the next scene instead of scrolling away at full strength.
 */

// [selector, startSeconds, stepSeconds between matches, risePx]
const SCRIPT = {
  purpose: [
    ['.purpose-crest-group', 0.2, 0, 12],
    ['.purpose-beat-nav', 0.7, 0, 10],
  ],
  context: [['.cxd-hud-top', 0.2, 0, 12]],
  mark: [
    ['.mark-hud-top', 0.2, 0, 12],
    ['.mark-plate-col', 0.55, 0, 0],
    ['.mark-essay-col', 1.15, 0, 16],
  ],
  'brand-world': [['.bw-cat-btn', 1.7, 0.07, 10]],
}

// Scenes that leave through the shared exit. Positioning and Brand World already exit through
// FilmChapterEnvelope; the finale stays at full strength on purpose.
const EXIT_IDS = ['naming', 'ideology', 'purpose', 'context', 'mark', 'colour', 'typography']

const clamp01 = (v) => Math.min(1, Math.max(0, v))

export default function SceneChoreographer() {
  const reduce = useReducedMotion()

  useEffect(() => {
    if (reduce) return undefined
    const sections = Array.from(document.querySelectorAll('.page-shell > section'))
    if (!sections.length) return undefined

    // 2. Script: tag the elements that enter on the arrival timeline.
    const tagged = []
    Object.entries(SCRIPT).forEach(([id, steps]) => {
      const sec = document.getElementById(id)
      if (!sec) return
      steps.forEach(([sel, at, step, y]) => {
        sec.querySelectorAll(sel).forEach((el, i) => {
          el.classList.add('cho')
          el.style.setProperty('--cho-d', `${(at + i * step).toFixed(2)}s`)
          el.style.setProperty('--cho-y', `${y}px`)
          tagged.push(el)
        })
      })
    })

    // 1. Arrival: a scene is "arrived" while it overlaps the middle band of the screen.
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          e.target.classList.toggle('is-arrived', e.isIntersecting)
          // The script clock: delays inside the scene count from this moment.
          if (e.isIntersecting) e.target.dataset.arrivedAt = String(performance.now())
          else delete e.target.dataset.arrivedAt
        })
      },
      { rootMargin: '-32% 0px -32% 0px', threshold: 0 },
    )
    sections.forEach((sec) => io.observe(sec))

    // 3. Exit: only the last screen of a scene, as its bottom edge rises through the viewport.
    const exits = EXIT_IDS.map((id) => document.getElementById(id)).filter(Boolean)
    exits.forEach((sec) => sec.classList.add('cho-exit'))
    let raf = 0
    const last = new Map()
    const update = () => {
      raf = 0
      const vh = window.innerHeight
      exits.forEach((sec) => {
        const b = sec.getBoundingClientRect().bottom
        const v = clamp01((vh * 0.62 - b) / (vh * 0.5))
        const prev = last.get(sec)
        if (prev === undefined || Math.abs(prev - v) > 0.004) {
          last.set(sec, v)
          sec.style.setProperty('--exit', v.toFixed(3))
        }
      })
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      io.disconnect()
      tagged.forEach((el) => {
        el.classList.remove('cho')
        el.style.removeProperty('--cho-d')
        el.style.removeProperty('--cho-y')
      })
      sections.forEach((sec) => {
        sec.classList.remove('is-arrived')
        delete sec.dataset.arrivedAt
      })
      exits.forEach((sec) => {
        sec.classList.remove('cho-exit')
        sec.style.removeProperty('--exit')
      })
    }
  }, [reduce])

  return null
}
