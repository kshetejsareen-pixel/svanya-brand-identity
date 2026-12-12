import { useEffect, useMemo, useRef, useState } from 'react'
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import { COLOUR_PROPORTIONS, TYPE_ON_DARK } from '../data/brandData.js'
import { useKeptInView } from '../components/sceneMemory.js'

// The plates load one after another as the scene opens (time-based, 0 → 1); each hex chip follows its plate.
const PILL_WINDOWS = {
  black: [0, 0.24],
  forest: [0.15, 0.39],
  champagne: [0.3, 0.54],
  burgundy: [0.45, 0.69],
  antique: [0.6, 0.84],
}
const CHIP_LAG = 0.12

// The pointer becomes the Svanya lockup over the plates; on every plate it takes the ink that pairs with it.
const PAIRINGS = [
  { ink: 'gold', label: 'Champagne foil on Jet Black' },
  { ink: 'white', label: 'Warm White on Forest Green' },
  { ink: 'black', label: 'Jet Black on Champagne foil' },
  { ink: 'gold', label: 'Champagne foil on Burgundy' },
  { ink: 'white', label: 'Warm White on Antique Gold' },
]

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
 * A soft pool of one plate's own colour behind the row. It brightens as the pointer's logo crosses that plate,
 * so the whole stage seems to be lit by the colour under it.
 */
function PlateHalo({ hex, centre, pitch, logoX, logoOp }) {
  const op = useTransform([logoX, logoOp], ([x, o]) => 0.16 + o * 0.62 * Math.max(0, 1 - Math.abs(x - centre) / (pitch * 1.15)))
  return <motion.span className="pf-halo" style={{ left: centre, background: `radial-gradient(closest-side, ${hex}, transparent)`, opacity: op }} />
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
        {/* Hover is read from this still layer, so a plate lifting cannot slip out from under the pointer */}
        <motion.div className="pf-rise" style={rise} onMouseEnter={onFocus} onMouseLeave={onBlur}>
          <button
            type="button"
            className={`pf-pill ${isFoil ? 'is-foil' : ''}`}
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
  const [focusId, setFocusId] = useState(null)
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
    return COLOUR_PROPORTIONS.find((c) => c.id === focusId) || black
  }, [focusId, black])

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })

  // Smoothed scroll position, for the foil sweep across the Champagne plate
  const travel = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.6 })

  // The plates load one after another as soon as the scene is on screen.
  const enter = useMotionValue(0)
  const inView = useKeptInView(stageRef, { amount: 0.55 })
  // Ambient motion only runs while the scene is actually on screen
  const live = useInView(stageRef, { amount: 0.05 })
  useEffect(() => {
    if (!inView) {
      enter.set(0)
      return undefined
    }
    const c = animate(enter, 1, { duration: 3.4, ease: [0.22, 0.61, 0.36, 1] })
    return () => c.stop()
  }, [inView, enter])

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

  // The pointer trick needs a real pointer; touch screens keep two still logos on the plates instead
  const [fine, setFine] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)')
    const on = () => setFine(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  const pointerLogo = fine && !flat

  const logoX = useMotionValue(0)
  const over = useMotionValue(0)
  const logoOp = useSpring(over, { stiffness: 500, damping: 42 })
  const inkRowOp = useTransform(enter, [0.5, 1], [0.35, 1])

  // Over a plate the pointer turns into the lockup; anywhere else it is the ordinary pointer again.
  useEffect(() => {
    const row = stageRef.current && stageRef.current.querySelector('.pf-stage')
    if (!row || !pointerLogo || !live) return undefined
    const root = document.documentElement
    const pills = [...row.querySelectorAll('.pf-pill')]
    let px = -1
    let py = -1
    let raf = 0
    // Every plate holds its own copy of the lockup, placed under the pointer. The plate's own shape
    // trims it, and the plate above covers it, so it follows their edges as they lift and breathe.
    const paint = () => {
      pills.forEach((pill) => {
        const r = pill.getBoundingClientRect()
        pill.style.setProperty('--lx', `${(px - r.left - pill.clientLeft).toFixed(1)}px`)
        pill.style.setProperty('--ly', `${(py - r.top - pill.clientTop).toFixed(1)}px`)
      })
      raf = requestAnimationFrame(paint)
    }
    const show = (on) => {
      root.classList.toggle('logo-pointer', on)
      over.set(on ? 1 : 0)
      if (on && !raf) paint()
      else if (!on && raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }
    const follow = (target) => {
      const inside = Boolean(target && target.closest && target.closest('.pf-rise')) && row.contains(target)
      if (inside) logoX.set(px - row.getBoundingClientRect().left)
      show(inside)
    }
    const onMove = (e) => {
      if (e.pointerType === 'touch') return
      px = e.clientX
      py = e.clientY
      follow(e.target)
    }
    // The plates can slide under a still pointer
    const onScroll = () => {
      if (px >= 0) follow(document.elementFromPoint(px, py))
    }
    const onLeave = () => show(false)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    root.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
      root.removeEventListener('pointerleave', onLeave)
      show(false)
    }
  }, [pointerLogo, live, logoX, over])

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
      const width = Math.max(110, Math.min(320, (lefts[1] - lefts[0]) * 1.15, slotH - 24))
      row.style.setProperty('--mark-w', `${width}px`)
      setGeo({ lefts, centres })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(row)
    return () => ro.disconnect()
  }, [flat])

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

  const hovered = COLOUR_PROPORTIONS.findIndex((c) => c.id === focusId)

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
                lit={focusId === c.id}
                onFocus={() => setFocusId(c.id)}
                onBlur={() => setFocusId(null)}
                onPick={() => triggerCopy(c.id, c.name, c.hex)}
              >
                {pointerLogo && (
                  <span className="pf-cursor-mark" aria-hidden="true">
                    <span className={`mask-el m-lockup pf-ink is-${PAIRINGS[i].ink}`} />
                  </span>
                )}
                {!pointerLogo && c.id === 'black' && (
                  <span className="pf-logo is-lockup" aria-hidden="true">
                    <span className="mask-el m-lockup curr-foil-mark" />
                  </span>
                )}
                {!pointerLogo && c.id === 'forest' && (
                  <span className="pf-logo is-arc" aria-hidden="true">
                    <span className="mask-el m-mark curr-foil-mark" />
                  </span>
                )}
              </PillColumn>
            ))}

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
              {pointerLogo && hovered >= 0 ? `${PAIRINGS[hovered].label} — ` : ''}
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
