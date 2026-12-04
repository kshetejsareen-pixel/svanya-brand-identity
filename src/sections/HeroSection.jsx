import { useRef, useState } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import PaintArc, { STROKE_DURATION } from '../components/PaintArc.jsx'
import { LUX_EASE } from '../components/MotionPrimitives.jsx'

const SCRIPT_BEATS = [
  { word: null, gloss: 'The Name · English' },
  { word: 'स्वान्या', lang: 'hi', gloss: 'The Name · Hindi' },
  { word: 'స్వాన్య', lang: 'te', gloss: 'The Name · Telugu, Vizianagaram' },
]

export default function HeroSection({ onEnter }) {
  const sectionRef = useRef(null)
  const reduce = useReducedMotion()
  const [replayKey, setReplayKey] = useState(0)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })

  const ringScale = useTransform(scrollYProgress, [0, 1], [1, 0.72])
  const ringY = useTransform(scrollYProgress, [0, 1], [0, -90])
  const latticeRotate = useTransform(scrollYProgress, [0, 1], [0, 28])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.78], [1, 0.15])

  const D = 0.2
  const END = D + STROKE_DURATION
  const SLOT = 0.85
  const B0 = END - 0.1
  const FINAL = B0 + SCRIPT_BEATS.length * SLOT

  return (
    <section id="opening" ref={sectionRef} className="hero-section">
      {/* Breathing animated Fretwork lattice */}
      <motion.div
        className="hero-lattice-bg"
        style={{ rotate: reduce ? 0 : latticeRotate }}
        aria-hidden="true"
      >
        <svg width="100%" height="100%">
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
          {/* Astrolabe Degree Halo rotating softly behind the Hero Brushstroke */}
          {!reduce && (
            <motion.svg
              viewBox="0 0 400 400"
              style={{
                position: 'absolute',
                inset: '-16%',
                width: '132%',
                height: '132%',
                pointerEvents: 'none',
                opacity: 0.45,
              }}
              animate={{ rotate: 360 }}
              transition={{ duration: 85, repeat: Infinity, ease: 'linear' }}
              aria-hidden="true"
            >
              <defs>
                <path id="hero-astro-txt" d="M 200,200 m -176,0 a 176,176 0 1,1 352,0 a 176,176 0 1,1 -352,0" />
              </defs>
              <circle cx="200" cy="200" r="192" fill="none" stroke="rgba(201,162,39,0.22)" strokeWidth="0.8" strokeDasharray="1.5 7" />
              <circle cx="200" cy="200" r="164" fill="none" stroke="rgba(227,196,106,0.14)" strokeWidth="0.7" />
              <text fill="rgba(227,196,106,0.55)" fontSize="8" letterSpacing="4.5">
                <textPath href="#hero-astro-txt">
                  SVANYA · MODERN INDIAN KITCHEN · HOTEL SVN LAKE PALACE · EST. 2007 · VIZIANAGARAM ·
                </textPath>
              </text>
            </motion.svg>
          )}
          <PaintArc delay={D} replayKey={replayKey} />

          {/* Script echo beats */}
          {!reduce &&
            SCRIPT_BEATS.map((beat, i) => (
              <div key={`${replayKey}-${i}`} aria-hidden="true">
                {beat.word ? (
                  <motion.p
                    className="hero-script-word lus-text"
                    style={{ fontFamily: 'var(--serif)' }}
                    initial={{ opacity: 0, filter: 'blur(8px)', scale: 0.96 }}
                    animate={{
                      opacity: [0, 1, 1, 0],
                      filter: ['blur(8px)', 'blur(0px)', 'blur(0px)', 'blur(6px)'],
                      scale: [0.96, 1, 1, 1.03],
                    }}
                    transition={{
                      duration: SLOT + 0.3,
                      delay: B0 + i * SLOT,
                      times: [0, 0.3, 0.72, 1],
                      ease: 'easeInOut',
                    }}
                  >
                    {beat.word}
                  </motion.p>
                ) : (
                  <motion.div
                    className="pa-layer lk-word"
                    initial={{ opacity: 0, filter: 'blur(8px)' }}
                    animate={{
                      opacity: [0, 1, 1, 0],
                      filter: ['blur(8px)', 'blur(0px)', 'blur(0px)', 'blur(6px)'],
                    }}
                    transition={{
                      duration: SLOT + 0.3,
                      delay: B0,
                      times: [0, 0.3, 0.72, 1],
                      ease: 'easeInOut',
                    }}
                  >
                    <div className="mask-el m-lockup lus-surface" />
                  </motion.div>
                )}

                <motion.p
                  className="hero-script-gloss"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: [0, 0.9, 0.9, 0], y: [6, 0, 0, -4] }}
                  transition={{
                    duration: SLOT + 0.25,
                    delay: B0 + i * SLOT + 0.08,
                    times: [0, 0.28, 0.72, 1],
                  }}
                >
                  {beat.gloss}
                </motion.p>
              </div>
            ))}

          {/* Final resolved English lockup inside the painted arc */}
          <motion.div
            key={`word-${replayKey}`}
            className="pa-layer lk-word"
            aria-hidden="true"
            initial={reduce ? false : { opacity: 0, filter: 'blur(8px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            transition={{ duration: 1.3, ease: LUX_EASE, delay: reduce ? 0 : FINAL }}
          >
            <div className="mask-el m-lockup lus-surface" />
          </motion.div>

          <motion.div
            key={`desc-${replayKey}`}
            className="pa-layer lk-desc"
            aria-hidden="true"
            initial={reduce ? false : { opacity: 0, filter: 'blur(8px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            transition={{ duration: 1.3, ease: LUX_EASE, delay: reduce ? 0 : FINAL + 0.45 }}
          >
            <div className="mask-el m-lockup lus-surface" />
          </motion.div>
        </motion.div>

        <motion.div
          key={`copy-${replayKey}`}
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: LUX_EASE, delay: reduce ? 0 : END + 0.35 }}
        >
          <span className="eyebrow" style={{ marginTop: 14 }}>
            Brand Identity System · Hotel SVN Lake Palace
          </span>
          <h1 className="display-h1" style={{ fontSize: 'clamp(34px, 4.4vw, 58px)', marginTop: 14 }}>
            Svanya — Modern Indian Kitchen
          </h1>
          <p className="hero-subtitle">
            Everything a guest touches between the door and the bill, and the motion, material and craft behind it.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="cta-gold"
              data-cursor="ENTER"
              onClick={onEnter}
            >
              <span>Explore the Identity</span>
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
      </motion.div>

      <div className="scroll-cue" aria-hidden="true">
        <span>Scroll</span>
        <div className="scroll-cue-line" />
      </div>
    </section>
  )
}
