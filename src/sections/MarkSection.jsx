import { useEffect, useRef, useState } from 'react'
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion'
import { useBeatProgress } from '../components/useBeatProgress.js'
import { useActStops } from '../components/useActStops.js'
import { useRewind } from '../components/sceneMemory.js'
import ChapterCrest from '../components/ChapterCrest.jsx'
import PaintArc from '../components/PaintArc.jsx'
import SceneAmbient from '../components/SceneAmbient.jsx'
import { GoldHairline, LUX_EASE } from '../components/MotionPrimitives.jsx'
import { MARK_PARTS } from '../data/brandData.js'

// One resting place per act (fractions of the pinned scroll).
const STOP_AT = [0, 0.45, 0.9]

const MARK_CHAPTERS = [
  { id: 'pass', label: 'I · One Pass', frac: STOP_AT[0] },
  { id: 'inscription', label: 'II · Inscription', frac: STOP_AT[1] },
  { id: 'margin', label: 'III · Quiet Margin', frac: STOP_AT[2] },
]

const MARK_FORMS = [
  { id: 'lockup', label: 'Seal' },
  { id: 'arc', label: 'Arc' },
  { id: 'word', label: 'Wordmark' },
]

// Coordinates inside 580 x 572 centered viewBox (-290..290, -286..286)
// Core seal spans (-125, -123.5) to (+125, +123.5); x = 1/2 width = 125 margin -> outer (-250, -247)..(+250, +247)
const deg = (d) => (d * Math.PI) / 180
const RAY_A = deg(-46)
const RAY_B = deg(2)
const RAY_MID = deg(-22)
const R_RAY = 150
const R_ARC = 132

/**
 * Scene 06 — The Open Mark ("Art Book Folio"):
 * One consolidated sculptural plate pairing pointer candlelight with scroll-choreographed
 * stroke anatomy, quiet margin engraving, and three dyed-stock plates printed side by side.
 */
export default function MarkSection({ onNext }) {
  const trackRef = useRef(null)
  const stageRef = useRef(null)
  const reduce = useReducedMotion()
  useActStops(trackRef, '.mark-stop')

  const [activeChapter, setActiveChapter] = useState(0)
  const [form, setForm] = useState('lockup')
  const [hoveredPartId, setHoveredPartId] = useState(null)
  const [replayKey, setReplayKey] = useState(0)
  const [strokeArmed, setStrokeArmed] = useState(false)

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })

  // Each chapter plays through once started: stops sit on the plateaus of ch1..ch3.
  const smoothProgress = useBeatProgress(scrollYProgress, [0, 0.5, 1], {
    bounds: [0.22, 0.68],
    follow: true,
  })

  useMotionValueEvent(smoothProgress, 'change', (v) => {
    const next = v < 0.34 ? 0 : v < 0.70 ? 1 : 2
    setActiveChapter((prev) => (prev === next ? prev : next))
    // Acts II and III enter piece by piece (CSS), once; after that they stay finished.
    const stage = stageRef.current
    if (!stage) return
    if (v >= 0.27) stage.dataset.two = 'in'
    if (v >= 0.63) stage.dataset.three = 'in'
  })

  useRewind(() => {
    delete stageRef.current?.dataset.two
    delete stageRef.current?.dataset.three
  })

  const jumpToChapter = (frac) => {
    const el = trackRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const trackTop = window.scrollY + rect.top
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight)
    window.scrollTo({
      top: trackTop + scrollable * frac,
      behavior: 'smooth',
    })
  }

  const handlePlatePointer = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = Math.round(((e.clientX - r.left) / Math.max(1, r.width)) * 100)
    const y = Math.round(((e.clientY - r.top) / Math.max(1, r.height)) * 100)
    e.currentTarget.style.setProperty('--mx', `${x}%`)
    e.currentTarget.style.setProperty('--my', `${y}%`)
  }

  // Three distinct GPU-composited background moods cross-fading across I -> II -> III
  // I: Forest Green + Black | II: Burgundy + Black | III: Antique Bronze + Jet Black
  const bg1Op = useTransform(smoothProgress, [0, 0.24, 0.44, 1], [1, 1, 0, 0])
  const bg2Op = useTransform(smoothProgress, [0.22, 0.40, 0.60, 0.78, 1], [0, 1, 1, 0, 0])
  const bg3Op = useTransform(smoothProgress, [0.58, 0.76, 1], [0, 1, 1])

  // Right column three movements (Chapter I visible immediately at progress = 0)
  const ch1Op = useTransform(smoothProgress, [0, 0.24, 0.36], [1, 1, 0])
  const ch1Y = useTransform(smoothProgress, [0, 0.24, 0.36], [0, 0, -20])

  const ch2Op = useTransform(smoothProgress, [0.28, 0.40, 0.60, 0.72], [0, 1, 1, 0])
  const ch2Y = useTransform(smoothProgress, [0.28, 0.40, 0.60, 0.72], [20, 0, 0, -20])

  const ch3Op = useTransform(smoothProgress, [0.66, 0.78, 1], [0, 1, 1])
  const ch3Y = useTransform(smoothProgress, [0.66, 0.78, 1], [20, 0, 0])

  // The mark holds its generous size through Acts I and II (no shrink), then eases back only as far as
  // the x = 1/2 quiet-margin guide allows in Act III (the guide box is twice the mark, so it caps the size).
  // Act III's size is whatever lets the guide box clear the header and the tabs by ~22px on every screen
  // (capped at 1.24 where there is room).
  const act3Scale = useMotionValue(1.24)
  const act3Y = useMotionValue(0)
  const plateY = useTransform([smoothProgress, act3Y], ([v, y]) => {
    if (v <= 0.68) return 0
    if (v >= 0.88) return y
    return y * ((v - 0.68) / 0.2)
  })
  const plateScale = useTransform([smoothProgress, act3Scale], ([v, a]) => {
    if (v <= 0.68) return 1.78
    if (v >= 0.88) return a
    return 1.78 + (a - 1.78) * ((v - 0.68) / 0.2)
  })

  useEffect(() => {
    const root = trackRef.current
    if (!root || reduce) return undefined
    const fit = () => {
      const hud = root.querySelector('.mark-hud-top')
      const forms = root.querySelector('.mark-marginalia-forms')
      const rig = root.querySelector('.mark-plate-rig')
      if (!hud || !forms || !rig) return
      // The rig sits at the centre of its plate, so the guide can only grow as far as the nearer edge allows.
      const rr = rig.getBoundingClientRect()
      const centre = rr.top + rr.height / 2 - plateY.get()
      const top = hud.getBoundingClientRect().bottom
      const bottom = forms.getBoundingClientRect().top
      const boxAtUnitScale = (rig.offsetHeight * 494) / 572
      const centred = (2 * Math.min(centre - top, bottom - centre) - 44) / boxAtUnitScale
      if (centred >= 0.9) {
        act3Scale.set(Math.min(1.24, centred))
        act3Y.set(0)
      } else {
        // Phones: the mark sits low in its plate, so the guide is centred in the space above the tabs instead.
        act3Scale.set(Math.max(0.6, Math.min(1.24, (bottom - top - 24) / boxAtUnitScale)))
        act3Y.set((top + bottom) / 2 - centre)
      }
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(root)
    return () => ro.disconnect()
  }, [reduce, act3Scale, act3Y, plateY])
  const raysOp = useTransform(smoothProgress, [0, 0.24, 0.42, 0.62, 0.82, 1], [0.85, 0.85, 0.16, 0.18, 0.88, 0.88])
  const marginLinesOp = useTransform(smoothProgress, [0.64, 0.82, 1], [0, 1, 1])

  // Act II: the arc recedes almost entirely so the name (Svanya + descriptor) is what you read
  const scrollArcOp = useTransform(smoothProgress, [0, 0.24, 0.42, 0.60, 0.78, 1], [1, 1, 0.12, 0.12, 1, 1])
  const scrollWordOp = useTransform(smoothProgress, [0, 0.22, 0.42, 1], [0.34, 0.34, 1, 1])
  const scrollDescOp = useTransform(smoothProgress, [0, 0.22, 0.42, 1], [0.28, 0.28, 1, 1])

  // Hover isolation multiplier on individual anatomical callouts (0 React work during scroll)
  const hoveredPart = hoveredPartId ? MARK_PARTS.find((p) => p.id === hoveredPartId) : null
  const hoverArcOp = hoveredPart ? hoveredPart.maskFilter[0] : 1
  const hoverWordOp = hoveredPart ? hoveredPart.maskFilter[1] : 1
  const hoverDescOp = hoveredPart ? hoveredPart.maskFilter[2] : 1

  const arcParts = MARK_PARTS.slice(0, 2) // 01 The Arc, 02 The Opening
  const typeParts = MARK_PARTS.slice(2, 4) // 03 The Wordmark, 04 The Descriptor

  const renderPartIndex = (parts) => (
    <div className="mark-index-list">
      {parts.map((part) => {
        const isLit = hoveredPartId === part.id
        return (
          <button
            key={part.id}
            type="button"
            className={`mark-index-row ${isLit ? 'is-lit' : ''}`}
            onMouseEnter={() => setHoveredPartId(part.id)}
            onMouseLeave={() => setHoveredPartId(null)}
            onFocus={() => setHoveredPartId(part.id)}
            onBlur={() => setHoveredPartId(null)}
            onClick={() => setHoveredPartId((prev) => (prev === part.id ? null : part.id))}
          >
            <div className="mark-index-row-head">
              <span className="mark-index-num">{part.num}</span>
              <span className="mark-index-title">{part.title}</span>
              <span className="mark-index-sub">{part.subtitle}</span>
            </div>
            <p className="mark-index-copy">{part.copy}</p>
          </button>
        )
      })}
    </div>
  )

  const renderConsolidatedPlate = (staticLayout = false) => (
    <div
      className="mark-plate-sheet"
      onPointerMove={staticLayout ? handlePlatePointer : undefined}
      data-cursor="Light"
    >
      {staticLayout && (
        <div
          className="mark-plate-sheen is-static"
          style={{
            background:
              'radial-gradient(ellipse 62% 54% at var(--mx, 50%) var(--my, 48%), rgba(255, 243, 196, 0.12), rgba(212, 175, 55, 0.03) 36%, transparent 62%)',
          }}
          aria-hidden="true"
        />
      )}

      <div className="mark-plate-viewport">
        <motion.div
          className="mark-plate-rig"
          style={staticLayout ? { scale: 1 } : { scale: plateScale, y: plateY }}
        >
          {/* Single consolidated SVG engraving + margin guide registered 1:1 with the mark */}
          <svg
            viewBox="-290 -286 580 572"
            className="mark-engraving-svg"
            aria-hidden="true"
          >
            {/* Quiet 2 o'clock 48° opening rays */}
            <motion.g
              className="mark-rays"
              style={staticLayout ? { opacity: 0.72 } : { opacity: raysOp }}
            >
              <line
                x1="0"
                y1="0"
                x2={Math.cos(RAY_A) * R_RAY}
                y2={Math.sin(RAY_A) * R_RAY}
                stroke="rgba(227, 196, 106, 0.34)"
                strokeWidth="0.75"
                strokeDasharray="2.5 3.5"
              />
              <line
                x1="0"
                y1="0"
                x2={Math.cos(RAY_B) * R_RAY}
                y2={Math.sin(RAY_B) * R_RAY}
                stroke="rgba(227, 196, 106, 0.34)"
                strokeWidth="0.75"
                strokeDasharray="2.5 3.5"
              />
              <path
                d={`M ${(Math.cos(RAY_A) * R_ARC).toFixed(2)} ${(Math.sin(RAY_A) * R_ARC).toFixed(2)} A ${R_ARC} ${R_ARC} 0 0 1 ${(Math.cos(RAY_B) * R_ARC).toFixed(2)} ${(Math.sin(RAY_B) * R_ARC).toFixed(2)}`}
                fill="none"
                stroke="rgba(227, 196, 106, 0.75)"
                strokeWidth="1"
              />
              <text
                x={Math.cos(RAY_MID) * (R_ARC + 8)}
                y={Math.sin(RAY_MID) * (R_ARC + 8)}
                fill="rgba(227, 196, 106, 0.78)"
                fontSize="10"
                fontFamily="var(--sans)"
                letterSpacing="0.03em"
              >
                48° · 2 o’clock
              </text>
            </motion.g>

            {/* Half-mark breathing perimeter revealed on Chapter III */}
            <motion.g
              style={staticLayout ? { opacity: 0.8 } : { opacity: marginLinesOp }}
            >
              <line x1="-268" y1="0" x2="268" y2="0" stroke="rgba(236, 229, 216, 0.1)" strokeWidth="0.7" strokeDasharray="3 4" />
              <line x1="0" y1="-214" x2="0" y2="214" stroke="rgba(236, 229, 216, 0.1)" strokeWidth="0.7" strokeDasharray="3 4" />

              {/* Core mark tangent box */}
              <rect
                className="mk-core"
                x="-125"
                y="-123.5"
                width="250"
                height="247"
                fill="none"
                stroke="rgba(236, 229, 216, 0.2)"
                strokeWidth="0.75"
              />

              {/* Outer x = 1/2 w boundary */}
              <rect
                className="mk-outer"
                x="-250"
                y="-247"
                width="500"
                height="494"
                fill="none"
                stroke="rgba(212, 175, 55, 0.58)"
                strokeWidth="0.9"
                strokeDasharray="4 4"
              />

              {/* Corner bookbinding crop marks */}
              <g className="mk-crop" stroke="#E3C46A" strokeWidth="1.1" fill="none">
                <path d="M -250 -235 L -250 -247 L -238 -247" />
                <path d="M 238 -247 L 250 -247 L 250 -235" />
                <path d="M -250 235 L -250 247 L -238 247" />
                <path d="M 238 247 L 250 247 L 250 235" />
              </g>

              {/* Quiet caliper annotations */}
              <text
                className="mk-note"
                x="-232"
                y="-226"
                textAnchor="start"
                fill="rgba(227, 196, 106, 0.85)"
                fontSize="11"
                fontFamily="var(--serif)"
                fontStyle="italic"
              >
                x = ½ mark breathing room on every edge
              </text>
              <text
                className="mk-note"
                x="-232"
                y="234"
                textAnchor="start"
                fill="rgba(236, 229, 216, 0.68)"
                fontSize="10.5"
                fontFamily="var(--sans)"
                letterSpacing="0.04em"
              >
                Ratio 1020 : 1007 · Minimum Full Seal 25 mm / 120 px
              </text>
            </motion.g>
          </svg>

          {/* Actual unified metal mark artwork (250/580 = 43.1% width, strictly aligned with SVG) */}
          <div
            id="mark-stage-dock"
            data-mark-dock="mark"
            data-dock-mode="handoff"
            className="mark-emblem-core"
          >
            <div id="mark-docked-mark" className="pa-layer">
              {form === 'word' ? (
                <div className="pa-layer" style={{ display: 'grid', placeItems: 'center' }}>
                  <div
                    className="mask-el m-word lus-surface foil-static"
                    style={{ width: '98%', height: '98%' }}
                    role="img"
                    aria-label="Svanya wordmark lockup"
                  />
                </div>
              ) : (
                <>
                  <motion.div
                    className="pa-layer"
                    style={staticLayout || form === 'arc' ? undefined : { opacity: scrollArcOp }}
                  >
                    <motion.div
                      className="pa-layer"
                      animate={{ opacity: form === 'arc' ? 1 : hoverArcOp }}
                      transition={{ duration: 0.28, ease: LUX_EASE }}
                    >
                      <PaintArc
                        delay={0.08}
                        replayKey={replayKey}
                        still={!strokeArmed}
                        foilStatic
                      />
                    </motion.div>
                  </motion.div>

                  {form === 'lockup' && (
                    <>
                      <motion.div
                        className="pa-inner-fit"
                        style={staticLayout ? undefined : { opacity: scrollWordOp }}
                      >
                        <motion.div
                          className="pa-layer"
                          animate={{ opacity: hoverWordOp }}
                          transition={{ duration: 0.28, ease: LUX_EASE }}
                        >
                          <div className="mask-el m-wname lus-surface foil-static" />
                        </motion.div>
                      </motion.div>
                      <motion.div
                        className="pa-inner-fit"
                        style={staticLayout ? undefined : { opacity: scrollDescOp }}
                      >
                        <motion.div
                          className="pa-layer"
                          animate={{ opacity: hoverDescOp }}
                          transition={{ duration: 0.28, ease: LUX_EASE }}
                        >
                          <div className="mask-el m-desc lus-surface foil-static" />
                        </motion.div>
                      </motion.div>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Subtle Folio Bottom Marginalia (no Figma toolbar / app chrome) */}
      <div className="mark-plate-marginalia">
        <div className="mark-marginalia-forms" role="tablist" aria-label="Mark silhouette">
          {MARK_FORMS.map((f, i) => (
            <span key={f.id} className="mark-marginalia-item">
              {i > 0 && <span className="mark-marginalia-sep" aria-hidden="true">·</span>}
              <button
                type="button"
                role="tab"
                aria-selected={form === f.id}
                className={`mark-marginalia-link ${form === f.id ? 'is-on' : ''}`}
                onClick={() => {
                  setForm(f.id)
                  setStrokeArmed(false)
                }}
              >
                {f.label}
              </button>
            </span>
          ))}
        </div>

        <button
          type="button"
          className="mark-marginalia-link mark-replay-link"
          disabled={form === 'word'}
          onClick={() => {
            setStrokeArmed(true)
            setReplayKey((k) => k + 1)
          }}
        >
          Replay brush pass
        </button>
      </div>
    </div>
  )

  return (
    <section
      id="mark"
      className={`chapter-section mark-monograph-section ${reduce ? 'is-reduced' : ''}`}
    >
      {/* MOVEMENT 1 · Consolidated Sticky Monograph Folio */}
      <div ref={trackRef} className="mark-folio-track">
        {reduce ? (
          <div className="chapter-inner mark-reduced-folio">
            <div className="mark-reduced-header">
              <ChapterCrest label="The Mark" />
              <h2 className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)', marginTop: 10 }}>
                One brushstroke, <em className="gold-word">left open.</em>
              </h2>
            </div>
            <div className="mark-folio-grid is-static">
              <div className="mark-plate-col">{renderConsolidatedPlate(true)}</div>
              <div className="mark-essay-col-static">
                {renderPartIndex(MARK_PARTS)}
                <GoldHairline flush style={{ margin: '24px 0' }} />
                <p className="lead-copy" style={{ fontSize: 15 }}>
                  Protect a quiet perimeter equal to half the seal’s width (<b>x = ½ mark</b>). Below <b>120 px</b> (<b>25 mm</b>), switch to the Open Arc or Wordmark alone.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <>
          {STOP_AT.map((f) => (
            <i key={f} className="mark-stop" style={{ top: `calc((100% - 100svh) * ${f})` }} aria-hidden="true" />
          ))}
          <div ref={stageRef} className="mark-sticky-stage" onPointerMove={handlePlatePointer}>
            {/* Dedicated GPU-composited per-chapter chromatic grounds (I Forest -> II Burgundy -> III Antique Bronze/Black) */}
            <motion.div
              className="mark-stage-bg is-forest"
              style={{ opacity: bg1Op }}
              aria-hidden="true"
            />
            <motion.div
              className="mark-stage-bg is-burgundy"
              style={{ opacity: bg2Op }}
              aria-hidden="true"
            />
            <motion.div
              className="mark-stage-bg is-obsidian"
              style={{ opacity: bg3Op }}
              aria-hidden="true"
            />
            {/* Full-bleed edge-to-edge ambient light reacting across the whole stage */}
            <div
              className="mark-plate-sheen"
              style={{
                background:
                  'radial-gradient(ellipse 56% 48% at var(--mx, 50%) var(--my, 38%), rgba(255, 243, 196, 0.12), rgba(212, 175, 55, 0.032) 38%, transparent 70%)',
              }}
              aria-hidden="true"
            />
            <SceneAmbient variant="twinkle" />
            <div className="mark-hud-top">
              <ChapterCrest label="The Mark" />
              <div className="mark-chapter-nav" role="tablist" aria-label="Mark study chapters">
                {MARK_CHAPTERS.map((ch, idx) => {
                  const isOn = activeChapter === idx
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      role="tab"
                      aria-selected={isOn}
                      className={`mark-chapter-btn ${isOn ? 'is-active' : ''}`}
                      onClick={() => jumpToChapter(ch.frac)}
                    >
                      {ch.label}
                    </button>
                  )
                })}
                <div className="mark-chapter-track" aria-hidden="true">
                  <motion.div
                    className="mark-chapter-fill"
                    style={{ scaleX: smoothProgress }}
                  />
                </div>
              </div>
            </div>

            <div className="mark-folio-grid">
              {/* Single Monumental Plate */}
              <div className="mark-plate-col">
                {renderConsolidatedPlate(false)}
              </div>

              {/* Three Unhurried Monograph Chapters */}
              <div className="mark-essay-col">
                {/* Chapter I · Stroke & Opening */}
                <motion.div
                  className="mark-essay-chapter is-one"
                  style={{
                    opacity: ch1Op,
                    y: ch1Y,
                    pointerEvents: activeChapter === 0 ? 'auto' : 'none',
                  }}
                >
                  <span className="eyebrow">Plate I · Stroke &amp; Opening</span>
                  <h2 className="mark-chapter-title">
                    One brushstroke, <em className="gold-word">left open.</em>
                  </h2>
                  <p className="mark-chapter-lead">
                    Drawn in a single loaded pass with dry-brush pressure and halted strictly at two o’clock — open until a guest completes the circle.
                  </p>
                  {renderPartIndex(arcParts)}
                </motion.div>

                {/* Chapter II · Type Inside the Arc */}
                <motion.div
                  className="mark-essay-chapter is-two"
                  style={{
                    opacity: ch2Op,
                    y: ch2Y,
                    pointerEvents: activeChapter === 1 ? 'auto' : 'none',
                  }}
                >
                  <span className="eyebrow">Plate II · Inside the Curve</span>
                  <h2 className="mark-chapter-title">
                    Set to rest <em className="gold-word">without haste.</em>
                  </h2>
                  <p className="mark-chapter-lead">
                    Svanya is spaced by hand inside the open stroke, accompanied by three direct words telling first-time guests what the kitchen serves.
                  </p>
                  {renderPartIndex(typeParts)}
                </motion.div>

                {/* Chapter III · Breathing Room & Printed Scale */}
                <motion.div
                  className="mark-essay-chapter is-three"
                  style={{
                    opacity: ch3Op,
                    y: ch3Y,
                    pointerEvents: activeChapter === 2 ? 'auto' : 'none',
                  }}
                >
                  <span className="eyebrow">Plate III · Breathing Room &amp; Scale</span>
                  <h2 className="mark-chapter-title">
                    Half the mark <em className="gold-word">held clear on every edge.</em>
                  </h2>
                  <p className="mark-chapter-lead">
                    Protect a quiet perimeter equal to half the mark’s width on all four edges (<b>x = ½</b>) — ratio <b>1020 : 1007</b>, never printed smaller than <b>25 mm</b>.
                  </p>

                  {onNext && (
                    <div className="mark-ch3-next">
                      <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="Next Act">
                        <span className="stage-cue-pin" />
                        <span>Follow into Colour &amp; Light ↓</span>
                      </button>
                    </div>
                  )}
                </motion.div>
              </div>
            </div>
          </div>
          </>
        )}
      </div>

      {reduce && onNext && (
        <div className="chapter-inner" style={{ paddingBottom: 64 }}>
          <div className="stage-next-row">
            <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="Next Act">
              <span className="stage-cue-pin" />
              <span>Follow into Colour &amp; Light ↓</span>
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
