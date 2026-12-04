import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import PaintArc, { STROKE_DURATION } from '../components/PaintArc.jsx'

const HERO_EASE = [0.32, 0.72, 0, 1]

const SCRIPT_CYCLE = [
  { id: 'en', word: null, cls: '' },
  { id: 'hi', word: 'स्वान्या', lang: 'hi', cls: 'hi' },
  { id: 'te', word: 'స్వాన్య', lang: 'te', cls: 'te' },
]

export default function HeroSection({ onEnter }) {
  const sectionRef = useRef(null)
  const reduce = useReducedMotion()
  const [replayKey, setReplayKey] = useState(0)
  const [beatIndex, setBeatIndex] = useState(0)
  const [wordStageReady, setWordStageReady] = useState(false)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })

  const ringScale = useTransform(scrollYProgress, [0, 1], [1, 0.84])
  const ringY = useTransform(scrollYProgress, [0, 1], [0, -60])
  const latticeY = useTransform(scrollYProgress, [0, 1], [0, -44])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.82], [1, 0.14])

  const D = 0.25
  const END = D + STROKE_DURATION // 2.65s: brush stroke finishes smoothly first

  // Choreography inside Hero:
  // 1) 0.25s..2.65s: Open brushstroke paints alone
  // 2) 2.60s: Svanya wordmark dissolves in calmly
  // 3) 3.25s: Modern Indian Kitchen settles neatly below it in true 900x887 bounds
  // 4) After holding English, slow serene crossfade loop across English / Hindi / Telugu (no language labels)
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
        setBeatIndex((idx) => (idx + 1) % SCRIPT_CYCLE.length)
      }, 5200)
    }, Math.round((END - 0.05) * 1000))

    return () => {
      clearTimeout(revealTimer)
      if (intervalId) clearInterval(intervalId)
    }
  }, [replayKey, reduce, END])

  const activeBeat = SCRIPT_CYCLE[beatIndex]

  return (
    <section id="opening" ref={sectionRef} className="hero-section stage-act">
      {/* Upright Architectural Fretwork Lattice with Ambient 3000K Parallax & Sheen (no rotation) */}
      <motion.div
        className="hero-lattice-bg"
        style={{ y: reduce ? 0 : latticeY }}
        aria-hidden="true"
      >
        <svg width="100%" height="115%">
          <defs>
            <pattern id="hero-p01" width="120" height="120" patternUnits="userSpaceOnUse">
              <g fill="none" stroke="#C9A227" strokeWidth="1.4">
                <rect x="16.7" y="16.7" width="86.6" height="86.6" />
                <path d="M60 16.7A43.3 43.3 0 0 1 16.7 60 M103.3 60A43.3 43.3 0 0 1 60 16.7 M60 103.3A43.3 43.3 0 0 1 103.3 60 M16.7 60A43.3 43.3 0 0 1 60 103.3" />
                <path d="M60 0V16.7 M60 103.3V120 M0 60H16.7 M103.3 60H120" />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-p01)" />
        </svg>
        <div className="hero-lattice-sheen" />
      </motion.div>

      <motion.div
        className="hero-stage"
        style={{ opacity: reduce ? 1 : heroOpacity }}
      >
        <motion.div
          className="hero-arc-box"
          data-mark-dock="hero"
          data-dock-mode="handoff"
          style={{ scale: reduce ? 1 : ringScale, y: reduce ? 0 : ringY }}
        >
          {/* Subtle rotating circular house watermark */}
          {!reduce && (
            <motion.svg
              viewBox="0 0 400 400"
              style={{
                position: 'absolute',
                inset: '-16%',
                width: '132%',
                height: '132%',
                pointerEvents: 'none',
                opacity: 0.36,
              }}
              animate={{ rotate: 360 }}
              transition={{ duration: 110, repeat: Infinity, ease: 'linear' }}
              aria-hidden="true"
            >
              <defs>
                <path id="hero-astro-txt" d="M 200,200 m -176,0 a 176,176 0 1,1 352,0 a 176,176 0 1,1 -352,0" />
              </defs>
              <circle cx="200" cy="200" r="192" fill="none" stroke="rgba(201,162,39,0.22)" strokeWidth="0.8" strokeDasharray="1.5 7" />
              <circle cx="200" cy="200" r="164" fill="none" stroke="rgba(227,196,106,0.14)" strokeWidth="0.7" />
              <text fill="rgba(227,196,106,0.52)" fontSize="8" letterSpacing="4.5">
                <textPath href="#hero-astro-txt">
                  SVANYA · MODERN INDIAN KITCHEN · HOTEL SVN LAKE PALACE · EST. 2007 · VIZIANAGARAM ·
                </textPath>
              </text>
            </motion.svg>
          )}

          {/* Act I.1 — Smooth 2.4s PaintArc brushstroke */}
          <PaintArc delay={D} replayKey={replayKey} />

          {/* Act I.2 — Balanced multilingual wordmark crossfade (zero language labels, true 900x887 nested proportions) */}
          {wordStageReady && (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeBeat.id}
                className="pa-layer"
                style={{ pointerEvents: 'none' }}
                initial={reduce ? false : { opacity: 0, filter: 'blur(8px)' }}
                animate={{ opacity: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, filter: 'blur(8px)' }}
                transition={{ duration: 1.45, ease: HERO_EASE }}
                aria-hidden="true"
              >
                {activeBeat.word ? (
                  <p className={`hero-script-word lus-text ${activeBeat.cls}`} lang={activeBeat.lang}>
                    {activeBeat.word}
                  </p>
                ) : (
                  <div className="pa-inner-fit">
                    <div className="mask-el m-wname lus-surface" />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          )}

          {/* Act I.3 — Modern Indian Kitchen sits properly scaled inside 900x887 inner bounds after stroke completes */}
          <motion.div
            key={`desc-${replayKey}`}
            className="pa-inner-fit"
            aria-hidden="true"
            initial={reduce ? false : { opacity: 0, filter: 'blur(7px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            transition={{ duration: 1.4, ease: HERO_EASE, delay: reduce ? 0 : END + 0.65 }}
          >
            <div className="mask-el m-desc lus-surface" />
          </motion.div>
        </motion.div>

        {/* Act I.4 — Title, concise craft line & primary enter cue */}
        <motion.div
          key={`copy-${replayKey}`}
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.0, ease: HERO_EASE, delay: reduce ? 0 : END + 1.15 }}
        >
          <span className="eyebrow" style={{ marginTop: 14 }}>
            Hotel SVN Lake Palace · Vizianagaram
          </span>
          <h1 className="display-h1" style={{ fontSize: 'clamp(34px, 4.4vw, 56px)', marginTop: 12 }}>
            Svanya — <em style={{ color: 'var(--gold-pale)' }}>Brand Identity System</em>
          </h1>
          <p className="hero-subtitle">
            Material, craft and precision — from brushed brass at the entrance to every plate at the table.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="cta-gold"
              data-cursor="ENTER"
              onClick={onEnter}
            >
              <span>Begin the Journey</span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
                <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" />
              </svg>
            </button>

            <button
              type="button"
              className="pill-btn"
              data-cursor="REPLAY"
              onClick={() => setReplayKey((k) => k + 1)}
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
                <path d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9L2.5 5.7M2.5 2.5v3.2h3.2" />
              </svg>
              <span>Replay Brush Reveal</span>
            </button>
          </div>
        </motion.div>

        <div className="scroll-cue" aria-hidden="true">
          <span>Begin Reading</span>
          <div className="scroll-cue-sun">
            <i className="sun-corona" />
            <i className="sun-core" />
          </div>
          <div className="scroll-cue-line" />
        </div>
      </motion.div>
    </section>
  )
}
