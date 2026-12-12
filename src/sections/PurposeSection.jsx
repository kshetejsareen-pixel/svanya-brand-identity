import { useEffect, useRef, useState } from 'react'
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion'
import { useBeatProgress } from '../components/useBeatProgress.js'
import ChapterCrest from '../components/ChapterCrest.jsx'
import { CUSPED_DIAMOND_D } from '../components/PatternSystem.jsx'
import { GoldHairline } from '../components/MotionPrimitives.jsx'
import { STRATEGY_PILLARS } from '../data/brandData.js'
import { onStableResize, svhPx } from '../components/viewport.js'
import { useKeptInView, useRewind, useSceneDone } from '../components/sceneMemory.js'
import { useActStops } from '../components/useActStops.js'

/**
 * The one partial arc on the site: two open brackets that frame the words and turn slowly.
 * Drawn in screen pixels, not scene units, so they sit inside the screen on every shape of
 * viewport (the compass rings around them are clipped on narrow ones).
 *
 * An upright phone is too narrow for brackets at the sides, so there they sit above and below the
 * words instead, measured from the beat on screen so they can never cross the type.
 */
const CHORD = 96 // half the width of a phone bracket

function phoneCap(stage, beat) {
  const center = stage.querySelector('.purpose-stage-center')
  const frame = stage.querySelectorAll('.purpose-act-frame')[beat]
  const hud = stage.querySelector('.purpose-hud-top')
  const foot = stage.querySelector('.purpose-scroll-whisper')
  if (!center || !frame || !hud || !foot) return null
  const base = center.offsetTop + frame.offsetTop
  const last = frame.lastElementChild
  const top = base + frame.firstElementChild.offsetTop
  const bottom = base + last.offsetTop + last.offsetHeight
  // dir -1 sits above the words, +1 below; the curve's ends never reach back into them.
  const cap = (edge, limit, dir) => {
    const apex = dir < 0 ? Math.max(edge - 30, limit) : Math.min(edge + 30, limit)
    const drop = Math.min(24, (apex - edge) * dir - 4)
    return drop >= 6 ? { apex, drop, dir } : null
  }
  return [cap(top, hud.offsetTop + hud.offsetHeight + 8, -1), cap(bottom, foot.offsetTop - 10, 1)]
}

const capPath = (w, { apex, drop, dir }, out = 0) => {
  const R = (CHORD * CHORD + drop * drop) / (2 * drop)
  const y = apex - dir * drop + dir * out
  return `M ${w / 2 - CHORD} ${y.toFixed(1)} A ${R.toFixed(1)} ${R.toFixed(1)} 0 0 ${dir < 0 ? 1 : 0} ${w / 2 + CHORD} ${y.toFixed(1)}`
}

function PartialArcs({ rotate, scale, draw, beat }) {
  const ref = useRef(null)
  const [box, setBox] = useState({ w: 1440, h: 900, caps: null })
  useEffect(() => {
    let alive = true
    const read = () => {
      const stage = ref.current?.parentElement
      if (!alive || !stage) return
      const w = window.innerWidth
      const h = svhPx()
      setBox({ w, h, caps: w <= 760 && h > w ? phoneCap(stage, beat) : null })
    }
    read()
    document.fonts?.ready.then(read)
    const off = onStableResize(read)
    return () => {
      alive = false
      off()
    }
  }, [beat])
  const { w, h, caps } = box
  const R = Math.max(150, Math.min(354 * Math.max(w / 1040, h / 600), w / 2 - 20))
  const span = w < 720 ? 84 : 104
  const arc = (c) => {
    const a0 = ((c - span / 2) * Math.PI) / 180
    const a1 = ((c + span / 2) * Math.PI) / 180
    return `M ${(R * Math.cos(a0)).toFixed(1)} ${(R * Math.sin(a0)).toFixed(1)} A ${R.toFixed(1)} ${R.toFixed(1)} 0 0 1 ${(R * Math.cos(a1)).toFixed(1)} ${(R * Math.sin(a1)).toFixed(1)}`
  }
  const gold = { fill: 'none', stroke: 'rgba(236, 206, 126, 0.62)', strokeWidth: 1.6, strokeLinecap: 'round' }
  return (
    <svg
      ref={ref}
      className="purpose-partial-arcs"
      viewBox={caps ? `0 0 ${w} ${h}` : `${-w / 2} ${-h / 2} ${w} ${h}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      {caps ? (
        caps.map(
          (cap, i) =>
            cap && (
              <g key={i}>
                <motion.path
                  {...gold}
                  initial={false}
                  animate={{ d: capPath(w, cap) }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  style={{ pathLength: draw }}
                />
                {/* the outer dashed ring keeps turning from beat to beat */}
                <motion.path
                  {...gold}
                  className="purpose-cap-outer"
                  strokeWidth={0.9}
                  strokeDasharray="2 9"
                  initial={false}
                  animate={{ d: capPath(w, cap, 8), strokeDashoffset: beat * cap.dir * 33 }}
                  transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                />
              </g>
            ),
        )
      ) : (
        <motion.g style={{ rotate, scale }}>
          {[0, 180].map((c) => (
            <motion.path key={c} d={arc(c)} {...gold} style={{ pathLength: draw }} />
          ))}
        </motion.g>
      )}
    </svg>
  )
}

const HORIZON_STOPS = [
  { id: 'purpose', label: '01 · Purpose', frac: 0 },
  { id: 'mission', label: '02 · Mission', frac: 0.3 },
  { id: 'vision', label: '03 · Vision', frac: 0.6 },
  { id: 'promise', label: 'House Promise', frac: 0.9 },
]

/**
 * Scene 04 — Purpose, Mission & Vision ("The Expanding Horizon"):
 * Sticky 3-beat sculptural compass stage + House Promise finale.
 * Moves strictly from city roots -> live kitchen & bar craft -> coastal horizon
 * using pure GPU transforms and light crossfades without competing against Scene 05 photos.
 */
const STOP_AT = [0, 0.3, 0.6, 0.9]

export default function PurposeSection({ onNext }) {
  const trackRef = useRef(null)
  useActStops(trackRef, '.purpose-stop')
  const reduce = useReducedMotion()
  const [activeBeat, setActiveBeat] = useState(0)

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })

  // Each beat plays through once started: resting stops sit on the plateaus of b1..b4.
  const smoothProgress = useBeatProgress(scrollYProgress, [0, 0.44, 0.72, 1], {
    bounds: [0.15, 0.45, 0.75],
    follow: true,
    // Quick turns, so an act is on screen while you are still on its stretch of the scroll
    legTime: () => 0.9,
  })

  useMotionValueEvent(smoothProgress, 'change', (v) => {
    const next = v < 0.27 ? 0 : v < 0.59 ? 1 : v < 0.83 ? 2 : 3
    setActiveBeat((prev) => (prev === next ? prev : next))
  })

  // Staged like the Opening: the gold arc draws alone, the field wakes, then the words one at a
  // time, and the header last. Each later beat says itself the first time it is reached.
  const arrived = useKeptInView(trackRef, { margin: '-32% 0px -32% 0px' })
  const done = useSceneDone(trackRef)
  const [played, setPlayed] = useState(() => new Set())
  useEffect(() => {
    if (!arrived) return
    setPlayed((prev) => (prev.has(activeBeat) ? prev : new Set(prev).add(activeBeat)))
  }, [arrived, activeBeat])
  useRewind(() => setPlayed(new Set()))
  const act = (i) => `purpose-act-frame ${done || played.has(i) ? 'is-played' : ''}`
  const base = (i) => (done ? '-30s' : i === 0 ? '1.1s' : '0.15s')
  const d = (s) => ({ '--d': `${s}s` })

  const intro = useMotionValue(0)
  useEffect(() => {
    if (reduce || done) {
      intro.set(1)
      return undefined
    }
    if (!arrived) {
      intro.set(0)
      return undefined
    }
    const run = animate(intro, 1, { duration: 2.2, delay: 0.1, ease: [0.3, 0, 0.2, 1] })
    return () => run.stop()
  }, [arrived, done, reduce, intro])
  const arcDraw = useTransform(intro, [0, 0.62], [0, 1])
  const fieldIn = useTransform(intro, [0.3, 1], [0, 1])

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

  // Ambient light washes (Forest Sanctuary -> Live Kitchen Ember -> Coastal Champagne Horizon)
  const emeraldOp = useTransform(smoothProgress, [0, 0.34, 0.68, 1], [1, 0.85, 0.5, 0.45])
  const emberOp = useTransform(smoothProgress, [0, 0.25, 0.46, 0.68, 1], [0.08, 0.45, 1, 0.38, 0.28])
  const horizonWashOp = useTransform(smoothProgress, [0, 0.52, 0.74, 1], [0.06, 0.22, 0.92, 1])

  // Sculptural Horizon Compass geometry (rotates rings while keeping 2 o'clock open arc unrotated)
  // The rings hug the words: each beat has its own size, set from the measured text so the
  // gap stays a steady ~45px. They turn anticlockwise as Purpose gives way to Mission, then Vision.
  const STOPS = [0, 0.44, 0.72, 1]
  const ringRotate = useTransform(smoothProgress, STOPS, [0, -40, -80, -120])
  const innerRingRotate = useTransform(smoothProgress, STOPS, [0, -60, -120, -180])
  const compassScale = useTransform(smoothProgress, STOPS, [0.925, 0.79, 0.73, 0.88])
  const arcStrokeLen = useTransform(smoothProgress, [0, 0.2, 0.85, 1], [0.76, 0.92, 1, 1])
  const arcGroupOp = useTransform(smoothProgress, [0, 0.35, 0.78, 1], [0.24, 0.32, 0.42, 0.5])
  const openArcLen = useTransform([arcDraw, arcStrokeLen], ([i, l]) => i * l)
  const meridianLen = useTransform(smoothProgress, [0.04, 0.38, 0.78], [0.16, 0.52, 1])
  const coastalNodesOp = useTransform(smoothProgress, [0.56, 0.7, 0.92], [0, 0.9, 0.75])

  // Four overlapping editorial beats (Beat 01 immediately visible at scroll = 0)
  const b1Op = useTransform(smoothProgress, [0, 0.22, 0.31], [1, 1, 0])
  const b1Y = useTransform(smoothProgress, [0, 0.22, 0.31], [0, 0, -26])

  const b2Op = useTransform(smoothProgress, [0.24, 0.34, 0.54, 0.63], [0, 1, 1, 0])
  const b2Y = useTransform(smoothProgress, [0.24, 0.34, 0.54, 0.63], [26, 0, 0, -26])

  const b3Op = useTransform(smoothProgress, [0.56, 0.65, 0.78, 0.86], [0, 1, 1, 0])
  const b3Y = useTransform(smoothProgress, [0.56, 0.65, 0.78, 0.86], [26, 0, 0, -24])

  const b4Op = useTransform(smoothProgress, [0.8, 0.89, 1], [0, 1, 1])
  const b4Y = useTransform(smoothProgress, [0.8, 0.89, 1], [24, 0, 0])

  const pillar1 = STRATEGY_PILLARS[0]
  const pillar2 = STRATEGY_PILLARS[1]
  const pillar3 = STRATEGY_PILLARS[2]

  if (reduce) {
    return (
      <section id="purpose" ref={trackRef} className="chapter-section purpose-horizon-section is-reduced">
        <div className="purpose-wash-emerald" aria-hidden="true" />
        <div className="chapter-inner purpose-reduced-inner">
          <header className="purpose-reduced-head">
            <ChapterCrest label="Purpose · Mission · Vision" />
            <h2 className="display-h1" style={{ fontSize: 'clamp(38px, 5vw, 68px)', marginTop: 12 }}>
              Rooted in one city. <em className="gold-word">Built to travel.</em>
            </h2>
            <p className="lead-copy" style={{ marginTop: 14, maxWidth: '42em' }}>
              Twenty years of Hotel SVN Lake Palace hospitality, poured into Vizianagaram’s first modern Indian table.
            </p>
          </header>

          <div className="purpose-bands">
            <GoldHairline flush />
            {STRATEGY_PILLARS.map((p) => (
              <div key={p.id}>
                <article id={p.id} className={`purpose-band is-${p.key}`}>
                  <div className="purpose-band-left">
                    <span className="purpose-band-num">{p.num}</span>
                    <span className="purpose-band-word">{p.word}</span>
                    <div className="purpose-band-anchor">{p.anchor}</div>
                  </div>
                  <div className="purpose-band-title">
                    <h3>{p.titleLead} <em>{p.titleEm}</em></h3>
                  </div>
                  <div className="purpose-band-copy">
                    <p>{p.copy}</p>
                  </div>
                </article>
                <GoldHairline flush />
              </div>
            ))}
          </div>

          <div className="purpose-promise-finale">
            <GoldHairline ornament />
            <span className="eyebrow">The House Promise</span>
            <p className="purpose-promise-line">
              The kitchen <em>keeps its promise.</em>
            </p>
            <p className="purpose-promise-sub">
              Every flame tended, every pour balanced, every table held without hurry.
            </p>
            {onNext && (
              <div className="stage-next-row">
                <button type="button" className="stage-sun-next" onClick={onNext}>
                  <span className="stage-cue-pin" />
                  <span>Enter Design Thinking ↓</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id="purpose" ref={trackRef} data-glow-live className="chapter-section purpose-horizon-section">
      {/* One resting place per act: the browser's own snapping settles each swipe on the next one */}
      {STOP_AT.map((f) => (
        <i key={f} className="purpose-stop" style={{ top: `calc((100% - 100svh) * ${f})` }} aria-hidden="true" />
      ))}
      <div className="purpose-sticky-stage">
        {/* Scroll-Shifting Atmospheric Washes */}
        <motion.div
          className="purpose-wash-emerald"
          style={{ opacity: emeraldOp }}
          aria-hidden="true"
        />
        <motion.div
          className="purpose-wash-ember"
          style={{ opacity: emberOp }}
          aria-hidden="true"
        />
        <motion.div
          className="purpose-wash-horizon"
          style={{ opacity: horizonWashOp }}
          aria-hidden="true"
        />

        {/* Sculptural Expanding Horizon Compass SVG (Open 2 o'clock arc always unrotated) */}
        <motion.div
          className="purpose-compass-wrap"
          style={{ scale: compassScale }}
          aria-hidden="true"
        >
          <svg
            viewBox="-520 -300 1040 600"
            preserveAspectRatio="xMidYMid slice"
            className="purpose-compass-svg"
          >
            {/* Outer astrolabe meridian rings — gentle rotation */}
            <motion.g style={{ rotate: ringRotate, opacity: fieldIn }}>
              <circle
                cx="0"
                cy="0"
                r="386"
                fill="none"
                stroke="rgba(212, 175, 55, 0.14)"
                strokeWidth="0.9"
                strokeDasharray="2 12"
              />
            </motion.g>

            {/* Inner counter-rotating meridian arc ring */}
            <motion.g style={{ rotate: innerRingRotate, opacity: fieldIn }}>
              <circle
                cx="0"
                cy="0"
                r="322"
                fill="none"
                stroke="rgba(227, 196, 106, 0.12)"
                strokeWidth="0.8"
                strokeDasharray="64 28 18 28"
              />
            </motion.g>

            {/* Expanding coastal horizon axis extending outward through Beat 03 */}
            <g>
              <motion.line
                x1="-306"
                y1="0"
                x2="-560"
                y2="0"
                stroke="rgba(212, 175, 55, 0.24)"
                strokeWidth="0.85"
                style={{ pathLength: meridianLen }}
              />
              <motion.line
                x1="306"
                y1="0"
                x2="560"
                y2="0"
                stroke="rgba(212, 175, 55, 0.24)"
                strokeWidth="0.85"
                style={{ pathLength: meridianLen }}
              />
            </g>

            {/* Coastal Andhra Waypoint Ticks fading in for Vision */}
            <motion.g style={{ opacity: coastalNodesOp }}>
              {[-338, -420, -480, 338, 420, 480].map((wx) => (
                <g key={wx}>
                  <line
                    x1={wx}
                    y1="-8"
                    x2={wx}
                    y2="8"
                    stroke="rgba(227, 196, 106, 0.42)"
                    strokeWidth="0.9"
                  />
                  <circle
                    cx={wx}
                    cy="0"
                    r="2.4"
                    fill="#E3C46A"
                  />
                </g>
              ))}
            </motion.g>

            {/* Sacred Svanya Open Arc (open strictly at 2 o'clock, unrotated) */}
            <motion.g style={{ opacity: arcGroupOp }}>
              <motion.path
                d="M 289.82 10.12 A 290 290 0 1 1 201.45 -208.61"
                fill="none"
                stroke="rgba(227, 196, 106, 0.72)"
                strokeWidth="1.6"
                strokeLinecap="round"
                style={{ pathLength: openArcLen }}
              />
              <motion.path
                d="M 275.83 9.63 A 276 276 0 1 1 191.73 -198.54"
                fill="none"
                stroke="rgba(212, 175, 55, 0.34)"
                strokeWidth="0.8"
                strokeLinecap="round"
                style={{ pathLength: openArcLen }}
              />
            </motion.g>
          </svg>
        </motion.div>

        <PartialArcs rotate={ringRotate} scale={compassScale} draw={arcDraw} beat={activeBeat} />

        {/* Top Edge Vignette */}
        <div className="purpose-top-vignette" aria-hidden="true" />

        {/* Top HUD Crest & Interactive 4-Stop Horizon Meter */}
        <div className="purpose-hud-top">
          <div className="purpose-crest-group">
            <ChapterCrest label="Purpose · Mission · Vision" />
            <span className="purpose-heritage-line">
              Twenty years of Hotel SVN Lake Palace hospitality
            </span>
          </div>

          <div className="purpose-beat-nav" role="tablist" aria-label="Purpose chapters">
            {HORIZON_STOPS.map((stop, idx) => {
              const isOn = activeBeat === idx
              return (
                <button
                  key={stop.id}
                  type="button"
                  role="tab"
                  aria-selected={isOn}
                  className={`purpose-beat-btn ${isOn ? 'is-active' : ''}`}
                  onClick={() => jumpToBeat(stop.frac)}
                >
                  {stop.label}
                </button>
              )
            })}
            <div className="purpose-beat-track" aria-hidden="true">
              <motion.div
                className="purpose-beat-fill"
                style={{ scaleX: smoothProgress }}
              />
            </div>
          </div>
        </div>

        {/* Center Monolithic Monograph Stage */}
        <div className="purpose-stage-center">
          {/* BEAT 01 · PURPOSE */}
          <motion.article
            id={pillar1.id}
            className={act(0)}
            style={{
              '--base': base(0),
              opacity: b1Op,
              y: b1Y,
              pointerEvents: activeBeat === 0 ? 'auto' : 'none',
            }}
          >
            <div className="purpose-act-meta p4" style={d(0)}>
              <span className="purpose-act-num">{pillar1.num}</span>
              <span className="purpose-act-word">{pillar1.word}</span>
            </div>
            <h2 className="purpose-act-headline">
              <span className="p4" style={d(0.2)}>Rooted in one city.</span>{' '}
              <em className="gold-word p4" style={d(0.5)}>{pillar1.titleLead} {pillar1.titleEm}</em>
            </h2>
            <p className="purpose-act-copy p4" style={d(0.85)}>
              {pillar1.copy} Carrying two decades of Hotel SVN Lake Palace hospitality into Vizianagaram’s first modern Indian table.
            </p>
            <div className="purpose-act-anchor p4" style={d(1.25)}>{pillar1.anchor}</div>
          </motion.article>

          {/* BEAT 02 · MISSION */}
          <motion.article
            id={pillar2.id}
            className={act(1)}
            style={{
              '--base': base(1),
              opacity: b2Op,
              y: b2Y,
              pointerEvents: activeBeat === 1 ? 'auto' : 'none',
            }}
          >
            <div className="purpose-act-meta p4" style={d(0)}>
              <span className="purpose-act-num">{pillar2.num}</span>
              <span className="purpose-act-word">{pillar2.word}</span>
            </div>
            <h2 className="purpose-act-headline">
              <span className="p4" style={d(0.2)}>{pillar2.titleLead}</span>{' '}
              <em className="gold-word p4" style={d(0.5)}>{pillar2.titleEm}</em>
            </h2>
            <p className="purpose-act-copy p4" style={d(0.85)}>{pillar2.copy}</p>
            <div className="purpose-act-anchor p4" style={d(1.25)}>{pillar2.anchor}</div>
          </motion.article>

          {/* BEAT 03 · VISION */}
          <motion.article
            id={pillar3.id}
            className={act(2)}
            style={{
              '--base': base(2),
              opacity: b3Op,
              y: b3Y,
              pointerEvents: activeBeat === 2 ? 'auto' : 'none',
            }}
          >
            <div className="purpose-act-meta p4" style={d(0)}>
              <span className="purpose-act-num">{pillar3.num}</span>
              <span className="purpose-act-word">{pillar3.word}</span>
            </div>
            <h2 className="purpose-act-headline">
              <span className="p4" style={d(0.2)}>{pillar3.titleLead}</span>{' '}
              <em className="gold-word p4" style={d(0.5)}>{pillar3.titleEm}</em>
            </h2>
            <p className="purpose-act-copy p4" style={d(0.85)}>{pillar3.copy}</p>
            <div className="purpose-act-anchor p4" style={d(1.25)}>{pillar3.anchor}</div>
          </motion.article>

          {/* BEAT 04 · THE HOUSE PROMISE */}
          <motion.div
            className={`${act(3)} is-promise`}
            style={{
              '--base': base(3),
              opacity: b4Op,
              y: b4Y,
              pointerEvents: activeBeat === 3 ? 'auto' : 'none',
            }}
          >
            <div className="purpose-promise-star p4" style={d(0)} aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 100 100">
                <path
                  d={CUSPED_DIAMOND_D}
                  fill="rgba(4, 6, 5, 0.9)"
                  stroke="#E3C46A"
                  strokeWidth="5"
                />
              </svg>
            </div>
            <span className="eyebrow p4" style={{ marginBottom: 12, ...d(0.25) }}>The House Promise</span>
            <h2 className="purpose-promise-headline">
              <span className="p4" style={d(0.5)}>The kitchen</span>{' '}
              <em className="gold-word p4" style={d(0.9)}>keeps its promise.</em>
            </h2>
            <p className="purpose-act-copy p4" style={{ marginTop: 18, ...d(1.3) }}>
              Every flame tended, every pour balanced, every table held without hurry.
            </p>
            {onNext && (
              <div className="purpose-promise-cta-wrap p4" style={d(1.7)}>
                <button
                  type="button"
                  className="stage-sun-next"
                  onClick={onNext}
                  data-cursor="Next Act"
                >
                  <span className="stage-cue-pin" />
                  <span>Enter Design Thinking ↓</span>
                </button>
              </div>
            )}
          </motion.div>
        </div>

        {/* Quiet Scroll Hint on Early Beats */}
        <div
          className={`purpose-scroll-whisper ${activeBeat === 3 ? 'is-hidden' : ''}`}
          aria-hidden="true"
        >
          <span className="purpose-whisper-text">Scroll to cross Purpose → Mission → Vision</span>
        </div>
      </div>
    </section>
  )
}
