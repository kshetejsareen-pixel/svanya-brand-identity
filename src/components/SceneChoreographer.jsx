import { useEffect } from 'react'
import { useReducedMotion } from 'framer-motion'
import { MEMORY, REWIND, announce } from './sceneMemory.js'

/**
 * Site-wide choreography layer. It does three things, all with transform / opacity only:
 *
 * 1. ARRIVAL  — adds `is-arrived` to a scene while it sits in the middle of the screen, so CSS can run a
 *    timed entrance (elements marked `.cho`) and replay it the next time the scene is reached.
 * 2. SCRIPT   — marks the elements of pinned scenes that enter on that timeline (who, when, how far).
 * 3. FOCUS    — publishes `--light` for each scene, so the whole of it (not just its words) dims as it
 *    leaves or waits, and only the scene holding the screen is lit.
 * 4. MEMORY   — marks what has been played, so the way back up finds it finished (see sceneMemory.js).
 */

// [selector, startSeconds, stepSeconds between matches, risePx]
const SCRIPT = {
  purpose: [
    ['.purpose-crest-group', 2.5, 0, 12],
    ['.purpose-beat-nav', 2.8, 0, 10],
  ],
  context: [['.cxd-hud-top', 8.4, 0, 12]],
  // Scene 06 times its own entrance in the stylesheet: the brush leads, the header settles last.
  mark: [['.mark-hud-top', 5.2, 0, 12]],
  'brand-world': [['.bw-cat-btn', 0.45, 0.04, 10]],
}

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const soft = (v) => {
  const t = clamp01(v)
  return t * t * (3 - 2 * t)
}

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

    let remembered = false

    // 1. Arrival: a scene is "arrived" while it overlaps the middle band of the screen.
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          e.target.classList.toggle('is-arrived', e.isIntersecting)
          // The script clock: delays inside the scene count from this moment.
          if (e.isIntersecting) {
            e.target.dataset.arrivedAt = String(performance.now())
            if (e.target.id !== 'opening') {
              e.target.dataset.seen = ''
              remembered = true
            }
          }
          else delete e.target.dataset.arrivedAt
        })
      },
      { rootMargin: '-32% 0px -32% 0px', threshold: 0 },
    )
    sections.forEach((sec) => io.observe(sec))

    // 3. Focus: only the scene that holds the screen is lit. A scene dims as a whole (borders, rules,
    //    friezes and backdrop with it) once its bottom edge rises past, and while it waits below. Its
    //    edge lines are held back until it has settled, so no seam ever cuts across the frame.
    const staged = sections.filter((sec) => sec.id !== 'opening')
    staged.forEach((sec) => sec.classList.add('cho-stage'))
    let raf = 0
    let stillTimer = 0
    const last = new Map()
    const update = () => {
      raf = 0
      const vh = window.innerHeight
      const atEnd = window.scrollY + vh >= document.documentElement.scrollHeight - 2
      let changed = false
      // Back at the opening: the next journey down plays from the start.
      if (remembered && window.scrollY < vh * 0.25) {
        staged.forEach((sec) => {
          delete sec.dataset.seen
          delete sec.dataset.done
        })
        remembered = false
        announce(REWIND)
      }
      staged.forEach((sec, i) => {
        const r = sec.getBoundingClientRect()
        // A long, soft-shouldered handover; the stylesheet also eases each change over time.
        const exit = i === staged.length - 1 ? 0 : soft((vh * 0.86 - r.bottom) / (vh * 0.55))
        const enter = atEnd ? 0 : soft((r.top - vh * 0.14) / (vh * 0.55))
        const light = (1 - 0.9 * exit) * (1 - 0.9 * enter)
        // Settled as finished only while out of sight: passed above, or seen and now below.
        const passed = r.bottom <= 1 || (r.top >= vh - 1 && sec.hasAttribute('data-seen'))
        if (passed && !sec.hasAttribute('data-done')) {
          sec.dataset.done = ''
          remembered = true
          changed = true
        }
        const prev = last.get(sec)
        if (prev !== undefined && Math.abs(prev - light) < 0.004) return
        last.set(sec, light)
        sec.style.setProperty('--light', light.toFixed(3))
        sec.classList.toggle('is-dim', light < 0.97)
        if (light < 0.97) sec.classList.remove('is-edged')
      })
      if (changed) announce(MEMORY)
    }
    // Gold rules and patterned bands come back last, once the page is still, so they never travel.
    const settle = () => {
      staged.forEach((sec) => {
        if ((last.get(sec) ?? 0) >= 0.97) sec.classList.add('is-edged')
      })
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update)
      clearTimeout(stillTimer)
      stillTimer = setTimeout(settle, 260)
    }
    update()
    settle()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(stillTimer)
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
      staged.forEach((sec) => {
        sec.classList.remove('cho-stage', 'is-dim', 'is-edged')
        delete sec.dataset.seen
        delete sec.dataset.done
        sec.style.removeProperty('--light')
      })
    }
  }, [reduce])

  return null
}
