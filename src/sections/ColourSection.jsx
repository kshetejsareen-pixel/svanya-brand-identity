import { useEffect, useMemo, useRef, useState } from 'react'
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion'
import { useBeatProgress } from '../components/useBeatProgress.js'
import ChapterCrest from '../components/ChapterCrest.jsx'
import { COLOUR_PROPORTIONS, TYPE_ON_DARK } from '../data/brandData.js'

const FLOW_BEATS = [
  { id: 'darkness', label: 'I · Shadow', frac: 0.04 },
  { id: 'currents', label: 'II · Five Currents', frac: 0.50 },
  { id: 'lustre', label: 'III · Brass & Ink', frac: 0.92 },
]

/**
 * Generates a C1-continuous 3-cycle SVG wave path (4320 user units) so shifting
 * translate3d(0 -> -1440px) covers 0..1440 at every frame even with negative phase offsets.
 */
function wavePoints(yBase, amp, phaseOffset = 0) {
  const segs = []
  const dx1 = 130
  const dx2 = 230
  for (let rep = 0; rep < 3; rep++) {
    const x0 = rep * 1440 + phaseOffset
    segs.push(
      `C ${x0 + dx1} ${yBase - 0.56 * amp} ${x0 + dx2} ${yBase - amp} ${x0 + 360} ${yBase - amp}`,
      `C ${x0 + 360 + dx1} ${yBase - amp} ${x0 + 360 + dx2} ${yBase - 0.56 * amp} ${x0 + 720} ${yBase}`,
      `C ${x0 + 720 + dx1} ${yBase + 0.56 * amp} ${x0 + 720 + dx2} ${yBase + amp} ${x0 + 1080} ${yBase + amp}`,
      `C ${x0 + 1080 + dx1} ${yBase + amp} ${x0 + 1080 + dx2} ${yBase + 0.56 * amp} ${x0 + 1440} ${yBase}`,
    )
  }
  return segs
}

function buildWaveLine(yBase, amp, phaseOffset = 0) {
  return `M ${phaseOffset} ${yBase} ${wavePoints(yBase, amp, phaseOffset).join(' ')}`
}

function buildWaveRibbon(yTop, ampTop, yBot, ampBot, phaseTop = 0, phaseBot = 0) {
  const topSegs = wavePoints(yTop, ampTop, phaseTop).join(' ')
  const revSegs = []
  for (let rep = 2; rep >= 0; rep--) {
    const x0 = rep * 1440 + phaseBot
    revSegs.push(
      `C ${x0 + 1440 - 130} ${yBot + 0.56 * ampBot} ${x0 + 1080 + 130} ${yBot + ampBot} ${x0 + 1080} ${yBot + ampBot}`,
      `C ${x0 + 1080 - 130} ${yBot + ampBot} ${x0 + 720 + 130} ${yBot + 0.56 * ampBot} ${x0 + 720} ${yBot}`,
      `C ${x0 + 720 - 130} ${yBot - 0.56 * ampBot} ${x0 + 360 + 130} ${yBot - ampBot} ${x0 + 360} ${yBot - ampBot}`,
      `C ${x0 + 360 - 130} ${yBot - ampBot} ${x0 + 130} ${yBot - 0.56 * ampBot} ${x0} ${yBot}`,
    )
  }
  return `M ${phaseTop} ${yTop} ${topSegs} L ${3 * 1440 + phaseBot} ${yBot} ${revSegs.join(' ')} Z`
}

/**
 * Scene 07 — Colour & Light ("The Five Currents"):
 * Full-screen kinetic silk & lacquer streams pouring through 50% Jet Black openness.
 * Stream breadth encodes ratio discipline (20% Forest : 10% Burgundy : 5% Antique)
 * while 15% Champagne Gold flows strictly as luminous metallic threads and seals.
 */
export default function ColourSection({ onCopy, onNext }) {
  const trackRef = useRef(null)
  const stageRef = useRef(null)
  const reduce = useReducedMotion()
  const [activeBeat, setActiveBeat] = useState(0)
  const [focusId, setFocusId] = useState(null)

  const black = COLOUR_PROPORTIONS[0] // 50% Jet Black #000000
  const forest = COLOUR_PROPORTIONS[1] // 20% Forest Green #0B2E20
  const champagne = COLOUR_PROPORTIONS[2] // 15% Champagne Gold #D4AF37
  const burgundy = COLOUR_PROPORTIONS[3] // 10% Burgundy #390517
  const antique = COLOUR_PROPORTIONS[4] // 5% Antique Gold #3E3A1D

  const activeTone = useMemo(() => {
    if (focusId === 'warm-white') {
      return {
        id: 'warm-white',
        name: TYPE_ON_DARK.name,
        hex: TYPE_ON_DARK.hex,
        pct: 'Ink',
        role: 'Type Ink Only · 0% Block Fill',
        rule: 'Set directly across dark grounds for calm candlelight legibility — never used as a background card.',
      }
    }
    return COLOUR_PROPORTIONS.find((c) => c.id === focusId) || black
  }, [focusId, black])

  // Precompute seamless 4320px flowing wave paths centered behind the floating proofs
  const waves = useMemo(() => {
    // 20% Forest Green (~170u band), 10% Burgundy (~88u band), 5% Antique Gold (~46u patina wake)
    const forestRibbon = buildWaveRibbon(82, 50, 252, 42, 0, -90)
    const burgundyRibbon = buildWaveRibbon(240, 40, 328, 34, -140, -210)
    const antiqueRibbon = buildWaveRibbon(324, 30, 370, 24, -210, -260)

    // 15% Champagne Gold luminous hairline threads gliding strictly along the crests
    const goldCrestTop = buildWaveLine(82, 50, 0)
    const goldCrestMid = buildWaveLine(242, 40, -140)
    const goldCrestLow = buildWaveLine(370, 24, -260)

    return {
      forestRibbon,
      burgundyRibbon,
      antiqueRibbon,
      goldCrestTop,
      goldCrestMid,
      goldCrestLow,
    }
  }, [])

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })

  // Each beat plays through once started: shadow, the five currents, then brass and ink.
  const smoothProgress = useBeatProgress(scrollYProgress, [0, 0.56, 1], {
    bounds: [0.31, 0.67],
    stepwise: true,
    lock: { ref: trackRef, holdAt: [0.1, 0.5, 0.9] },
  })

  useMotionValueEvent(smoothProgress, 'change', (v) => {
    const next = v < 0.31 ? 0 : v < 0.67 ? 1 : 2
    setActiveBeat((prev) => (prev === next ? prev : next))
  })

  // Choreography transforms: Pour ribbons across Beat II -> ignite Champagne threads & Ink in Beat III
  const whisperOp = useTransform(smoothProgress, [0, 0.18, 0.34], [1, 0.85, 0])
  const forestOp = useTransform(smoothProgress, [0.16, 0.38, 1], [0.14, 1, 1])
  const forestSlide = useTransform(smoothProgress, [0.16, 0.42, 1], ['-5%', '0%', '0%'])

  const burgundyOp = useTransform(smoothProgress, [0.24, 0.48, 1], [0.06, 1, 1])
  const burgundySlide = useTransform(smoothProgress, [0.24, 0.50, 1], ['5%', '0%', '0%'])

  const antiqueOp = useTransform(smoothProgress, [0.32, 0.56, 1], [0, 1, 1])
  const goldThreadOp = useTransform(smoothProgress, [0.46, 0.72, 1], [0.22, 1, 1])
  const sealOp = useTransform(smoothProgress, [0.30, 0.54, 1], [0, 1, 1])
  const inkRowOp = useTransform(smoothProgress, [0.60, 0.78, 1], [0.35, 1, 1])

  // Smooth rAF sconce highlight tracking pointer angle on metallic gold elements only
  useEffect(() => {
    const stageEl = stageRef.current
    if (!stageEl || reduce) return undefined

    let raf = 0
    let bx = 50
    let by = 45
    let deg = 122

    const flush = () => {
      raf = 0
      stageEl.style.setProperty('--bx', `${bx.toFixed(1)}%`)
      stageEl.style.setProperty('--by', `${by.toFixed(1)}%`)
      stageEl.style.setProperty('--bdeg', `${deg.toFixed(0)}deg`)
    }

    const onMove = (e) => {
      const r = stageEl.getBoundingClientRect()
      if (!r.width || !r.height) return
      const nx = (e.clientX - r.left) / r.width
      const ny = (e.clientY - r.top) / r.height
      bx = Math.max(0, Math.min(100, nx * 100))
      by = Math.max(0, Math.min(100, ny * 100))
      deg = 78 + nx * 88
      if (!raf) raf = requestAnimationFrame(flush)
    }

    stageEl.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      stageEl.removeEventListener('pointermove', onMove)
    }
  }, [reduce])

  const jumpToBeat = (frac) => {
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

  const triggerCopy = (id, name, hex) => {
    setFocusId(id)
    if (navigator.clipboard) {
      navigator.clipboard.writeText(hex).catch(() => {})
    }
    if (onCopy) onCopy(`${name} · ${hex} copied`)
  }

  const dimIfOther = (id) => (focusId && focusId !== id ? 0.34 : 1)

  return (
    <section
      id="colour"
      ref={trackRef}
      className={`chapter-section curr-section ${reduce ? 'is-reduced' : ''}`}
    >
      <div ref={stageRef} className="curr-sticky-stage">
        {/* Matte surface pointer aura — kept subtle so pigment currents stay velvety flat */}
        <div className="curr-sconce-aura" aria-hidden="true" />

        {/* TOP HUD & TYPOGRAPHY */}
        <div className="curr-hud-row">
          <div className="curr-head-left">
            <ChapterCrest label="Colour & Light · The Five Currents" />
            <h2 className="curr-headline">
              Black holds the room. <em className="gold-word">Five currents shape every surface.</em>
            </h2>
          </div>

          <div className="curr-hud-right">
            <div className="curr-beat-nav" role="tablist" aria-label="Colour flow chapters">
              {FLOW_BEATS.map((b, idx) => {
                const isOn = activeBeat === idx
                return (
                  <button
                    key={b.id}
                    type="button"
                    role="tab"
                    aria-selected={isOn}
                    className={`curr-beat-btn ${isOn ? 'is-on' : ''}`}
                    onClick={() => jumpToBeat(b.frac)}
                  >
                    {b.label}
                  </button>
                )
              })}
              <div className="curr-beat-track" aria-hidden="true">
                <motion.div
                  className="curr-beat-fill"
                  style={reduce ? { scaleX: 1 } : { scaleX: smoothProgress }}
                />
              </div>
            </div>
            <p className="curr-lead">
              Hover or click any flowing stream to isolate its craft rule and copy its hex.
            </p>
          </div>
        </div>

        {/* CENTER STAGE: FULL-BLEED ANIMATED SILK & BRASS STREAMS */}
        <div className="curr-flow-stage">
          {!reduce && (
            <motion.div
              className="curr-opening-whisper"
              style={{ opacity: whisperOp }}
              aria-hidden="true"
            >
              50% Jet Black Openness · Scroll to release the pigment currents
            </motion.div>
          )}

          <svg
            viewBox="0 0 1440 440"
            preserveAspectRatio="none"
            className="curr-flow-svg"
            aria-label="Interactive flowing diagram of Svanya brand colours in proportion"
          >
            <defs>
              <linearGradient id="curr-gold-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#9C7521" />
                <stop offset="28%" stopColor="#D4AF37" />
                <stop offset="50%" stopColor="#FFF3C4" />
                <stop offset="72%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#7C5C15" />
              </linearGradient>
            </defs>

            {/* 20% Forest Green #0B2E20 Seamless Wide Silk Tide */}
            <motion.g
              style={
                reduce
                  ? { opacity: dimIfOther('forest') }
                  : { opacity: forestOp, x: forestSlide }
              }
            >
              <g className="curr-wave-lane is-slow">
                <path
                  d={waves.forestRibbon}
                  fill={forest.hex}
                  fillOpacity={dimIfOther('forest')}
                  className="curr-stream-path"
                  onMouseEnter={() => setFocusId('forest')}
                  onMouseLeave={() => setFocusId(null)}
                  onClick={() => triggerCopy('forest', forest.name, forest.hex)}
                  data-cursor={`Copy ${forest.hex}`}
                />
              </g>
            </motion.g>

            {/* 10% Burgundy #390517 Seamless Reserve Undertow (half width of Forest) */}
            <motion.g
              style={
                reduce
                  ? { opacity: dimIfOther('burgundy') }
                  : { opacity: burgundyOp, x: burgundySlide }
              }
            >
              <g className="curr-wave-lane is-mid">
                <path
                  d={waves.burgundyRibbon}
                  fill={burgundy.hex}
                  fillOpacity={dimIfOther('burgundy')}
                  className="curr-stream-path"
                  onMouseEnter={() => setFocusId('burgundy')}
                  onMouseLeave={() => setFocusId(null)}
                  onClick={() => triggerCopy('burgundy', burgundy.name, burgundy.hex)}
                  data-cursor={`Copy ${burgundy.hex}`}
                />
              </g>
            </motion.g>

            {/* 5% Antique Gold #3E3A1D Patina Wake (half width of Burgundy) */}
            <motion.g
              style={
                reduce
                  ? { opacity: dimIfOther('antique') }
                  : { opacity: antiqueOp }
              }
            >
              <g className="curr-wave-lane is-fast">
                <path
                  d={waves.antiqueRibbon}
                  fill={antique.hex}
                  fillOpacity={dimIfOther('antique')}
                  className="curr-stream-path"
                  onMouseEnter={() => setFocusId('antique')}
                  onMouseLeave={() => setFocusId(null)}
                  onClick={() => triggerCopy('antique', antique.name, antique.hex)}
                  data-cursor={`Copy ${antique.hex}`}
                />
              </g>
            </motion.g>

            {/* 15% Champagne Gold #D4AF37 Lustre Hairline Threads — never a solid fill */}
            <motion.g
              style={
                reduce
                  ? { opacity: dimIfOther('champagne') }
                  : { opacity: goldThreadOp }
              }
            >
              <g className="curr-wave-lane is-slow">
                <path
                  d={waves.goldCrestTop}
                  fill="none"
                  stroke="url(#curr-gold-grad)"
                  strokeWidth={focusId === 'champagne' ? 3.2 : 1.75}
                  strokeOpacity={dimIfOther('champagne')}
                  vectorEffect="non-scaling-stroke"
                  className="curr-stream-path"
                  onMouseEnter={() => setFocusId('champagne')}
                  onMouseLeave={() => setFocusId(null)}
                  onClick={() => triggerCopy('champagne', champagne.name, champagne.hex)}
                  data-cursor={`Copy ${champagne.hex}`}
                />
              </g>
              <g className="curr-wave-lane is-mid">
                <path
                  d={waves.goldCrestMid}
                  fill="none"
                  stroke="url(#curr-gold-grad)"
                  strokeWidth={focusId === 'champagne' ? 2.8 : 1.35}
                  strokeOpacity={dimIfOther('champagne') * 0.88}
                  vectorEffect="non-scaling-stroke"
                  className="curr-stream-path"
                  onMouseEnter={() => setFocusId('champagne')}
                  onMouseLeave={() => setFocusId(null)}
                  onClick={() => triggerCopy('champagne', champagne.name, champagne.hex)}
                  data-cursor={`Copy ${champagne.hex}`}
                />
              </g>
              <g className="curr-wave-lane is-fast">
                <path
                  d={waves.goldCrestLow}
                  fill="none"
                  stroke="#E3C46A"
                  strokeWidth={focusId === 'champagne' ? 2.2 : 1.0}
                  strokeOpacity={dimIfOther('champagne') * 0.72}
                  vectorEffect="non-scaling-stroke"
                  className="curr-stream-path"
                  onMouseEnter={() => setFocusId('champagne')}
                  onMouseLeave={() => setFocusId(null)}
                  onClick={() => triggerCopy('champagne', champagne.name, champagne.hex)}
                  data-cursor={`Copy ${champagne.hex}`}
                />
              </g>
            </motion.g>
          </svg>

          {/* Pinned Unboxed Gold Marks & Warm White Specimen Proof riding cleanly over the flowing streams */}
          <motion.div
            className="curr-floating-proofs"
            style={reduce ? { opacity: 1 } : { opacity: sealOp }}
            aria-hidden="true"
          >
            <div className="curr-proof-arc">
              <div className="mask-el m-mark curr-foil-mark" />
            </div>

            <div className="curr-proof-center">
              <div className="curr-proof-seal">
                <div className="mask-el m-lockup curr-foil-mark" />
              </div>
              <span className="curr-proof-quote">
                “Warm White ink and Champagne foil stay clear as every house ground passes beneath.”
              </span>
            </div>

            <div className="curr-proof-word">
              <div className="mask-el m-word curr-foil-mark" />
            </div>
          </motion.div>
        </div>

        {/* BOTTOM BACKBONE BAR: Interactive 5-Current Pills + Warm White Ink + Live Craft Readout + Next CTA */}
        <motion.div
          className="curr-bottom-band"
          style={reduce ? { opacity: 1 } : { opacity: inkRowOp }}
        >
          {/* Active Focus Craft Rule */}
          <div className="curr-rule-spotlight">
            <span className="curr-rule-badge">
              {activeTone.pct === 'Ink' ? 'INK ONLY' : `${activeTone.pct}%`} · {activeTone.name} ·{' '}
              <b>{activeTone.hex}</b>
            </span>
            <p className="curr-rule-line">{activeTone.rule}</p>
          </div>

          <div className="curr-controls-row">
            {/* Interactive Flowing Stream Index */}
            <div className="curr-chip-list" role="group" aria-label="Svanya colour palette">
              {COLOUR_PROPORTIONS.map((c) => {
                const isActive = focusId === c.id
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`curr-chip ${isActive ? 'is-active' : ''}`}
                    onMouseEnter={() => setFocusId(c.id)}
                    onMouseLeave={() => setFocusId(null)}
                    onFocus={() => setFocusId(c.id)}
                    onBlur={() => setFocusId(null)}
                    onClick={() => triggerCopy(c.id, c.name, c.hex)}
                    data-cursor={`Copy ${c.hex}`}
                  >
                    <span
                      className={`curr-chip-dot ${c.id === 'champagne' ? 'is-foil' : ''}`}
                      style={c.id === 'champagne' ? undefined : { background: c.hex }}
                      aria-hidden="true"
                    />
                    <span className="curr-chip-pct">{c.pct}%</span>
                    <span className="curr-chip-name">{c.short}</span>
                    <span className="curr-chip-hex">{c.hex}</span>
                  </button>
                )
              })}

              {/* Warm White Ink-Only Chip */}
              <button
                type="button"
                className={`curr-chip is-ink ${focusId === 'warm-white' ? 'is-active' : ''}`}
                onMouseEnter={() => setFocusId('warm-white')}
                onMouseLeave={() => setFocusId(null)}
                onFocus={() => setFocusId('warm-white')}
                onBlur={() => setFocusId(null)}
                onClick={() => triggerCopy('warm-white', TYPE_ON_DARK.name, TYPE_ON_DARK.hex)}
                data-cursor={`Copy ${TYPE_ON_DARK.hex}`}
              >
                <span className="curr-chip-aa">Aa</span>
                <span className="curr-chip-name">{TYPE_ON_DARK.name}</span>
                <span className="curr-chip-hex">{TYPE_ON_DARK.hex}</span>
              </button>
            </div>

            {onNext && (
              <button
                type="button"
                className="stage-sun-next curr-next-btn"
                onClick={onNext}
                data-cursor="Next Act"
              >
                <span className="stage-cue-pin" />
                <span>Follow into Typography ↓</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
