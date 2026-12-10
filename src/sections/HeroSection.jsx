import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import PaintArc, { STROKE_DURATION } from '../components/PaintArc.jsx'
import { useFoilSync, useOrbitSync } from '../components/foilSync.js'
import { onStableResize } from '../components/viewport.js'

const HERO_EASE = [0.32, 0.72, 0, 1]

const SCRIPT_CYCLE = [
  { id: 'en', word: null, cls: '' },
  { id: 'hi', word: 'स्वान्या', lang: 'hi', cls: 'hi' },
  { id: 'te', word: 'స్వాన్య', lang: 'te', cls: 'te' },
]

// Scene 01 — The Opening. Theatrical sequence on pure black:
//   0.00s  pure #000000 black canvas (shaders, lattice, nav held off-stage)
//   0.45s  the gold open-arc brush builds alone on the black stage
//   2.65s  the background awakens (FoilShader, AmbientCanvas, jali lattice + glow)
//   2.80s  wordmark & orbit ring emerge cleanly around the painted arc
//   3.15s  header, Astrolabe index, eyebrow, title, subtitle & CTAs enter
//   4.20s  side captions & signature credits settle last
const D = 0.45
const END = D + STROKE_DURATION
const BG_AWAKEN = 2650
const NAV_ARRIVAL = 3150
const SETTLED = 6200

const at = (s) => ({ '--d': `${s}s` })

function FoilMask({ cls }) {
  const sync = useFoilSync()
  return <div className={`mask-el ${cls} lus-surface foil-sync`} style={sync} />
}

function FoilWord({ beat }) {
  const sync = useFoilSync()
  return (
    <p className={`hero-script-word lus-text foil-sync ${beat.cls}`} lang={beat.lang} style={sync}>
      {beat.word}
    </p>
  )
}

function useGlowHoles(glowRef, replayKey) {
  const [mask, setMask] = useState('')

  useEffect(() => {
    const glow = glowRef.current
    if (!glow) return
    const section = glow.closest('section')

    const ellipse = (r, g, kind) => {
      const cx = r.left - g.left + r.width / 2
      const cy = r.top - g.top + r.height / 2
      if (kind === 'mark') {
        // The orbit ring sits at about 0.57 of the mark's width; fade fully just past it.
        const rad = (Math.max(r.width, r.height) / 2) * 1.5
        return `radial-gradient(${rad.toFixed(0)}px ${rad.toFixed(0)}px at ${cx.toFixed(0)}px ${cy.toFixed(0)}px, transparent 78%, #000 100%)`
      }
      const rx = (r.width / 2) * 1.42 + 28
      const ry = (r.height / 2) * 1.42 + 28
      return `radial-gradient(${rx.toFixed(0)}px ${ry.toFixed(0)}px at ${cx.toFixed(0)}px ${cy.toFixed(0)}px, transparent 62%, #000 100%)`
    }

    const update = () => {
      const g = glow.getBoundingClientRect()
      if (!g.width) return
      const holes = []
      section.querySelectorAll('[data-glow-hole]').forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.width) holes.push(ellipse(r, g, el.dataset.glowHole))
      })
      // The header is fixed: place its holes where it sits over the hero at the top of the page.
      const lift = window.scrollY
      document.querySelectorAll('.top-nav .nav-wordmark, .top-nav .nav-center, .top-nav .nav-right').forEach((el) => {
        const r = el.getBoundingClientRect()
        if (!r.width) return
        holes.push(
          ellipse(
            { left: r.left, top: r.top - lift, width: r.width, height: r.height },
            g,
            'text'
          )
        )
      })
      setMask(holes.join(', '))
    }

    update()
    const t1 = setTimeout(update, 1200)
    const t2 = setTimeout(update, SETTLED)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(update)
    const offResize = onStableResize(update)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      offResize()
    }
  }, [glowRef, replayKey])

  return mask
}

export default function HeroSection({ onEnter }) {
  const reduce = useReducedMotion()
  const [replayKey, setReplayKey] = useState(0)
  const [beatIndex, setBeatIndex] = useState(0)
  const [wordStageReady, setWordStageReady] = useState(false)
  const glowRef = useRef(null)
  const orbitSvgRef = useRef(null)
  const holes = useGlowHoles(glowRef, replayKey)
  useOrbitSync(orbitSvgRef, !reduce, replayKey)

  // Load the Hindi and Telugu faces up front, so the first script change never stalls a frame.
  useEffect(() => {
    if (!document.fonts || !document.fonts.load) return
    document.fonts.load("400 48px 'Tiro Devanagari Hindi'", 'स्वान्या').catch(() => {})
    document.fonts.load("400 48px 'Tiro Telugu'", 'స్వాన్య').catch(() => {})
  }, [])

  // Hold background shaders, lattice, header, and index off-stage on initial load AND replay
  // so every opening begins on a pure black canvas while the gold ring builds alone first.
  useLayoutEffect(() => {
    if (reduce || window.scrollY > 40) return undefined
    const root = document.documentElement
    root.classList.add('hero-black-hold', 'hero-intro-hold')
    let bgDone = false
    let navDone = false

    const releaseBg = () => {
      if (bgDone) return
      bgDone = true
      root.classList.remove('hero-black-hold')
      clearTimeout(bgTimer)
    }

    const releaseNav = () => {
      if (navDone) return
      navDone = true
      root.classList.remove('hero-intro-hold')
      clearTimeout(navTimer)
    }

    const releaseAll = () => {
      releaseBg()
      releaseNav()
      window.removeEventListener('scroll', onScroll)
    }

    const onScroll = () => {
      if (window.scrollY > 40) releaseAll()
    }

    const bgTimer = setTimeout(releaseBg, BG_AWAKEN)
    const navTimer = setTimeout(() => {
      releaseNav()
      window.removeEventListener('scroll', onScroll)
    }, NAV_ARRIVAL)

    window.addEventListener('scroll', onScroll, { passive: true })
    return releaseAll
  }, [reduce, replayKey])

  useEffect(() => {
    setBeatIndex(0)
    if (reduce) {
      setWordStageReady(true)
      return
    }
    setWordStageReady(false)
    let intervalId = null
    const revealTimer = setTimeout(() => {
      setWordStageReady(true)
      intervalId = setInterval(() => {
        // Hold the current script while the mark is away or hidden, so it comes home cleanly.
        if (window.scrollY > 8 || document.hidden) return
        setBeatIndex((idx) => (idx + 1) % SCRIPT_CYCLE.length)
      }, 5200)
    }, Math.round((END - 0.05) * 1000))

    return () => {
      clearTimeout(revealTimer)
      if (intervalId) clearInterval(intervalId)
    }
  }, [replayKey, reduce])

  const activeBeat = SCRIPT_CYCLE[beatIndex]
  const maskStyle = holes
    ? {
        WebkitMaskImage: holes,
        maskImage: holes,
        WebkitMaskComposite: 'source-in',
        maskComposite: 'intersect',
      }
    : undefined

  return (
    <section id="opening" className="hero-section stage-act">
      {/* Upright jali lattice awakens cleanly after the gold arc builds on black */}
      <div
        key={`lat-${replayKey}`}
        className="hero-lattice-bg h-lattice-fade"
        style={at(2.7)}
        aria-hidden="true"
      >
        <svg width="100%" height="115%">
          <defs>
            <pattern id="hero-p01" width="120" height="120" patternUnits="userSpaceOnUse">
              <g fill="none" stroke="#D4AF37" strokeWidth="1.4">
                <rect x="16.7" y="16.7" width="86.6" height="86.6" />
                <path d="M60 16.7A43.3 43.3 0 0 1 16.7 60 M103.3 60A43.3 43.3 0 0 1 60 16.7 M60 103.3A43.3 43.3 0 0 1 103.3 60 M16.7 60A43.3 43.3 0 0 1 60 103.3" />
                <path d="M60 0V16.7 M60 103.3V120 M0 60H16.7 M103.3 60H120" />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-p01)" />
        </svg>
        <div className="hero-lattice-sheen" />
      </div>

      {/* The inner diamonds glow in a slow diagonal wave once the background awakens */}
      <div key={`glow-${replayKey}`} ref={glowRef} className="hero-lattice-glow h-glow-fade" style={{ ...at(2.9), ...maskStyle }} aria-hidden="true">
        <div className="hero-glow-wave">
          <svg width="100%" height="115%">
            <defs>
              <pattern id="hero-p01-glow" width="120" height="120" patternUnits="userSpaceOnUse">
                <path
                  d="M60 16.7A43.3 43.3 0 0 1 16.7 60A43.3 43.3 0 0 1 60 103.3A43.3 43.3 0 0 1 103.3 60A43.3 43.3 0 0 1 60 16.7Z"
                  fill="rgba(227,196,106,0.06)"
                  stroke="#E9CD7A"
                  strokeWidth="1.2"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hero-p01-glow)" />
          </svg>
        </div>
      </div>


      <p key={`capl-${replayKey}`} className="hero-side-caption is-left h-fade" style={at(4.2)} data-glow-hole="text" aria-hidden="true">
        Svanya · Est. 2026
      </p>
      <p key={`capr-${replayKey}`} className="hero-side-caption is-right h-fade" style={at(4.2)} data-glow-hole="text" aria-hidden="true">
        Vol. 01 · November 2026
      </p>

      <div className="hero-stage">
        <div className="hero-emblem-wrap">
          {!reduce && <div key={`halo-${replayKey}`} className="hero-arc-halo" style={at(0.55)} aria-hidden="true" />}
          <div
            id="hero-stage-mark"
            className="hero-arc-box"
            data-mark-dock="hero"
            data-dock-mode="handoff"
            data-glow-hole="mark"
            data-beat={activeBeat.id}
          >
            {/* Orbit ring: credits and place, circling close to the mark */}
            {/* The ring stays home and dims with scroll while the mark travels */}
            <div id="hero-orbit-fade" className="pa-layer" style={{ pointerEvents: 'none' }}>
            {!reduce && (
              <div key={`ring-${replayKey}`} className="hero-orbit-ring h-ring" style={at(2.95)}>
                <svg
                  ref={orbitSvgRef}
                  viewBox="0 0 400 400"
                  className="hero-orbit-ring-svg docked-dial-cw"
                  aria-hidden="true"
                >
                  <defs>
                    <path id="hero-astro-txt" d="M 382.00 180.87 A 183 183 0 1 1 307.56 51.95" />
                  </defs>
                  <path
                    d="M 394.93 179.51 A 196 196 0 1 1 315.21 41.43"
                    fill="none"
                    stroke="rgba(212, 175, 55, 0.3)"
                    strokeWidth="0.7"
                    strokeDasharray="1.5 7"
                    strokeLinecap="round"
                  />
                  <text fill="rgba(227, 196, 106, 0.72)" fontSize="9.8" letterSpacing="2.5">
                    <textPath href="#hero-astro-txt" startOffset="50%" textAnchor="middle">
                      Svanya · Vizianagaram · Est. 2026 · K&amp;A Studios Presents · Creative Direction &amp; Design by Kshetej Sareen
                    </textPath>
                  </text>
                </svg>
              </div>
            )}
            </div>

            {/* The mark art: hidden while its travelling copy is in flight */}
            <div id="hero-stage-art" className="pa-layer">
            {/* The brush paints the open mark */}
            <PaintArc delay={D} replayKey={replayKey} />

            {/* Wordmark, then a slow cross-dissolve across English, Hindi and Telugu */}
            {wordStageReady && (
              <AnimatePresence mode="sync">
                <motion.div
                  key={activeBeat.id}
                  className="pa-layer"
                  style={{ pointerEvents: 'none' }}
                  initial={reduce ? false : { opacity: 0, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, filter: 'blur(6px)' }}
                  transition={{ duration: 1.15, ease: HERO_EASE }}
                  aria-hidden="true"
                >
                  {activeBeat.word ? (
                    <FoilWord beat={activeBeat} />
                  ) : (
                    <div className="pa-inner-fit">
                      <FoilMask cls="m-wname" />
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            )}

            {/* Modern Indian Kitchen settles below the wordmark */}
            <motion.div
              key={`desc-${replayKey}`}
              className="pa-inner-fit"
              aria-hidden="true"
              initial={reduce ? false : { opacity: 0, filter: 'blur(7px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              transition={{ duration: 1.4, ease: HERO_EASE, delay: reduce ? 0 : END + 0.35 }}
            >
              <FoilMask cls="m-desc" />
            </motion.div>
            </div>
          </div>
        </div>

        <div key={`copy-${replayKey}`} className="hero-copy-block" data-glow-hole="text">
          <span className="eyebrow hero-eyebrow h-rise" style={at(3.25)}>
            Hotel SVN Lake Palace · Vizianagaram
          </span>
          <h1 className="display-h1 hero-title h-rise" style={at(3.45)}>
            Brand Identity <em>System</em>
          </h1>
          <p className="hero-subtitle h-rise" style={at(3.65)}>
            The name, the room, the open mark, and the table ahead.
          </p>

          <div className="hero-actions h-rise" style={at(3.9)}>
            <button type="button" className="cta-gold" data-cursor="Enter" onClick={onEnter}>
              <span>Begin the Journey</span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" />
              </svg>
            </button>

            <button
              type="button"
              className="pill-btn hero-replay"
              data-cursor="Replay"
              aria-label="Replay the opening scene"
              onClick={() => {
                if (window.scrollY > 8) window.scrollTo({ top: 0, behavior: 'smooth' })
                setReplayKey((k) => k + 1)
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <path d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9L2.5 5.7M2.5 2.5v3.2h3.2" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Signature credits: present, quiet, the last to arrive */}
      <div key={`cred-${replayKey}`} className="hero-credits" data-glow-hole="text">
        <div className="hero-credit h-fade" style={at(4.95)}>
          <p className="hero-credit-label">Presented by</p>
          <p className="hero-credit-value">K<span className="hero-amp">&amp;</span>A Studios</p>
        </div>
        <span className="hero-credit-rule h-vline" style={at(4.45)} aria-hidden="true" />
        <div className="hero-credit is-lead h-fade" style={at(4.65)}>
          <p className="hero-credit-label">Creative direction &amp; design</p>
          <p className="hero-credit-value">Kshetej Sareen</p>
        </div>
        <span className="hero-credit-rule h-vline" style={at(4.45)} aria-hidden="true" />
        <div className="hero-credit h-fade" style={at(4.95)}>
          <p className="hero-credit-label">Visit the studio</p>
          <a className="hero-credit-value is-link" href="https://kshetejsareen.com" target="_blank" rel="noopener noreferrer">
            kshetejsareen.com
          </a>
        </div>
      </div>
    </section>
  )
}
