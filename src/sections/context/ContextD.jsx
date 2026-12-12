import { useEffect, useId, useMemo, useRef } from 'react'
import {
  animate,
  easeInOut,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion'
import { useBeatProgress } from '../../components/useBeatProgress.js'
import SceneAmbient from '../../components/SceneAmbient.jsx'
import ChapterCrest from '../../components/ChapterCrest.jsx'
import { CUSPED_DIAMOND_D } from '../../components/PatternSystem.jsx'
import { useFoilSync } from '../../components/foilSync.js'
import { useKeptInView, useRewind } from '../../components/sceneMemory.js'
import { useActStops } from '../../components/useActStops.js'

const ALIGNED_SURFACE_SWATCHES = [
  {
    id: 'jet-black',
    name: 'Jet Black',
    pct: '50%',
    hex: '#000000',
    source: 'Dark Wood Walls',
    desc: 'Picked from the dark grooved wood framing the entrance and dining walls.',
    img: './img/thumbs/r-lobby.webp',
    cropPos: '18% 40%',
  },
  {
    id: 'forest-green',
    name: 'Forest Green',
    pct: '20%',
    hex: '#0B2E20',
    source: 'Green Dining Chairs',
    desc: 'Picked from the rich green velvet upholstery across the seating.',
    img: './img/thumbs/r-brass.webp',
    cropPos: '74% 72%',
  },
  {
    id: 'champagne-gold',
    name: 'Champagne Gold',
    pct: '15%',
    hex: 'var(--metal)',
    source: 'Brass Ceiling & Screens',
    desc: 'Picked from the brushed gold tiles overhead and pierced screens.',
    img: './img/thumbs/r-brass.webp',
    cropPos: '36% 27%',
  },
  {
    id: 'burgundy',
    name: 'Burgundy',
    pct: '10%',
    hex: '#390517',
    source: 'Wine Seating & Wall Discs',
    desc: 'Picked from the deep red chairs and circular wall artwork.',
    img: './img/thumbs/r-pdr.webp',
    cropPos: '42% 66%',
  },
  {
    id: 'antique-gold',
    name: 'Antique Gold',
    pct: '5%',
    hex: '#3E3A1D',
    source: 'Warm Bronze Pillars',
    desc: 'Picked from the aged bronze edges wrapping the tall dining pillars.',
    img: './img/thumbs/r-seat2.webp',
    cropPos: '19% 42%',
  },
]

function GrillToStarOverlay({
  soloPathLen,
  soloOp,
  patternScale,
  maskScaleX,
  maskScaleY,
  rowsOp,
  growP,
  reduce,
}) {
  const clipId = `cxd-grill-clip-${useId().replace(/:/g, '')}`
  const colW = 99.7
  const rowH = 126

  // Matches r-grill-closeup.jpg center square & middle joint connectors:
  // translated by (-50.4, -63): left joint sits at -50.4 (x=557.5px), right joint at +49.3 (x=784px),
  // and both vertical connector ends (y=49.8..76.6 -> -13.2..+13.6) stay inside the 345..413px brass caps.
  const fretworkBandD =
    'M13.75 26.9L85.95 26.9L85.95 99.1L13.75 99.1Z' +
    'M0 63H13.75M85.95 63H99.7' +
    'M0 49.8L0 76.6M99.7 49.8L99.7 76.6' +
    'M49.85 26.9A36.1 36.1 0 0 1 13.75 63' +
    'M85.95 63A36.1 36.1 0 0 1 49.85 26.9' +
    'M49.85 99.1A36.1 36.1 0 0 1 85.95 63' +
    'M13.75 63A36.1 36.1 0 0 1 49.85 99.1'

  // The square frame and the four arcs are drawn apart. The arcs ARE the star, so the frame can
  // dissolve and leave it standing: no crossfade, nothing dimmed on the way.
  const frameD =
    'M13.75 26.9L85.95 26.9L85.95 99.1L13.75 99.1Z' + 'M0 63H13.75M85.95 63H99.7' + 'M0 49.8L0 76.6M99.7 49.8L99.7 76.6'
  const arcsD =
    'M49.85 26.9A36.1 36.1 0 0 1 13.75 63' +
    'M85.95 63A36.1 36.1 0 0 1 49.85 26.9' +
    'M49.85 99.1A36.1 36.1 0 0 1 85.95 63' +
    'M13.75 63A36.1 36.1 0 0 1 49.85 99.1'
  // Each cell: the square frame collapses toward its centre while the star blooms out from it.
  // The grid is cut into rings of whole cells around the centre; each ring runs the same bloom a
  // little later than the one inside it, so the stars open outward from the middle.
  // Driven by attribute (not CSS) so Safari redraws the pattern tiles.
  const RINGS = 7
  const RING_DELAY = 0.085
  const frameRefs = useRef([])
  const arcsRefs = useRef([])
  const starRefs = useRef([])
  const clipRef = useRef(null)
  const CX = 49.85
  const CY = 63
  // Only the cells that can ever be on screen. Drawing them directly (instead of tiled patterns behind
  // stacked masks) matters: iOS Safari allocates a full-resolution buffer per mask and runs out of memory.
  const cells = useMemo(() => {
    const out = []
    for (let i = -5; i <= 5; i++) {
      for (let j = -2; j <= 2; j++) {
        const d = Math.hypot(i, j * (rowH / colW))
        out.push({ key: `${i}_${j}`, x: -50.4 + colW * i, y: -63 + rowH * j, ring: Math.min(RINGS - 1, Math.floor(d)) })
      }
    }
    return out
  }, [])
  const place = (g) => {
    const rings = Array.from({ length: RINGS }, (_, k) => {
      const t = Math.min(1, Math.max(0, (g - k * RING_DELAY) / (1 - (RINGS - 1) * RING_DELAY)))
      const e = t * t * (3 - 2 * t) // smoothstep
      const fs = Math.max(0.001, 1 - e)
      const ss = Math.max(0.001, e)
      return {
        frame: `translate(${CX} ${CY}) scale(${fs}) translate(${-CX} ${-CY})`,
        frameOp: String(Math.min(1, fs * 1.6)),
        // the star path is centred on (50, 50); it is pinned to the cell centre while it grows
        star: `translate(${CX} ${CY}) scale(${ss}) translate(-50 -50)`,
        starOp: String(Math.min(1, e * 2.2)),
        arcsOp: String(1 - Math.max(0, (e - 0.88) / 0.12)),
      }
    })
    cells.forEach(({ ring }, n) => {
      const v = rings[ring]
      frameRefs.current[n]?.setAttribute('transform', v.frame)
      frameRefs.current[n]?.setAttribute('opacity', v.frameOp)
      starRefs.current[n]?.setAttribute('transform', v.star)
      starRefs.current[n]?.setAttribute('opacity', v.starOp)
      arcsRefs.current[n]?.setAttribute('opacity', v.arcsOp)
    })
  }
  // Reveal rectangle opening from the centre cell to the whole grid.
  const reveal = () => {
    const rect = clipRef.current
    if (!rect) return
    const sx = reduce ? 1 : maskScaleX.get()
    const sy = reduce ? 1 : maskScaleY.get()
    rect.setAttribute('x', String(-1518 * sx))
    rect.setAttribute('y', String(-1071 * sy))
    rect.setAttribute('width', String(3036 * sx))
    rect.setAttribute('height', String(2142 * sy))
    rect.setAttribute('rx', String(14 * sx))
    rect.setAttribute('ry', String(14 * sy))
  }
  useMotionValueEvent(growP, 'change', place)
  useMotionValueEvent(maskScaleX, 'change', reveal)
  useMotionValueEvent(maskScaleY, 'change', reveal)
  useEffect(() => {
    place(reduce ? 1 : growP.get())
    reveal()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Once every star stands, the pattern stays alive: a band of gold light travels across it, corner to
  // corner, like light catching the brass grill, then rests and comes round again. Each star brightens
  // as the band passes over it (an opacity per cell, set directly, so it costs almost nothing). It runs
  // only while the finished pattern is on screen and the tab is visible.
  const svgRef = useRef(null)
  const sweepRefs = useRef([])
  useEffect(() => {
    const svg = svgRef.current
    if (reduce || !svg) return undefined
    const SWEEP_MS = 2600
    const REST_MS = 3600
    const FIRST_MS = 900
    const BAND = 115
    const along = cells.map((c) => c.x + CX + 0.55 * (c.y + CY))
    const from = Math.min(...along) - BAND * 2
    const to = Math.max(...along) + BAND * 2
    let raf = 0
    let timer = 0
    let onScreen = false
    const light = (band) => {
      along.forEach((u, n) => {
        const d = (u - band) / BAND
        const k = Math.exp(-d * d)
        sweepRefs.current[n]?.setAttribute('opacity', k < 0.01 ? '0' : k.toFixed(3))
      })
    }
    const ready = () => onScreen && !document.hidden && growP.get() >= 0.999
    const stop = () => {
      clearTimeout(timer)
      cancelAnimationFrame(raf)
      timer = 0
      raf = 0
      light(-1e9)
    }
    const arm = (delay) => {
      if (timer || raf || !ready()) return
      timer = setTimeout(sweep, delay)
    }
    function sweep() {
      timer = 0
      if (!ready()) return
      const t0 = performance.now()
      const step = (t) => {
        const p = Math.min(1, (t - t0) / SWEEP_MS)
        const e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2
        light(from + (to - from) * e)
        if (p < 1 && ready()) {
          raf = requestAnimationFrame(step)
        } else {
          raf = 0
          light(-1e9)
          arm(REST_MS)
        }
      }
      raf = requestAnimationFrame(step)
    }
    const offGrow = growP.on('change', (v) => (v >= 0.999 ? arm(FIRST_MS) : stop()))
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      if (onScreen) arm(FIRST_MS)
      else stop()
    }, { threshold: 0.4 })
    io.observe(svg)
    const onVis = () => (document.hidden ? stop() : arm(FIRST_MS))
    document.addEventListener('visibilitychange', onVis)
    return () => {
      offGrow()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      stop()
    }
  }, [reduce, growP, cells])

  return (
    <svg
      ref={svgRef}
      width="100%"
      height="100%"
      viewBox="-295.8 -166.4 591.6 332.8"
      preserveAspectRatio="xMidYMid slice"
      className="cxd-grill-svg"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <rect ref={clipRef} />
        </clipPath>
      </defs>

      <motion.g
        style={
          reduce
            ? { transformOrigin: '0px 0px', scale: 0.56 }
            : { transformOrigin: '0px 0px', scale: patternScale }
        }
      >
        {/* Stage 2 + 3: square frames and arcs row on row; each frame collapses while its star blooms,
            ring by ring from the centre out */}
        <g clipPath={`url(#${clipId})`}>
          <motion.g style={reduce ? { opacity: 0.94 } : { opacity: rowsOp }}>
            {cells.map((c, n) => (
              <g key={c.key} transform={`translate(${c.x} ${c.y})`}>
                <g ref={(el) => (starRefs.current[n] = el)}>
                  <path
                    d={CUSPED_DIAMOND_D}
                    fill="rgba(212, 175, 55, 0.12)"
                    stroke="#FFF3C4"
                    strokeWidth="1.45"
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
                <g ref={(el) => (arcsRefs.current[n] = el)}>
                  <path d={arcsD} fill="none" stroke="#ECD07E" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                </g>
                <g ref={(el) => (frameRefs.current[n] = el)}>
                  <path d={frameD} fill="none" stroke="#ECD07E" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                </g>
                {/* the light sweep: this star's highlight, lit while the band passes over it */}
                <g ref={(el) => (sweepRefs.current[n] = el)} className="cxd-sweep" opacity="0" transform={`translate(${CX - 50} ${CY - 50})`}>
                  <path d={CUSPED_DIAMOND_D} fill="rgba(255, 236, 170, 0.16)" stroke="rgba(255, 226, 140, 0.32)" strokeWidth="6" vectorEffect="non-scaling-stroke" />
                  <path d={CUSPED_DIAMOND_D} fill="none" stroke="#FFFDF2" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                </g>
              </g>
            ))}
          </motion.g>
        </g>

        {/* Stage 1: Single Centre Square SVG solo over the real middle brass grill cell */}
        <motion.path
          d={fretworkBandD}
          transform="translate(-50.4, -63)"
          fill="none"
          stroke="#FFF3C4"
          strokeWidth="2.4"
          vectorEffect="non-scaling-stroke"
          style={
            reduce
              ? { pathLength: 1, opacity: 0 }
              : { pathLength: soloPathLen, opacity: soloOp }
          }
        />
      </motion.g>
    </svg>
  )
}

/**
 * Format D — 4 Unique Scrolls (zero repeated full-room photos):
 *   Scroll 1 (0.00–0.25): Full-bleed Sculpted Hall (r-sculpt.jpg) -> Open curves led to the open arc
 *   Scroll 2 (0.24–0.52): 5 Aligned Surface Swatches on pure black -> 50/20/15/10/5%
 *   Scroll 3 (0.50–0.76): Brass Grill Closeup (r-grill-closeup.jpg) -> Darken -> P01 Square -> Inner Star
 *   Scroll 4 (0.74–1.00): Full-bleed Private Dining (r-pdr.jpg) -> Wall slats, stone & soft light led to bold type on black
 */
// One resting place per act (fractions of the pinned scroll): Curves, Colours, Grill to Star.
const STOP_AT = [0, 0.45, 0.9]

// Act III plays itself every time you arrive from above: photo, square, a breath, pattern, a breath,
// star. Each entry is [progress reached, seconds taken to get there]. Every beat eases in and out, so
// the square's trace sits wholly inside its own beat (it never pauses half-drawn), and the breaths are short.
const GRILL_BEATS = [[0.66, 1.4], [0.72, 2.2], [0.722, 0.35], [0.815, 2.2], [0.82, 0.35], [1, 3.2]]

// The same run picked up from wherever it was left.
function grillPath(from) {
  const keys = []
  const times = [0]
  let prev = 0.48
  let at = from
  let total = 0
  for (const [to, seconds] of GRILL_BEATS) {
    if (to > at) {
      total += seconds * Math.min(1, (to - at) / (to - prev))
      keys.push(to)
      times.push(total)
      at = to
    }
    prev = to
  }
  if (!keys.length) return undefined
  return { keys: keys.slice(0, -1), times: times.map((t) => t / total), duration: total }
}

export default function ContextD({ onNext }) {
  const reduce = useReducedMotion()
  const trackRef = useRef(null)
  const stageRef = useRef(null)
  const isStageInView = useKeptInView(stageRef, { amount: 0.85 })
  const foilSync = useFoilSync()

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })

  // Each beat plays through once started: curves, swatches, grill step 1, grill step 2, star.
  // Stops sit on the plateaus of the curves below, one per act.
  const smoothP = useBeatProgress(scrollYProgress, [0, 0.48, 1], {
    bounds: [0.22, 0.68],
    perUnit: 4.6,
    min: 2.1,
    max: 3.4,
    follow: true,
    legPath: (idx, dir, from) => (idx === 2 && dir > 0 ? grillPath(from) : undefined),
  })

  // Act I, on its own clock once the scene holds the screen: gold curves draw alone on black -> the
  // room wakes beneath them -> the iris closes -> the open arc paints -> headline -> sub-line.
  const s1Phase = useMotionValue(0)
  const s1AutoCtrlRef = useRef(null)

  // A push onward waits while Act I or Act III is still playing.
  useActStops(trackRef, '.cxd-stop', (act) => {
    const playing = act === 0 ? s1Phase : act === 2 ? smoothP : null
    return Boolean(playing && playing.isAnimating() && playing.get() < (act === 0 ? 0.97 : 0.99))
  })

  useEffect(() => {
    if (reduce) {
      s1Phase.set(1)
      return undefined
    }
    if (!isStageInView) return undefined
    s1AutoCtrlRef.current = animate(s1Phase, 1, {
      delay: 0.15,
      duration: 9.5,
      ease: 'linear',
    })
    return () => s1AutoCtrlRef.current?.stop()
  }, [isStageInView, reduce, s1Phase])

  useRewind(() => {
    s1AutoCtrlRef.current?.stop()
    s1Phase.set(reduce ? 1 : 0)
    delete stageRef.current?.dataset.colours
  })

  // Act II enters one swatch at a time (CSS), once; after that it stays finished.
  useMotionValueEvent(smoothP, 'change', (v) => {
    if (v >= 0.3 && stageRef.current) stageRef.current.dataset.colours = 'in'
  })

  const s1ImgOp = useTransform(smoothP, [0, 0.27, 0.36], [1, 1, 0])
  const s1ExitOp = useTransform(smoothP, [0, 0.26, 0.34], [1, 1, 0])
  const s1TxtY = useTransform(smoothP, [0, 0.26, 0.34], [0, 0, -14])
  const inOut = { ease: easeInOut }
  const s1RoomOp = useTransform(s1Phase, [0.2, 0.42], [0, 1], inOut)
  const s1RoomScale = useTransform(s1Phase, [0.2, 0.85, 1], [1.06, 1, 1])
  const s1IrisOp = useTransform(s1Phase, [0.46, 0.68, 1], [0, 0.94, 0.96], inOut)
  const s1CurveLen = useTransform(s1Phase, [0.02, 0.26], [0, 1], inOut)
  const s1CurveOp = useTransform(s1Phase, [0.01, 0.08, 0.6, 0.86], [0, 0.9, 0.62, 0.14])
  const s1GuideLen = useTransform(s1Phase, [0.46, 0.72], [0, 1], inOut)
  const s1GuideOp = useTransform(s1Phase, [0.45, 0.6, 1], [0, 1, 1])
  const arcSweepDeg = useTransform(s1Phase, [0.5, 0.82], ['-14deg', '360deg'], inOut)
  const s1HeadInOp = useTransform(s1Phase, [0.7, 0.85], [0, 1], inOut)
  const s1HeadInY = useTransform(s1Phase, [0.7, 0.85], [16, 0], inOut)
  const s1HeadOp = useTransform([s1HeadInOp, s1ExitOp], ([enter, exit]) => enter * exit)
  const s1LeadY = useTransform([s1HeadInY, s1TxtY], ([rise, lift]) => rise + lift)
  const s1SubInOp = useTransform(s1Phase, [0.82, 0.96], [0, 1], inOut)
  const s1SubOp = useTransform([s1SubInOp, s1ExitOp], ([enter, exit]) => enter * exit)
  const arcScale = useTransform(smoothP, [0, 0.18, 0.34], [0.97, 1.02, 1.06])
  const arcRotate = useTransform(smoothP, [0, 0.33], [-4, 6])

  // Scroll 2 (0.31–0.66): Brass Pass & Dining Hall (r-brass.jpg) + 5 Lowered Colour Swatches
  const slide2BgOp = useTransform(smoothP, [0.3, 0.38, 0.58, 0.66], [0, 1, 1, 0])
  const slide2Op = useTransform(smoothP, [0.31, 0.38, 0.58, 0.65], [0, 1, 1, 0])
  const slide2Y = useTransform(smoothP, [0.31, 0.38, 0.58, 0.65], [18, 0, 0, -14])

  // Scroll 3 (0.62–1.00): Reversible scroll scrub Single Square -> Rows Pattern -> Star Finale + CTA
  const slide3Op = useTransform(smoothP, [0.62, 0.67, 1], [0, 1, 1])
  const grillPhotoOp = useTransform(smoothP, [0.62, 0.66, 0.72, 0.77], [0, 1, 1, 0.04])
  const grillMaskOp = useTransform(smoothP, [0.62, 0.72, 0.77], [0.22, 0.34, 0.98])
  const soloPathLen = useTransform(smoothP, [0.66, 0.72], [0, 1])
  const soloOp = useTransform(smoothP, [0.62, 0.66, 0.73, 0.77], [0, 1, 1, 0])
  const patternScale = useTransform(smoothP, [0.72, 0.79], [1, 0.56])
  const maskScaleX = useTransform(smoothP, [0.72, 0.78], [0.033, 1])
  const maskScaleY = useTransform(smoothP, [0.73, 0.8], [0.0588, 1])
  const rowsOp = useTransform(smoothP, [0.72, 0.75], [0, 0.98])
  const growP = useTransform(smoothP, [0.82, 0.995], [0, 1])

  const step1Op = useTransform(smoothP, [0.62, 0.66, 0.72, 0.75], [0.42, 1, 1, 0.42])
  const step2Op = useTransform(smoothP, [0.72, 0.75, 0.84, 0.87], [0.42, 1, 1, 0.42])
  const step3Op = useTransform(smoothP, [0.84, 0.87, 1], [0.42, 1, 1])

  const b3NextOp = useTransform(smoothP, [0.96, 1], [0, 1])
  const b3NextY = useTransform(smoothP, [0.96, 1], [12, 0])

  // Bottom captions for Scrolls 2 & 3
  const act2Op = useTransform(smoothP, [0.31, 0.38, 0.58, 0.64], [0, 1, 1, 0])
  const act3Op = useTransform(smoothP, [0.64, 0.69, 1], [0, 1, 1])

  const progressScale = useTransform(smoothP, [0, 1], [0, 1])

  // A layer at zero opacity is also hidden, so Safari can release its memory.
  const shown = (o) => (o > 0.002 ? 'inherit' : 'hidden')
  const s1ImgVis = useTransform(s1ImgOp, shown)
  const s1ExitVis = useTransform(s1ExitOp, shown)
  const slide2BgVis = useTransform(slide2BgOp, shown)
  const slide2Vis = useTransform(slide2Op, shown)
  const slide3Vis = useTransform(slide3Op, shown)

  return (
    <section
      id="context"
      ref={trackRef}
      className={`chapter-section cxd-section ${reduce ? 'is-reduced' : ''}`}
    >
      {!reduce && STOP_AT.map((f) => (
        <i key={f} className="cxd-stop" style={{ top: `calc((100% - 100svh) * ${f})` }} aria-hidden="true" />
      ))}
      <div ref={stageRef} className="cxd-sticky-stage">
        {/* SCROLL 1 BACKDROP: Bright r-sculpt.jpg pulling back gently -> Iris Close-In */}
        <motion.div
          className="cxd-full-bg"
          style={reduce ? { opacity: 0, visibility: 'hidden' } : { opacity: s1ImgOp, visibility: s1ImgVis }}
          aria-hidden="true"
        >
          <motion.img loading="lazy" decoding="async"
            src="./img/r-sculpt.webp"
            alt=""
            className="cxd-photo"
            style={
              reduce
                ? { objectPosition: '50% 50%' }
                : { objectPosition: '50% 50%', scale: s1RoomScale, opacity: s1RoomOp }
            }
          />
          <motion.div
            className="cxd-s1-iris"
            style={reduce ? { opacity: 0.9 } : { opacity: s1IrisOp }}
          />
        </motion.div>

        {/* SCROLL 2 BACKDROP: Wide Dining Room (r-seat2.jpg — same render sampled in 5% Antique Gold) */}
        <motion.div
          className="cxd-full-bg"
          style={reduce ? { opacity: 0, visibility: 'hidden' } : { opacity: slide2BgOp, visibility: slide2BgVis }}
          aria-hidden="true"
        >
          <img loading="lazy" decoding="async"
            src="./img/r-seat2.webp"
            alt=""
            className="cxd-photo"
            style={{
              objectPosition: '50% 100%',
              transform: 'scale(1.36)',
              transformOrigin: '50% 95%',
            }}
          />
          <div className="cxd-s2-photo-tint" />
        </motion.div>

        {/* SCROLL 3 BACKDROP: Scroll-Driven Reversible Single Square -> Rows Pattern -> Star */}
        <motion.div
          className="cxd-slide3-layer"
          style={reduce ? { opacity: 0, visibility: 'hidden' } : { opacity: slide3Op, visibility: slide3Vis }}
        >
          <div className="cxd-grill-stage">
            <motion.div
              className="cxd-grill-crop"
              style={reduce ? { opacity: 0.06 } : { opacity: grillPhotoOp }}
            >
              <img loading="lazy" decoding="async"
                src="./img/r-grill-closeup.webp"
                alt="Close-up of Svanya pierced brushed brass fretwork grill screen"
                style={{ objectPosition: '50% 50%' }}
              />
            </motion.div>

            <motion.div
              className="cxd-grill-isolation-mask"
              style={reduce ? { opacity: 0.94 } : { opacity: grillMaskOp }}
              aria-hidden="true"
            />

            <div className="cxd-grill-vectors">
              <GrillToStarOverlay
                soloPathLen={soloPathLen}
                soloOp={soloOp}
                patternScale={patternScale}
                maskScaleX={maskScaleX}
                maskScaleY={maskScaleY}
                rowsOp={rowsOp}
                growP={growP}
                reduce={reduce}
              />
              {/* Phones: a painted edge fade, standing in for the SVG layer's CSS mask */}
              <motion.div className="cxd-grill-fade" style={reduce ? { opacity: 1 } : { opacity: rowsOp }} />
            </div>
          </div>
        </motion.div>

        {/* Dedicated Top & Longer Bottom Gradients */}
        <SceneAmbient variant="scan" />
        <div className="cxd-top-gradient" aria-hidden="true" />
        <div className="cxd-bottom-gradient" aria-hidden="true" />

        {/* Top HUD Crest & 3-Beat Meter */}
        <div className="cxd-hud-top">
          <div className="cxd-crest-wrap">
            <ChapterCrest label="Design Thinking · Room to Brand System" />
          </div>
          <div className="cxd-act-meter" aria-hidden="true">
            <span>I · Curves</span>
            <span>II · Colours</span>
            <span>III · Grill to Star</span>
            <div className="cxd-act-track">
              <motion.div
                className="cxd-act-fill"
                style={reduce ? { scaleX: 1 } : { scaleX: progressScale }}
              />
            </div>
          </div>
        </div>

        {/* SCROLL 1 FOREGROUND: Room Curve Extraction -> Closing Iris -> Scrubbed/Auto Open Arc */}
        <motion.div
          className="cxd-s1-curves-layer"
          style={reduce ? { opacity: 0, visibility: 'hidden' } : { opacity: s1ExitOp, visibility: s1ExitVis }}
          aria-hidden="true"
        >
          <svg
            width="100%"
            height="100%"
            viewBox="-400 -250 800 500"
            preserveAspectRatio="xMidYMid slice"
            className="cxd-s1-curves-svg"
          >
            {/* Flanking interior alcove, chair & arch sweeps converging inward onto the center arc */}
            <motion.path
              d="M -335 168 Q -225 -32 -126 -112"
              fill="none"
              stroke="rgba(227, 196, 106, 0.55)"
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
              style={{ pathLength: s1CurveLen, opacity: s1CurveOp }}
            />
            <motion.path
              d="M 335 -158 Q 220 38 126 112"
              fill="none"
              stroke="rgba(227, 196, 106, 0.55)"
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
              style={{ pathLength: s1CurveLen, opacity: s1CurveOp }}
            />
            <motion.path
              d="M -250 225 Q -72 198 64 134"
              fill="none"
              stroke="rgba(255, 243, 196, 0.42)"
              strokeWidth="1.05"
              vectorEffect="non-scaling-stroke"
              style={{ pathLength: s1CurveLen, opacity: s1CurveOp }}
            />
          </svg>
        </motion.div>

        <motion.div
          className="cxd-open-arc-stage"
          style={
            reduce
              ? { opacity: 0, visibility: 'hidden' }
              : { opacity: s1ExitOp, visibility: s1ExitVis, scale: arcScale, rotate: arcRotate }
          }
          aria-hidden="true"
        >
          <div className="cxd-open-arc-frame">
            <svg className="cxd-open-arc-guide" viewBox="0 0 400 400">
              <motion.circle
                cx="200"
                cy="200"
                r="178"
                fill="none"
                stroke="rgba(212, 175, 55, 0.28)"
                strokeWidth="1"
                strokeDasharray="3 9"
                style={{ pathLength: s1GuideLen, opacity: s1GuideOp }}
              />
              <motion.path
                d="M 326 74 A 178 178 0 1 0 326 326"
                fill="none"
                stroke="rgba(255, 243, 196, 0.38)"
                strokeWidth="1.3"
                strokeLinecap="round"
                style={{ pathLength: s1GuideLen, opacity: s1GuideOp }}
              />
            </svg>

            <motion.div
              className="pa-layer pa-scrub cxd-open-arc-paint"
              style={reduce ? { '--pa': '360deg' } : { '--pa': arcSweepDeg }}
            >
              <div className="mask-el m-mark lus-surface foil-sync" style={foilSync} />
            </motion.div>
          </div>
        </motion.div>

        {/* SCROLL 2 FOREGROUND: Lower-Anchored Colour Circles with Plain-English Provenance Notes */}
        <motion.div
          className="cxd-slide2-layer"
          style={reduce ? { opacity: 0, visibility: 'hidden' } : { opacity: slide2Op, visibility: slide2Vis, y: slide2Y }}
        >
          <div className="cxd-swatch-row">
            {ALIGNED_SURFACE_SWATCHES.map((sw, i) => (
              <div key={sw.id} className="cxd-swatch-col" style={{ '--i': i }}>
                <div className="cxd-crop-ring">
                  <img loading="lazy" decoding="async" src={sw.img} alt={sw.source} style={{ objectPosition: sw.cropPos }} />
                  <span
                    className="cxd-extracted-bead"
                    style={{ background: sw.hex }}
                    aria-hidden="true"
                  />
                </div>
                <div className="cxd-swatch-pct">{sw.pct}</div>
                <div className="cxd-swatch-name">{sw.name}</div>
                <p className="cxd-swatch-note">{sw.desc}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* SCROLL 3 FOREGROUND: Scroll-Scrubbed 3-Beat Indicator (reversible in real time) */}
        <motion.div
          className="cxd-grill-steps"
          style={reduce ? { opacity: 0 } : { opacity: slide3Op }}
          aria-hidden="true"
        >
          <motion.div className="cxd-gstep" style={reduce ? undefined : { opacity: step1Op }}>
            <span>01</span> Brass Grill Closeup
          </motion.div>
          <span className="cxd-gsep">→</span>
          <motion.div className="cxd-gstep" style={reduce ? undefined : { opacity: step2Op }}>
            <span>02</span> Square Fretwork (P01)
          </motion.div>
          <span className="cxd-gsep">→</span>
          <motion.div className="cxd-gstep" style={reduce ? undefined : { opacity: step3Op }}>
            <span>03</span> Inner Star Breakdown
          </motion.div>
        </motion.div>

        <div className="cxd-caption-dock">
          {!reduce ? (
            <>
              <div className="cxd-cap cxd-cap-lead">
                <motion.h2 className="display-h1" style={{ opacity: s1HeadOp, y: s1LeadY }}>
                  Open curves led to <em className="gold-word">the open arc.</em>
                </motion.h2>
                <motion.p className="cxd-cap-sub" style={{ opacity: s1SubOp }}>
                  Soft contours, sweeping brass, and rounded forms kept every composition open, never boxed.
                </motion.p>
              </div>
              <motion.div className="cxd-cap is-b2" style={{ opacity: act2Op }}>
                <h2 className="display-h1">Lifted straight from the room’s surfaces and light.</h2>
              </motion.div>
              <motion.div className="cxd-cap is-b3" style={{ opacity: act3Op }}>
                <h2 className="display-h1">One pierced grill becomes two patterns.</h2>
              </motion.div>
            </>
          ) : (
            <div className="cxd-cap is-b3">
              <h2 className="display-h1">One pierced grill becomes two patterns.</h2>
            </div>
          )}
        </div>

        {onNext && (
          <motion.div
            className="cxd-b3-next-wrap"
            style={reduce ? { opacity: 1 } : { opacity: b3NextOp, y: b3NextY }}
          >
            <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="Next Act">
              <span className="stage-cue-pin" />
              <span>Inspect the Open Mark ↓</span>
            </button>
          </motion.div>
        )}
      </div>
    </section>
  )
}
