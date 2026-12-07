import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import { CHAPTERS } from '../data/brandData.js'
import { LUX_EASE } from './MotionPrimitives.jsx'
import { useOrbitSync } from './foilSync.js'

export default function AstrolabeIndex({ activeChapter, onJump }) {
  const [dialOpen, setDialOpen] = useState(false)
  const stripRef = useRef(null)
  const modalOrbitRef = useRef(null)
  const { scrollYProgress } = useScroll()
  const dialRotate = useTransform(scrollYProgress, [0, 1], [0, 360])

  useEffect(() => {
    const strip = stripRef.current
    if (!strip) return
    const activeEl = strip.querySelector(`[data-chap="${activeChapter}"]`)
    if (activeEl && strip.scrollWidth > strip.clientWidth) {
      // scroll the strip only: scrollIntoView would also interrupt the page's own glide
      strip.scrollTo({ left: activeEl.offsetLeft - (strip.clientWidth - activeEl.offsetWidth) / 2, behavior: 'smooth' })
    }
  }, [activeChapter])

  useEffect(() => {
    if (!dialOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') setDialOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dialOpen])

  const reduce = useReducedMotion()
  useOrbitSync(modalOrbitRef, !reduce && dialOpen, dialOpen)

  const handleSelect = (id) => {
    setDialOpen(false)
    onJump(id)
  }

  return (
    <>
      {/* Persistent Bottom Defined Index + Live Astrolabe Compass Button */}
      <nav className="astrolabe-index-dock" aria-label="Brand identity index">
        <button
          type="button"
          className={`astrolabe-trigger ${dialOpen ? 'open' : ''}`}
          onClick={() => setDialOpen((v) => !v)}
          data-cursor="Astrolabe"
          title="Open the index"
          aria-label="Open the index"
        >
          <motion.svg
            viewBox="0 0 48 48"
            className="astrolabe-mini-svg"
            style={{ rotate: dialRotate }}
          >
            <circle cx="24" cy="24" r="21" fill="none" stroke="rgba(227,196,106,0.45)" strokeWidth="1" strokeDasharray="1.5 3.5" />
            <path d="M 35 12 A 15 15 0 1 0 38 29" fill="none" stroke="#FFF3C4" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="24" cy="3" r="2" fill="#FFF3C4" />
          </motion.svg>
        </button>

        <div className="astrolabe-rail-divider" />

        <div ref={stripRef} className="astrolabe-chapters-strip">
          {CHAPTERS.map((ch) => {
            const isOn = activeChapter === ch.id
            return (
              <button
                key={ch.id}
                type="button"
                data-chap={ch.id}
                className={`astrolabe-chap-btn ${isOn ? 'on' : ''}`}
                onClick={() => handleSelect(ch.id)}
              >
                {isOn && (
                  <motion.span
                    layoutId="astrolabe-index-pill"
                    className="astrolabe-chap-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  />
                )}
                <span>{ch.label}</span>
              </button>
            )
          })}
        </div>
      </nav>

      {/* Expandable Full-Viewport Polar Astrolabe Index Overlay */}
      <AnimatePresence>
        {dialOpen && (
          <motion.div
            className="astrolabe-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={() => setDialOpen(false)}
          >
            <motion.div
              className="astrolabe-modal-stage"
              initial={{ scale: 0.86, opacity: 0, rotate: -18 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0.9, opacity: 0, rotate: 12 }}
              transition={{ duration: 0.55, ease: LUX_EASE }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Fixed spokes: each dot points at its own label */}
              <svg viewBox="0 0 700 700" className="astrolabe-modal-svg" aria-hidden="true">
                <circle cx="350" cy="350" r="215" fill="none" stroke="rgba(212, 175, 55,0.18)" strokeWidth="1" />
                <circle cx="350" cy="350" r="145" fill="none" stroke="rgba(227,196,106,0.35)" strokeWidth="1" />
                {CHAPTERS.map((ch, i) => {
                  const rad = (((i / CHAPTERS.length) * 360 - 90) * Math.PI) / 180
                  const on = ch.id === activeChapter
                  return (
                    <g key={ch.id}>
                      <line
                        x1={350 + Math.cos(rad) * 145}
                        y1={350 + Math.sin(rad) * 145}
                        x2={350 + Math.cos(rad) * 215}
                        y2={350 + Math.sin(rad) * 215}
                        stroke={on ? '#FFF3C4' : 'rgba(212, 175, 55,0.28)'}
                        strokeWidth={on ? 1.8 : 0.9}
                      />
                      <circle cx={350 + Math.cos(rad) * 215} cy={350 + Math.sin(rad) * 215} r={on ? 6 : 3.5} fill={on ? '#FFF3C4' : '#D4AF37'} />
                    </g>
                  )
                })}
              </svg>

              {/* The orbit ring turns continuously, phase-locked across the site */}
              <svg
                ref={modalOrbitRef}
                viewBox="0 0 700 700"
                className="astrolabe-modal-svg docked-dial-cw"
                aria-hidden="true"
              >
                <defs>
                  <path id="modal-orbit-txt" d="M 588.69 324.91 A 240 240 0 1 1 491.07 155.84" />
                </defs>
                <path
                  d="M 610.56 322.61 A 262 262 0 1 1 504.00 138.04"
                  fill="none"
                  stroke="rgba(212, 175, 55, 0.26)"
                  strokeWidth="1"
                  strokeDasharray="2 8"
                  strokeLinecap="round"
                />
                <text fill="rgba(227,196,106,0.58)" fontSize="13.5" letterSpacing="4.0">
                  <textPath href="#modal-orbit-txt" startOffset="50%" textAnchor="middle">
                    Svanya Brand Identity Index · Modern Indian Kitchen · Hotel SVN Lake Palace · Vizianagaram
                  </textPath>
                </text>
              </svg>

              {/* Center Open Mark + Active Chapter */}
              <div className="astrolabe-modal-center">
                <div className="astrolabe-center-mark" style={{ aspectRatio: '1020/1007', opacity: 0.85, margin: '0 auto' }}>
                  <div className="mask-el m-mark lus-surface" />
                </div>
                <span className="eyebrow" style={{ marginTop: 10, justifyContent: 'center' }}>
                  Brand Identity Index
                </span>
                <p className="astrolabe-center-hint" style={{ fontSize: 12.5, color: 'var(--mute)', margin: '6px 0 0' }}>
                  Jump to any segment
                </p>
              </div>

              {/* Radial Interactive Segment Nodes */}
              {CHAPTERS.map((ch, i) => {
                const rad = (((i / CHAPTERS.length) * 360 - 90) * Math.PI) / 180
                const cos = Math.cos(rad)
                const sin = Math.sin(rad)
                const on = ch.id === activeChapter
                // Anchored just outside the dashed orbit (r 301 of 700) by the label's inner edge,
                // so every pill sits clear of the turning ring whatever its length.

                return (
                  <button
                    key={ch.id}
                    type="button"
                    className={`astrolabe-node-btn ${on ? 'on' : ''}`}
                    style={{
                      left: `calc(50% + ${(cos * 0.43).toFixed(4)} * var(--dial))`,
                      top: `calc(50% + ${(sin * 0.43).toFixed(4)} * var(--dial))`,
                      '--tx': `${(-50 + cos * 50).toFixed(1)}%`,
                      '--ty': `${(-50 + sin * 50).toFixed(1)}%`,
                    }}
                    onClick={() => handleSelect(ch.id)}
                  >
                    <span>{ch.label}</span>
                  </button>
                )
              })}

              <button
                type="button"
                className="pill-btn astrolabe-close-btn"
                onClick={() => setDialOpen(false)}
              >
                Close Index [Esc]
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
