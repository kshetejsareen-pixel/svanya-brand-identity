import { useRef, useState } from 'react'
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import PaintArc from '../components/PaintArc.jsx'
import { GoldHairline, LUX_EASE, RevealCard } from '../components/MotionPrimitives.jsx'
import { MARK_PARTS } from '../data/brandData.js'

const MARK_CHAPTERS = [
  { id: 'pass', label: 'I · One Pass', frac: 0.05 },
  { id: 'inscription', label: 'II · Inscription', frac: 0.50 },
  { id: 'margin', label: 'III · Quiet Margin', frac: 0.92 },
]

const MARK_FORMS = [
  { id: 'lockup', label: 'Seal' },
  { id: 'arc', label: 'Arc' },
  { id: 'word', label: 'Wordmark' },
]

const GROUND_PLATES = [
  {
    id: 'black',
    ground: 'Jet Black',
    hex: '#000000',
    form: 'Primary Seal',
    maskClass: 'm-lockup',
    boxStyle: { width: 168, aspectRatio: '1020 / 1007' },
    caption: 'Menus, entrance steel & black cotton · 25 mm minimum',
  },
  {
    id: 'forest',
    ground: 'Forest Green',
    hex: '#0B2E20',
    form: 'Open Arc',
    maskClass: 'm-mark',
    boxStyle: { width: 168, aspectRatio: '1020 / 1007' },
    caption: 'Food book covers & dining dividers · 25 mm minimum',
  },
  {
    id: 'burgundy',
    ground: 'Burgundy',
    hex: '#390517',
    form: 'Wordmark Lockup',
    maskClass: 'm-word',
    boxStyle: { width: '82%', maxWidth: 236, aspectRatio: '1280 / 477' },
    caption: 'Beverage covers & private dining seals · 30 mm minimum',
  },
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
  const reduce = useReducedMotion()

  const [activeChapter, setActiveChapter] = useState(0)
  const [form, setForm] = useState('lockup')
  const [hoveredPartId, setHoveredPartId] = useState(null)
  const [replayKey, setReplayKey] = useState(0)
  const [strokeArmed, setStrokeArmed] = useState(false)

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.34,
  })

  useMotionValueEvent(smoothProgress, 'change', (v) => {
    const next = v < 0.35 ? 0 : v < 0.72 ? 1 : 2
    setActiveChapter((prev) => (prev === next ? prev : next))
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

  // Right column three movements (Chapter I visible immediately at progress = 0)
  const ch1Op = useTransform(smoothProgress, [0, 0.25, 0.36], [1, 1, 0])
  const ch1Y = useTransform(smoothProgress, [0, 0.25, 0.36], [0, 0, -24])

  const ch2Op = useTransform(smoothProgress, [0.3, 0.4, 0.64, 0.74], [0, 1, 1, 0])
  const ch2Y = useTransform(smoothProgress, [0.3, 0.4, 0.64, 0.74], [24, 0, 0, -24])

  const ch3Op = useTransform(smoothProgress, [0.68, 0.78, 1], [0, 1, 1])
  const ch3Y = useTransform(smoothProgress, [0.68, 0.78, 1], [24, 0, 0])

  // Camera pull-back & engraved construction lines over the SAME consolidated mark
  const plateScale = useTransform(smoothProgress, [0, 0.62, 0.84, 1], [1.56, 1.52, 1, 1])
  const raysOp = useTransform(smoothProgress, [0, 0.28, 0.42, 0.7, 0.85], [0.85, 0.85, 0.16, 0.22, 0.9])
  const marginLinesOp = useTransform(smoothProgress, [0.66, 0.82, 1], [0, 1, 1])

  // Base scroll-driven layer opacities (overridden smoothly on hover/tap of any stroke)
  const hoveredPart = hoveredPartId ? MARK_PARTS.find((p) => p.id === hoveredPartId) : null

  const chapterArcOp = hoveredPart
    ? hoveredPart.maskFilter[0]
    : activeChapter === 1
      ? 0.42
      : 1
  const chapterWordOp = hoveredPart
    ? hoveredPart.maskFilter[1]
    : activeChapter === 0
      ? 0.34
      : 1
  const chapterDescOp = hoveredPart
    ? hoveredPart.maskFilter[2]
    : activeChapter === 0
      ? 0.3
      : 1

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
          style={staticLayout ? { scale: 1 } : { scale: plateScale }}
        >
          {/* Single consolidated SVG engraving + margin guide registered 1:1 with the mark */}
          <svg
            viewBox="-290 -286 580 572"
            className="mark-engraving-svg"
            aria-hidden="true"
          >
            {/* Quiet 2 o'clock 48° opening rays */}
            <motion.g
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
              <line x1="0" y1="-264" x2="0" y2="264" stroke="rgba(236, 229, 216, 0.1)" strokeWidth="0.7" strokeDasharray="3 4" />

              {/* Core mark tangent box */}
              <rect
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
              <g stroke="#E3C46A" strokeWidth="1.1" fill="none">
                <path d="M -250 -235 L -250 -247 L -238 -247" />
                <path d="M 238 -247 L 250 -247 L 250 -235" />
                <path d="M -250 235 L -250 247 L -238 247" />
                <path d="M 238 247 L 250 247 L 250 235" />
              </g>

              {/* Quiet caliper annotations */}
              <text
                x="0"
                y="-258"
                textAnchor="middle"
                fill="rgba(227, 196, 106, 0.85)"
                fontSize="11"
                fontFamily="var(--serif)"
                fontStyle="italic"
              >
                x = ½ mark breathing room on every edge
              </text>
              <text
                x="0"
                y="268"
                textAnchor="middle"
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
                    animate={{ opacity: form === 'arc' ? 1 : chapterArcOp }}
                    transition={{ duration: 0.38, ease: LUX_EASE }}
                  >
                    <PaintArc
                      delay={0.08}
                      replayKey={replayKey}
                      still={!strokeArmed}
                      foilStatic
                    />
                  </motion.div>

                  {form === 'lockup' && (
                    <>
                      <motion.div
                        className="pa-inner-fit"
                        animate={{ opacity: chapterWordOp }}
                        transition={{ duration: 0.38, ease: LUX_EASE }}
                      >
                        <div className="mask-el m-wname lus-surface foil-static" />
                      </motion.div>
                      <motion.div
                        className="pa-inner-fit"
                        animate={{ opacity: chapterDescOp }}
                        transition={{ duration: 0.38, ease: LUX_EASE }}
                      >
                        <div className="mask-el m-desc lus-surface foil-static" />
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
          <div className="mark-sticky-stage" onPointerMove={handlePlatePointer}>
            {/* Full-bleed edge-to-edge ambient light reacting across the whole stage */}
            <div
              className="mark-plate-sheen"
              style={{
                background:
                  'radial-gradient(ellipse 56% 48% at var(--mx, 50%) var(--my, 38%), rgba(255, 243, 196, 0.12), rgba(212, 175, 55, 0.032) 38%, transparent 70%)',
              }}
              aria-hidden="true"
            />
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
                  className="mark-essay-chapter"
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
                  className="mark-essay-chapter"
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
                  className="mark-essay-chapter"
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
                    Keep surrounding borders quiet by half the mark’s width. When space tightens below <b>25 mm</b>, retire the full seal for its simplified forms.
                  </p>

                  {/* Art-Book Printed Scale Reductions (Zero Slider Widget) */}
                  <div className="mark-scale-strip">
                    <div className="mark-scale-step">
                      <div className="mark-scale-icon is-seal">
                        <div className="mask-el m-lockup lus-surface foil-static" aria-hidden="true" />
                      </div>
                      <span className="mark-scale-name">Primary Seal</span>
                      <span className="mark-scale-dim">25 mm / 120 px +</span>
                    </div>
                    <div className="mark-scale-step">
                      <div className="mark-scale-icon is-arc">
                        <div className="mask-el m-mark lus-surface foil-static" aria-hidden="true" />
                      </div>
                      <span className="mark-scale-name">Open Arc</span>
                      <span className="mark-scale-dim">Below 25 mm</span>
                    </div>
                    <div className="mark-scale-step">
                      <div className="mark-scale-icon is-word">
                        <div className="mask-el m-word lus-surface foil-static" aria-hidden="true" />
                      </div>
                      <span className="mark-scale-name">Wordmark</span>
                      <span className="mark-scale-dim">Horizontal trims</span>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MOVEMENT 2 · Three Dyed-Stock Plates Side by Side (Zero Theme Switcher) */}
      <div className="chapter-inner mark-grounds-spread">
        <GoldHairline flush style={{ marginBottom: 42 }} />

        <div className="mark-grounds-head">
          <div>
            <span className="eyebrow">Plate IV · Three Surfaces, One Metal</span>
            <h3 className="mark-grounds-title">
              Gold on black, forest, <em className="gold-word">and burgundy.</em>
            </h3>
          </div>
          <p className="mark-grounds-lead">
            The seal never shifts hue. It always strikes as brass or hot gold foil across matte paper, stone, and fabric.
          </p>
        </div>

        <div className="mark-grounds-gallery">
          {GROUND_PLATES.map((item, idx) => (
            <RevealCard key={item.id} delay={idx * 0.08} className="mark-ground-plate">
              <div
                className="mark-ground-paper"
                style={{ background: item.hex }}
              >
                <div style={{ ...item.boxStyle, display: 'grid', placeItems: 'center' }}>
                  <div
                    className={`mask-el ${item.maskClass} lus-surface`}
                    role="img"
                    aria-label={`${item.form} pressed in gold on ${item.ground}`}
                  />
                </div>
              </div>
              <div className="mark-ground-caption">
                <div className="mark-ground-meta">
                  <span className="mark-ground-name">{item.ground}</span>
                  <span className="mark-ground-hex">{item.hex}</span>
                </div>
                <div className="mark-ground-form">{item.form}</div>
                <p className="mark-ground-note">{item.caption}</p>
              </div>
            </RevealCard>
          ))}
        </div>

        {onNext && (
          <div className="stage-next-row">
            <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="Next Act">
              <span className="stage-cue-pin" />
              <span>Follow into Colour &amp; Light ↓</span>
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
