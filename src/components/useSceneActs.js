import { useEffect } from 'react'
import { useReducedMotion } from 'framer-motion'
import { MEMORY, REWIND } from './sceneMemory.js'

/**
 * The opening scene's grammar for a scene that is longer than one screen.
 *
 * Each `[data-act]` inside the scene is one "lead": it starts when it is on screen, and never before the
 * act ahead of it has had its moment (`data-act` holds that moment in seconds). The scene's clock starts
 * when `ready` says the stage is set. An act plays once per journey: on the way back up it is already
 * there (see sceneMemory.js).
 * As an act reaches the header it bows out (`--bow`, 0 to 1), so only one thing holds the eye.
 */
const MAX_WAIT = 3.4

export function useSceneActs(ref, ready = (sec) => sec.classList.contains('is-arrived')) {
  const reduce = useReducedMotion()

  useEffect(() => {
    const sec = ref.current
    if (!sec || reduce) return undefined
    const acts = Array.from(sec.querySelectorAll('[data-act]'))
    const onScreen = new Set()
    let live = false
    let free = 0 // the time (s) at which the next act may begin

    const play = () => {
      if (!live) return
      const now = performance.now() / 1000
      acts.forEach((el) => {
        if (!onScreen.has(el) || el.classList.contains('is-on')) return
        const start = Math.min(Math.max(now, free), now + MAX_WAIT)
        free = start + (Number(el.dataset.act) || 0)
        el.style.setProperty('--base', `${(start - now).toFixed(2)}s`)
        el.classList.add('is-on')
      })
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) onScreen.add(e.target)
          else onScreen.delete(e.target)
        })
        play()
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    sec.classList.add('has-acts')
    acts.forEach((el) => io.observe(el))

    const check = () => {
      const next = ready(sec)
      if (next === live) return
      live = next
      if (live) {
        free = performance.now() / 1000 + 0.35
        play()
      }
    }

    // A finished scene: every act stands at the end of its entrance.
    const finish = () => {
      if (!sec.hasAttribute('data-done')) return
      acts.forEach((el) => {
        if (el.dataset.finished) return
        el.dataset.finished = '1'
        el.style.setProperty('--base', '-30s')
        el.classList.add('is-on')
      })
    }
    const rewind = () => {
      live = false
      acts.forEach((el) => {
        delete el.dataset.finished
        el.classList.remove('is-on')
        el.style.removeProperty('--bow')
      })
    }
    window.addEventListener(MEMORY, finish)
    window.addEventListener(REWIND, rewind)
    const mo = new MutationObserver(check)
    mo.observe(sec, { attributes: true, attributeFilter: ['class'] })
    check()

    let raf = 0
    const bow = () => {
      raf = 0
      // the header's lower edge: an act only bows once it starts to slide under it
      const line = (document.querySelector('.top-nav')?.getBoundingClientRect().bottom || 72) + 36
      acts.forEach((el) => {
        if (!onScreen.has(el)) return
        // measured on the parent, so the bow's own lift does not feed back into it
        const bottom = el.parentElement.getBoundingClientRect().top + el.offsetTop + el.offsetHeight
        const v = Math.min(1, Math.max(0, (line - bottom) / 60))
        el.style.setProperty('--bow', v.toFixed(3))
      })
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(bow)
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      io.disconnect()
      mo.disconnect()
      window.removeEventListener(MEMORY, finish)
      window.removeEventListener(REWIND, rewind)
      sec.classList.remove('has-acts')
      acts.forEach((el) => {
        delete el.dataset.finished
        el.classList.remove('is-on')
        el.style.removeProperty('--base')
        el.style.removeProperty('--bow')
      })
    }
    // `ready` is read once per mount on purpose: it only inspects the section's classes
  }, [ref, reduce]) // eslint-disable-line react-hooks/exhaustive-deps
}
