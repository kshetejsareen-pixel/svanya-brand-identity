import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'framer-motion'
import { CHAPTERS } from '../data/brandData.js'
import { LUX_EASE } from './MotionPrimitives.jsx'

export default function AstrolabeIndex({ activeChapter, onJump }) {
  const [dialOpen, setDialOpen] = useState(false)
  const { scrollYProgress } = useScroll()
  const smoothP = useSpring(scrollYProgress, { stiffness: 120, damping: 24 })
  const dialRotate = useTransform(smoothP, [0, 1], [0, 360])

  useEffect(() => {
    if (!dialOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') setDialOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dialOpen])

  const activeIdx = Math.max(0, CHAPTERS.findIndex((c) => c.id === activeChapter))
  const currentDeg = Math.round((activeIdx / Math.max(1, CHAPTERS.length - 1)) * 320)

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
          data-cursor="ASTROLABE"
          title="Open Polar Astrolabe Index"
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
          <div className="astrolabe-trigger-meta">
            <span>Index</span>
            <b>{currentDeg}°</b>
          </div>
        </button>

        <div className="astrolabe-rail-divider" />

        <div className="astrolabe-chapters-strip">
          {CHAPTERS.map((ch) => {
            const isOn = activeChapter === ch.id
            return (
              <button
                key={ch.id}
                type="button"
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
                <i>{ch.roman || '00'}</i>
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
              {/* Spinning Polar Rings */}
              <motion.svg
                viewBox="0 0 700 700"
                className="astrolabe-modal-svg"
                animate={{ rotate: -currentDeg }}
                transition={{ duration: 0.9, ease: LUX_EASE }}
              >
                <defs>
                  <path id="modal-orbit-txt" d="M 350,350 m -290,0 a 290,290 0 1,1 580,0 a 290,290 0 1,1 -580,0" />
                </defs>
                <circle cx="350" cy="350" r="326" fill="none" stroke="rgba(201,162,39,0.22)" strokeWidth="1" strokeDasharray="2 8" />
                <circle cx="350" cy="350" r="245" fill="none" stroke="rgba(201,162,39,0.18)" strokeWidth="1" />
                <circle cx="350" cy="350" r="145" fill="none" stroke="rgba(227,196,106,0.35)" strokeWidth="1" />
                <text fill="rgba(227,196,106,0.52)" fontSize="10.5" letterSpacing="6">
                  <textPath href="#modal-orbit-txt">
                    SVANYA BRAND IDENTITY INDEX · MODERN INDIAN KITCHEN · HOTEL SVN LAKE PALACE · VIZIANAGARAM ·
                  </textPath>
                </text>

                {CHAPTERS.map((ch, i) => {
                  const deg = (i / CHAPTERS.length) * 360 - 90
                  const rad = (deg * Math.PI) / 180
                  const x1 = 350 + Math.cos(rad) * 145
                  const y1 = 350 + Math.sin(rad) * 145
                  const x2 = 350 + Math.cos(rad) * 245
                  const y2 = 350 + Math.sin(rad) * 245
                  const on = ch.id === activeChapter
                  return (
                    <g key={ch.id}>
                      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={on ? '#FFF3C4' : 'rgba(201,162,39,0.28)'} strokeWidth={on ? 1.8 : 0.9} />
                      <circle cx={x2} cy={y2} r={on ? 6 : 3.5} fill={on ? '#FFF3C4' : '#C9A227'} />
                    </g>
                  )
                })}
              </motion.svg>

              {/* Center Open Mark + Active Chapter */}
              <div className="astrolabe-modal-center">
                <div style={{ width: 130, aspectRatio: '1020/1007', opacity: 0.85, margin: '0 auto' }}>
                  <div className="mask-el m-mark lus-surface" />
                </div>
                <span className="eyebrow" style={{ marginTop: 10, justifyContent: 'center' }}>
                  Polar Chapter Index
                </span>
                <p style={{ fontSize: 12.5, color: 'var(--mute)', margin: '6px 0 0' }}>
                  Select any chapter around the dial
                </p>
              </div>

              {/* Radial Interactive Chapter Nodes */}
              {CHAPTERS.map((ch, i) => {
                const deg = (i / CHAPTERS.length) * 360 - 90
                const rad = (deg * Math.PI) / 180
                const radiusPct = 44.5
                const left = 50 + Math.cos(rad) * radiusPct
                const top = 50 + Math.sin(rad) * radiusPct
                const on = ch.id === activeChapter

                return (
                  <button
                    key={ch.id}
                    type="button"
                    className={`astrolabe-node-btn ${on ? 'on' : ''}`}
                    style={{ left: `${left}%`, top: `${top}%` }}
                    onClick={() => handleSelect(ch.id)}
                  >
                    <i>{ch.roman || '00'}</i>
                    <span>{ch.full}</span>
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
