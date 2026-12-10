import { useEffect, useId, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useFoilSync, useOrbitSync } from './foilSync.js'
import { sendRipple } from './markPresence.js'
import { onStableResize, svhPx } from './viewport.js'

/**
 * The one flight on the site: Opening -> The Name.
 *
 * It is the only stretch where the logo has clear air the whole way (the hero copy bows out
 * as it lifts). Everywhere else the logo exits and re-enters inside its own dock: see
 * markPresence.js.
 *
 * The copy of the mark lives in the document (not pinned to the glass) and its path is a set of
 * keyframes tied to a ScrollTimeline, so the browser moves it on the compositor, in the same
 * frame as the page. Browsers without ScrollTimeline scrub the very same keyframes by hand.
 */
const START = 8
const RATIO = 1007 / 1020
const SAMPLES = 48

const clamp01 = (v) => Math.max(0, Math.min(1, v))
const smooth = (v) => {
  const u = clamp01(v)
  return u * u * (3 - 2 * u)
}
// Soft take-off, steady cruise, softer landing: speed never jumps at either end.
// The take-off is the shorter one, so the mark leaves before the page can carry it under the nav.
const LIFT = 0.07
const LAND = 0.17
const CRUISE = 1 / (1 - (LIFT + LAND) / 2)
const glide = (t) => {
  if (t < LIFT) return (CRUISE * t * t) / (2 * LIFT)
  if (t > 1 - LAND) return 1 - (CRUISE * (1 - t) * (1 - t)) / (2 * LAND)
  return CRUISE * (t - LIFT / 2)
}

export default function HeroToNamingBridge() {
  const reduce = useReducedMotion()
  const orbitId = useId()
  const bridgeRef = useRef(null)
  const descRef = useRef(null)
  const dialRef = useRef(null)
  const auraRef = useRef(null)
  const wnameRef = useRef(null)
  const hiRef = useRef(null)
  const teRef = useRef(null)
  const foilSync = useFoilSync()
  useOrbitSync(dialRef, !reduce)

  useEffect(() => {
    const bridge = bridgeRef.current
    const heroDock = document.getElementById('hero-stage-mark')
    const heroArt = document.getElementById('hero-stage-art')
    const heroRing = document.getElementById('hero-orbit-fade')
    const copy = document.querySelector('.hero-copy-block')?.parentElement
    const naming = document.getElementById('naming')
    const dock = document.getElementById('naming-stage-dock')
    const namingArt = document.getElementById('naming-docked-mark')
    if (!bridge || !heroDock || !heroArt || !naming || !dock || !namingArt) return undefined

    if (reduce) {
      naming.classList.add('is-landed')
      return undefined
    }

    const native = typeof window.ScrollTimeline === 'function'
    const timeline = native
      ? new window.ScrollTimeline({ source: document.documentElement, axis: 'block' })
      : null
    let anims = []
    let end = Infinity
    let key = ''
    let dead = false

    const build = () => {
      if (dead) return
      const sy = window.scrollY
      const vh = svhPx()
      const a = heroDock.getBoundingClientRect()
      const b = dock.getBoundingClientRect()
      if (!a.width || !b.width) return
      const beat = heroDock.dataset.beat || 'en'
      const A = { x: a.left + a.width / 2, y: a.top + sy + a.height / 2, w: a.width }
      const B = { x: b.left + b.width / 2, y: b.top + sy + b.height / 2, w: b.width }
      const secTop = naming.getBoundingClientRect().top + sy
      const nextKey = [A.x, A.y, A.w, B.x, B.y, B.w, secTop, vh, beat].map((v) => (typeof v === 'number' ? v.toFixed(1) : v)).join()
      if (nextKey === key) return
      key = nextKey

      anims.forEach((an) => an.cancel())
      anims = []

      end = Math.max(START + 240, Math.min(secTop - 6, B.y - vh * 0.4))
      const total = end + 1
      const base = Math.round(Math.max(A.w, B.w) * 1.06)
      bridge.style.width = `${base}px`
      bridge.style.height = `${(base * RATIO).toFixed(2)}px`

      const at = (px) => clamp01(px / total)
      const flight = (t) => at(START + (end - START) * t)

      const play = (el, frames) => {
        if (!el) return
        const opts = native
          ? { fill: 'both', easing: 'linear', timeline, rangeStart: '0px', rangeEnd: `${total}px` }
          : { fill: 'both', easing: 'linear', duration: 1000 }
        const an = el.animate(frames, opts)
        if (!native) an.pause()
        anims.push(an)
      }
      const fade = (el, stops) =>
        play(el, [
          { offset: 0, opacity: stops[0][1] },
          ...stops.map(([offset, opacity]) => ({ offset, opacity })),
          { offset: 1, opacity: stops[stops.length - 1][1] },
        ])

      // The path: document space, with a slight swell towards the viewer mid-flight.
      const path = []
      for (let i = 0; i <= SAMPLES; i += 1) {
        const t = i / SAMPLES
        const e = glide(t)
        const w = (A.w + (B.w - A.w) * smooth(t)) * (1 + 0.05 * Math.sin(Math.PI * t) ** 2)
        const x = A.x + (B.x - A.x) * e - w / 2
        const y = A.y + (B.y - A.y) * e - (w * RATIO) / 2
        path.push({
          offset: flight(t),
          transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${(w / base).toFixed(5)})`,
        })
      }
      play(bridge, [{ offset: 0, transform: path[0].transform }, ...path, { offset: 1, transform: path[path.length - 1].transform }])

      // Hand-overs overlap by half a pixel while both marks sit in exactly the same place.
      fade(bridge, [[at(START - 1), 0], [at(START - 0.5), 1], [at(end + 0.5), 1], [1, 0]])
      fade(heroArt, [[at(START - 0.5), 1], [at(START), 0]])
      fade(namingArt, [[at(end), 0], [at(end + 0.5), 1]])

      // The hero's words bow out before the mark reaches them.
      fade(heroRing, [[at(START), 1], [at(Math.min(52, end * 0.08)), 0]])
      fade(document.querySelector('.hero-copy-block'), [[at(START), 1], [at(Math.min(84, end * 0.12)), 0]])
      fade(document.querySelector('.hero-credits'), [[at(Math.min(90, end * 0.12)), 1], [at(Math.min(240, end * 0.3)), 0]])

      const script = beat === 'en' ? 0 : 1
      fade(wnameRef.current, [[flight(0.1), 1 - script], [flight(0.5), 1]])
      fade(hiRef.current, [[flight(0.1), beat === 'hi' ? 1 : 0], [flight(0.5), 0]])
      fade(teRef.current, [[flight(0.1), beat === 'te' ? 1 : 0], [flight(0.5), 0]])
      fade(descRef.current, [[flight(0.1), 1], [flight(0.55), 0]])
      fade(dialRef.current, [[flight(0.35), 0], [flight(0.9), 1]])
      fade(auraRef.current, [[flight(0.2), 0], [flight(1), 1]])
      onScroll()
    }

    let landed = null
    let raf = 0
    const apply = () => {
      raf = 0
      const sy = window.scrollY
      if (!native) {
        const ms = clamp01(sy / (end + 1)) * 1000
        anims.forEach((an) => {
          an.currentTime = ms
        })
      }
      const now = sy >= end - 2
      if (now !== landed) {
        const first = landed === null
        landed = now
        naming.classList.toggle('is-landed', now)
        if (now && !first) sendRipple(dock, 1)
      }
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply)
    }

    // Once the flight has started it finishes: if scrolling stops part-way along it, the page
    // eases the rest of the way, in the direction you were heading. Never while a finger is down.
    let lastY = window.scrollY
    let heading = 1
    let touching = false
    let settleTimer = 0
    // A slow, silky glide (the browser's own smooth scroll is brisk). Any touch, wheel or key stops it.
    let glideRaf = 0
    let gliding = false
    const stopGlide = () => {
      if (!gliding) return
      cancelAnimationFrame(glideRaf)
      gliding = false
    }
    const glideScroll = (to) => {
      stopGlide()
      const from = window.scrollY
      const dist = to - from
      if (Math.abs(dist) < 2) return
      const ms = Math.min(2600, Math.max(1300, Math.abs(dist) * 3.6))
      const t0 = performance.now()
      gliding = true
      const step = (now) => {
        const u = Math.min(1, (now - t0) / ms)
        const k = u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2
        window.scrollTo({ top: from + dist * k, behavior: 'instant' })
        if (u < 1) glideRaf = requestAnimationFrame(step)
        else gliding = false
      }
      glideRaf = requestAnimationFrame(step)
    }
    const settle = () => {
      if (touching || gliding) return
      const sy = window.scrollY
      if (sy <= START + 4 || sy >= end - 4) return
      glideScroll(heading >= 0 ? end : 0)
    }
    const queueSettle = () => {
      clearTimeout(settleTimer)
      settleTimer = setTimeout(settle, 240)
    }
    const onScrollSettle = () => {
      if (gliding) {
        lastY = window.scrollY
        return
      }
      const sy = window.scrollY
      if (Math.abs(sy - lastY) > 0.5) heading = Math.sign(sy - lastY)
      lastY = sy
      queueSettle()
    }
    const onTouchStart = () => {
      stopGlide()
      touching = true
      clearTimeout(settleTimer)
    }
    const onTouchEnd = () => {
      touching = false
      queueSettle()
    }

    let timer = 0
    const rebuild = () => {
      clearTimeout(timer)
      timer = setTimeout(build, 120)
    }

    build()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('scroll', onScrollSettle, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('touchcancel', onTouchEnd, { passive: true })
    window.addEventListener('wheel', stopGlide, { passive: true })
    window.addEventListener('keydown', stopGlide)
    const offResize = onStableResize(rebuild)
    window.addEventListener('load', rebuild)
    const ro = new ResizeObserver(rebuild)
    ro.observe(heroDock)
    ro.observe(dock)
    const opening = document.getElementById('opening')
    if (opening) ro.observe(opening)
    const mo = new MutationObserver(build)
    mo.observe(heroDock, { attributes: true, attributeFilter: ['data-beat'] })
    // Replaying the opening remounts the hero copy: tie the new nodes to the scroll as well.
    const mo2 = new MutationObserver(() => {
      key = ''
      rebuild()
    })
    if (copy) mo2.observe(copy, { childList: true })
    if (document.fonts?.ready) document.fonts.ready.then(rebuild)

    return () => {
      dead = true
      clearTimeout(timer)
      cancelAnimationFrame(raf)
      anims.forEach((an) => an.cancel())
      ro.disconnect()
      mo.disconnect()
      mo2.disconnect()
      clearTimeout(settleTimer)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('scroll', onScrollSettle)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('touchcancel', onTouchEnd)
      offResize()
      window.removeEventListener('load', rebuild)
    }
  }, [reduce])
  return (
    <div ref={bridgeRef} className="hero-naming-bridge" style={foilSync} aria-hidden="true">
      <div ref={auraRef} className="travelling-aura" style={{ opacity: 0 }} />

      <div ref={dialRef} className="pa-layer" style={{ opacity: 0, pointerEvents: 'none' }}>
        <svg viewBox="0 0 240 240" className="travelling-dial docked-dial-cw">
          <defs>
            <path
              id={orbitId}
              d="M 224.42 109.02 A 105 105 0 1 1 181.72 35.05"
            />
          </defs>
          <path
            d="M 236.36 107.77 A 117 117 0 1 1 188.77 25.35"
            fill="none"
            stroke="rgba(227, 196, 106, 0.28)"
            strokeWidth="0.7"
            strokeDasharray="1.5 6"
            strokeLinecap="round"
          />
          <text fill="rgba(227, 196, 106, 0.56)" fontSize="8.6" letterSpacing="2.4">
            <textPath href={`#${orbitId}`} startOffset="50%" textAnchor="middle">
              Svanya · Modern Indian Kitchen · The Kitchen Keeps Its Promise · Est. 2026
            </textPath>
          </text>
          <circle cx="120" cy="3" r="2.5" fill="#E5C773" />
        </svg>

        <svg viewBox="0 0 200 200" className="travelling-dial-inner docked-dial-ccw">
          <path
            d="M 100 24 A 76 76 0 0 1 176 100"
            fill="none"
            stroke="rgba(212, 175, 55, 0.42)"
            strokeWidth="0.8"
          />
          <path
            d="M 100 176 A 76 76 0 0 1 24 100"
            fill="none"
            stroke="rgba(212, 175, 55, 0.24)"
            strokeWidth="0.8"
          />
        </svg>
      </div>

      <div className="travelling-mark-art">
        <div className="pa-layer">
          <div className="mask-el m-mark lus-surface foil-sync" style={foilSync} />
        </div>
        <div ref={wnameRef} className="pa-inner-fit">
          <div className="mask-el m-wname lus-surface foil-sync" style={foilSync} />
        </div>
        <div ref={hiRef} className="pa-layer" style={{ opacity: 0 }}>
          <p className="hero-script-word lus-text foil-sync hi" lang="hi" style={foilSync}>स्वान्या</p>
        </div>
        <div ref={teRef} className="pa-layer" style={{ opacity: 0 }}>
          <p className="hero-script-word lus-text foil-sync te" lang="te" style={foilSync}>స్వాన్య</p>
        </div>
        <div ref={descRef} className="pa-inner-fit">
          <div className="mask-el m-desc lus-surface foil-sync" style={foilSync} />
        </div>
      </div>
    </div>
  )
}
