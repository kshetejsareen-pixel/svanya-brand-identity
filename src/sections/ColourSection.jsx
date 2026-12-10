import { useEffect, useMemo, useRef, useState } from 'react'
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import { COLOUR_PROPORTIONS, TYPE_ON_DARK } from '../data/brandData.js'

const FLOW_BEATS = [
  { id: 'palette', label: 'I · The Palette', frac: 0.02 },
  { id: 'pairings', label: 'II · Pairings', frac: 0.2 },
]

// The plates load one after another as the scene opens (time-based, 0 → 1); each hex chip follows its plate.
const PILL_WINDOWS = {
  black: [0, 0.24],
  forest: [0.15, 0.39],
  champagne: [0.3, 0.54],
  burgundy: [0.45, 0.69],
  antique: [0.6, 0.84],
}
const CHIP_LAG = 0.12

// The Svanya lockup travels left to right; on every plate it takes the ink that pairs with it.
const PAIRINGS = [
  { ink: 'gold', label: 'Champagne foil on Jet Black' },
  { ink: 'white', label: 'Warm White on Forest Green' },
  { ink: 'black', label: 'Jet Black on Champagne foil' },
  { ink: 'gold', label: 'Champagne foil on Burgundy' },
  { ink: 'white', label: 'Warm White on Antique Gold' },
]
// The logo's journey is tied to the scroll position and never rests: it starts over the first plate at T0
// and reaches the last plate at T1, in one continuous glide.
const T0 = 0.12
const T1 = 0.94

// Ambient background: gold dust motes drifting up, fixed values so they never jump on re-render.
const DUST = Array.from({ length: 26 }, (_, i) => {
  const r = (n) => {
    const v = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453
    return v - Math.floor(v)
  }
  return {
    id: i,
    x: Math.round(r(1) * 100),
    size: 1.5 + r(2) * 2.6,
    dur: 16 + r(3) * 18,
    delay: -r(4) * 30,
    drift: Math.round((r(5) - 0.5) * 90),
    glow: 0.35 + r(6) * 0.5,
  }
})

// Each plate's glow is a lifted version of its colour, so even Jet Black can throw light.
const HALO_HEX = { black: '#4a4a4a', forest: '#1c6b4b', champagne: '#d4af37', burgundy: '#8a1239', antique: '#7a6e2c' }

/**
 * A soft pool of one plate's own colour behind the row. It brightens as the logo passes over that plate,
 * so the whole stage seems to be lit by the colour the logo is crossing.
 */
function PlateHalo({ hex, centre, pitch, logoX, logoOp }) {
  const op = useTransform([logoX, logoOp], ([x, o]) => 0.16 + o * 0.62 * Math.max(0, 1 - Math.abs(x - centre) / (pitch * 1.15)))
  return <motion.span className="pf-halo" style={{ left: centre, background: `radial-gradient(closest-side, ${hex}, transparent)`, opacity: op }} />
}

/**
 * One copy of the travelling lockup, cropped to a single plate's visible face and inked for that plate.
 * Stacked side by side, the copies read as one logo whose colour changes exactly where it crosses
 * from one plate onto the next.
 */
function TravelClip({ ink, left, width, logoX, markW, scale }) {
  const x = useTransform(logoX, (v) => v - left)
  return (
    <div className="pf-clip" style={{ left, width }}>
      <motion.div className="pf-travel-mark" style={{ x, scale, width: markW, marginLeft: -markW / 2 }}>
        <span className={`mask-el m-lockup pf-ink is-${ink}`} />
      </motion.div>
    </div>
  )
}

/**
 * One overlapping pill and the hex chip beneath it. Later pills sit on top of earlier ones and cast
 * a soft shadow back across them, so the row reads as a fan of lacquered plates.
 */
function PillColumn({ colour, index, progress, sheenProgress, flat, dim, lit, onFocus, onBlur, onPick, children }) {
  const [a, b] = PILL_WINDOWS[colour.id]
  const isFoil = colour.id === 'champagne'
  const colOp = useTransform(progress, [a, b], [0, 1])
  const colY = useTransform(progress, [a, b], [64, 0])
  const colScale = useTransform(progress, [a, b], [0.94, 1])
  const chipOp = useTransform(progress, [a + CHIP_LAG, b + CHIP_LAG], [0, 1])
  const chipScale = useTransform(progress, [a + CHIP_LAG, b + CHIP_LAG], [0.55, 1])
  const sheenX = useTransform(sheenProgress, [0.42, 0.64], ['-130%', '130%'])

  const rise = flat ? { opacity: 1, y: 0, scale: 1 } : { opacity: colOp, y: colY, scale: colScale }

  return (
    <div
      className={`pf-col is-${colour.id} ${dim ? 'is-dim' : ''} ${lit ? 'is-lit' : ''}`}
      style={{ '--i': index, zIndex: index + 1 }}
    >
      <div className="pf-slot">
        <span className="pf-ghost" aria-hidden="true" />
        <motion.div className="pf-rise" style={rise}>
          <button
            type="button"
            className={`pf-pill ${isFoil ? 'is-foil' : ''}`}
            onMouseEnter={onFocus}
            onMouseLeave={onBlur}
            onFocus={onFocus}
            onBlur={onBlur}
            onClick={onPick}
            aria-label={`${colour.name} ${colour.hex}, ${colour.pct} percent. Copy hex.`}
            data-cursor={`Copy ${colour.hex}`}
          >
            {isFoil && (
              <motion.span
                className="pf-sheen"
                aria-hidden="true"
                style={flat ? { x: '10%' } : { x: sheenX }}
              />
            )}
            {children}
          </button>
        </motion.div>
      </div>
      <motion.div
        className="pf-chip-wrap"
        style={flat ? { opacity: 1, scale: 1 } : { opacity: chipOp, scale: chipScale }}
        aria-hidden="true"
      >
        <span
          className={`pf-chip ${isFoil ? 'is-foil' : ''}`}
          style={isFoil ? undefined : { background: colour.hex }}
        >
          {colour.hex}
        </span>
        <span className="pf-chip-label">
          <b>{colour.pct}%</b>
          {colour.short}
        </span>
      </motion.div>
    </div>
  )
}

/**
 * Scene 07 — Colour & Light ("The Palette" → "Pairings"):
 * Overlapping lacquer plates whose widths are the real proportions (50 / 20 / 15 / 10 / 5),
 * with a hex chip under each. Champagne Gold is foil, never a flat block.
 */
export default function ColourSection({ onCopy, onNext }) {
  const trackRef = useRef(null)
  const stageRef = useRef(null)
  const reduce = useReducedMotion()
  const [activeBeat, setActiveBeat] = useState(0)
  const [focusId, setFocusId] = useState(null)
  const [pairIdx, setPairIdx] = useState(0)
  const travelRef = useRef({ centres: [], lefts: [], width: 0 })
  const [geo, setGeo] = useState(null)

  const black = COLOUR_PROPORTIONS[0] // 50% Jet Black #000000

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
    const shownId = focusId || (activeBeat === 1 ? COLOUR_PROPORTIONS[pairIdx].id : null)
    return COLOUR_PROPORTIONS.find((c) => c.id === shownId) || black
  }, [focusId, black, activeBeat, pairIdx])

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })

  // The logo's journey follows the scroll itself. A soft spring smooths it, so it keeps pace with the
  // wheel or finger: quick scrolling sends it racing across, slow scrolling lets it drift.
  const travel = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.6 })

  // The plates load one after another as soon as the scene is on screen.
  const enter = useMotionValue(0)
  const inView = useInView(stageRef, { amount: 0.55, once: true })
  // Ambient motion only runs while the scene is actually on screen
  const live = useInView(stageRef, { amount: 0.05 })
  useEffect(() => {
    if (!inView) return undefined
    const c = animate(enter, 1, { duration: 3.4, ease: [0.22, 0.61, 0.36, 1] })
    return () => c.stop()
  }, [inView, enter])

  // Place the logo for a scroll position: one continuous glide from the first plate to the last.
  const place = (p) => {
    setActiveBeat((prev) => {
      const next = p < 0.1 ? 0 : 1
      return prev === next ? prev : next
    })
    const { centres, lefts } = travelRef.current
    if (centres.length !== 5) return
    const u = Math.max(0, Math.min(1, (p - T0) / (T1 - T0)))
    const x = centres[0] + (centres[4] - centres[0]) * u
    logoX.set(x)
    let idx = 0
    for (let i = 4; i >= 0; i -= 1) {
      if (x >= lefts[i]) {
        idx = i
        break
      }
    }
    setPairIdx((prev) => (prev === idx ? prev : idx))
  }
  const placeRef = useRef(place)
  placeRef.current = place
  useMotionValueEvent(travel, 'change', (p) => placeRef.current(p))

  // On phones the scene is a plain page (no pinned scroll), so show every plate at rest.
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 960px)')
    const on = () => setCompact(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  const flat = reduce || compact

  const logoX = useMotionValue(0)
  const logoOp = useTransform(travel, [0.04, 0.1], [0, 1])
  const logoScale = useTransform(travel, [0.04, 0.1], [0.92, 1])
  const inkRowOp = useTransform(enter, [0.5, 1], [0.35, 1])

  // Where each plate's visible face is centred, measured from the live layout so it follows resizes.
  useEffect(() => {
    const stageEl = stageRef.current
    const row = stageEl && stageEl.querySelector('.pf-stage')
    if (!row || flat) return undefined
    const measure = () => {
      const base = row.getBoundingClientRect()
      const cols = [...row.querySelectorAll('.pf-col')]
      const lefts = cols.map((c) => c.getBoundingClientRect().left - base.left)
      const rights = cols.map((c) => c.getBoundingClientRect().right - base.left)
      const centres = cols.map((_, i) => (i < cols.length - 1 ? (lefts[i] + lefts[i + 1]) / 2 : (lefts[i] + rights[i]) / 2))
      const slot = row.querySelector('.pf-slot')
      const slotH = slot ? slot.getBoundingClientRect().height : 0
      // The lockup must fit inside a plate, so it shrinks with the plate's height too.
      const width = Math.max(72, Math.min(250, (lefts[1] - lefts[0]) * 0.84, slotH - 56))
      travelRef.current = { centres, lefts, width }
      row.style.setProperty('--travel-h', `${slotH}px`)
      setGeo({ lefts, rights, centres, width })
      placeRef.current(travel.get())
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(row)
    return () => ro.disconnect()
  }, [flat, travel])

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

  return (
    <section
      id="colour"
      ref={trackRef}
      className={`chapter-section curr-section ${reduce ? 'is-reduced' : ''}`}
    >
      <div ref={stageRef} className="curr-sticky-stage">
        {/* Matte surface pointer aura — kept subtle so pigment currents stay velvety flat */}
        <div className="curr-sconce-aura" aria-hidden="true" />

        {/* Living background: drifting colour pools, a slow light sweep and rising gold dust */}
        <div className={`pf-ambient ${live ? '' : 'is-paused'}`} aria-hidden="true">
          <span className="pf-orb is-forest" />
          <span className="pf-orb is-burgundy" />
          <span className="pf-orb is-gold" />
          <span className="pf-sweep" />
          {DUST.map((d) => (
            <i
              key={d.id}
              className="pf-dust"
              style={{
                '--x': `${d.x}%`,
                '--s': `${d.size}px`,
                '--d': `${d.dur}s`,
                '--dl': `${d.delay}s`,
                '--dx': `${d.drift}px`,
                '--g': d.glow,
              }}
            />
          ))}
        </div>

        {/* TOP HUD & TYPOGRAPHY */}
        <div className="curr-hud-row">
          <div className="curr-head-left">
            <ChapterCrest label="Colour & Light · The Palette" />
            <h2 className="curr-headline">
              <em className="gold-word">Five colours shape every surface.</em>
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
                  style={reduce ? { scaleX: 1 } : { scaleX: travel }}
                />
              </div>
            </div>
            <p className="curr-lead">
              Hover or click any plate to isolate its craft rule and copy its hex.
            </p>
          </div>
        </div>

        {/* CENTER STAGE: overlapping lacquer plates in true proportion, hex chips beneath */}
        <div className="curr-flow-stage">
          <div className="pf-stage" role="group" aria-label="Svanya brand colours in proportion">
            {!flat && geo && (
              <div className="pf-halos" aria-hidden="true">
                {COLOUR_PROPORTIONS.map((c, i) => (
                  <PlateHalo
                    key={c.id}
                    hex={HALO_HEX[c.id]}
                    centre={geo.centres[i]}
                    pitch={geo.lefts[1] - geo.lefts[0]}
                    logoX={logoX}
                    logoOp={logoOp}
                  />
                ))}
              </div>
            )}
            {COLOUR_PROPORTIONS.map((c, i) => (
              <PillColumn
                key={c.id}
                colour={c}
                index={i}
                progress={enter}
                sheenProgress={travel}
                flat={flat}
                dim={focusId && focusId !== c.id}
                lit={activeBeat === 1 && pairIdx === i}
                onFocus={() => setFocusId(c.id)}
                onBlur={() => setFocusId(null)}
                onPick={() => triggerCopy(c.id, c.name, c.hex)}
              >
                {flat && c.id === 'black' && (
                  <motion.span
                    className="pf-logo is-lockup"
                    aria-hidden="true"
                    style={flat ? { opacity: 1, scale: 1 } : { opacity: logoOp, scale: logoScale }}
                  >
                    <span className="mask-el m-lockup curr-foil-mark" />
                  </motion.span>
                )}
                {flat && c.id === 'forest' && (
                  <motion.span
                    className="pf-logo is-arc"
                    aria-hidden="true"
                    style={flat ? { opacity: 1, scale: 1 } : { opacity: logoOp, scale: logoScale }}
                  >
                    <span className="mask-el m-mark curr-foil-mark" />
                  </motion.span>
                )}
              </PillColumn>
            ))}

            {/* One lockup that follows the scroll across the plates; each plate shows its own slice, in its own ink */}
            {!flat && geo && (
              <motion.div className="pf-travel" aria-hidden="true" style={{ opacity: logoOp }}>
                {PAIRINGS.map((pr, i) => (
                  <TravelClip
                    key={pr.label}
                    ink={pr.ink}
                    left={geo.lefts[i]}
                    width={(i < 4 ? geo.lefts[i + 1] : geo.rights[i]) - geo.lefts[i]}
                    logoX={logoX}
                    markW={geo.width}
                    scale={logoScale}
                  />
                ))}
              </motion.div>
            )}
          </div>

          {/* Phones: the plates are too narrow for their own chips, so the chips sit in one even row */}
          <div className="pf-legend" aria-hidden="true">
            {COLOUR_PROPORTIONS.map((c) => (
              <span className="pf-legend-item" key={c.id}>
                <span
                  className={`pf-chip ${c.id === 'champagne' ? 'is-foil' : ''}`}
                  style={c.id === 'champagne' ? undefined : { background: c.hex }}
                >
                  {c.hex}
                </span>
                <span className="pf-chip-label">
                  <b>{c.pct}%</b>
                  {c.short}
                </span>
              </span>
            ))}
          </div>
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
            <p className="curr-rule-line">
              {!focusId && activeBeat === 1 ? `${PAIRINGS[pairIdx].label} — ` : ''}
              {activeTone.rule}
            </p>
          </div>

          <div className="curr-controls-row">
            <div className="curr-chip-list" role="group" aria-label="Type ink">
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
