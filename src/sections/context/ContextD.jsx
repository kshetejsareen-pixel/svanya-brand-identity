import { useEffect, useId, useRef } from 'react'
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
import ChapterCrest from '../../components/ChapterCrest.jsx'
import { CUSPED_DIAMOND_D } from '../../components/PatternSystem.jsx'
import { useFoilSync } from '../../components/foilSync.js'

const ALIGNED_SURFACE_SWATCHES = [
  {
    id: 'jet-black',
    name: 'Jet Black',
    pct: '50%',
    hex: '#000000',
    source: 'Dark Wood Walls',
    desc: 'Picked from the dark grooved wood framing the entrance and dining walls.',
    img: './img/r-lobby.jpg',
    cropPos: '18% 40%',
  },
  {
    id: 'forest-green',
    name: 'Forest Green',
    pct: '20%',
    hex: '#0B2E20',
    source: 'Green Dining Chairs',
    desc: 'Picked from the rich green velvet upholstery across the seating.',
    img: './img/r-brass.jpg',
    cropPos: '74% 72%',
  },
  {
    id: 'champagne-gold',
    name: 'Champagne Gold',
    pct: '15%',
    hex: 'var(--metal)',
    source: 'Brass Ceiling & Screens',
    desc: 'Picked from the brushed gold tiles overhead and pierced screens.',
    img: './img/r-brass.jpg',
    cropPos: '36% 27%',
  },
  {
    id: 'burgundy',
    name: 'Burgundy',
    pct: '10%',
    hex: '#390517',
    source: 'Wine Seating & Wall Discs',
    desc: 'Picked from the deep red chairs and circular wall artwork.',
    img: './img/r-pdr.jpg',
    cropPos: '42% 66%',
  },
  {
    id: 'antique-gold',
    name: 'Antique Gold',
    pct: '5%',
    hex: '#3E3A1D',
    source: 'Warm Bronze Pillars',
    desc: 'Picked from the aged bronze edges wrapping the tall dining pillars.',
    img: './img/r-seat2.jpg',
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
  starOp,
  reduce,
}) {
  const uid = useId().replace(/:/g, '')
  const outerPatId = `cxd-grill-outer-${uid}`
  const starPatId = `cxd-grill-star-${uid}`
  const rowMaskId = `cxd-grill-row-mask-${uid}`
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

  return (
    <svg
      width="100%"
      height="100%"
      viewBox="-295.8 -166.4 591.6 332.8"
      preserveAspectRatio="xMidYMid slice"
      className="cxd-grill-svg"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={outerPatId}
          x={-50.4}
          y={-63}
          width={colW}
          height={rowH}
          patternUnits="userSpaceOnUse"
        >
          <path
            d={fretworkBandD}
            fill="none"
            stroke="#ECD07E"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        </pattern>

        <pattern
          id={starPatId}
          x={-50.4}
          y={-63}
          width={colW}
          height={rowH}
          patternUnits="userSpaceOnUse"
        >
          <g transform="translate(-0.15, 13)">
            <path
              d={CUSPED_DIAMOND_D}
              fill="rgba(212, 175, 55, 0.12)"
              stroke="#FFF3C4"
              strokeWidth="1.45"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        </pattern>

        {/* Scroll-scrubbed GPU scale mask expanding symmetrically from center cell (132×126) -> 8-10/row grid */}
        <mask
          id={rowMaskId}
          maskUnits="userSpaceOnUse"
          x={-1518}
          y={-1071}
          width={3036}
          height={2142}
        >
          <motion.rect
            x={-1518}
            y={-1071}
            width={3036}
            height={2142}
            fill="#ffffff"
            rx={14}
            style={
              reduce
                ? { transformOrigin: '0px 0px', scaleX: 1, scaleY: 1 }
                : { transformOrigin: '0px 0px', scaleX: maskScaleX, scaleY: maskScaleY }
            }
          />
        </mask>
      </defs>

      <motion.g
        style={
          reduce
            ? { transformOrigin: '0px 0px', scale: 0.56 }
            : { transformOrigin: '0px 0px', scale: patternScale }
        }
      >
        {/* Stage 2: Bright P01 Horizontal Rows Pattern (8-10 squares per row, reversible) */}
        <g mask={`url(#${rowMaskId})`}>
          <motion.rect
            x={-1518}
            y={-1071}
            width={3036}
            height={2142}
            fill={`url(#${outerPatId})`}
            style={reduce ? { opacity: 0.16 } : { opacity: rowsOp }}
          />
        </g>

        {/* Stage 3: Pure Star Constellation emerging smoothly after Rows Pattern */}
        <motion.rect
          x={-1518}
          y={-1071}
          width={3036}
          height={2142}
          fill={`url(#${starPatId})`}
          style={reduce ? { opacity: 0.94 } : { opacity: starOp }}
        />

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
export default function ContextD({ onNext }) {
  const reduce = useReducedMotion()
  const trackRef = useRef(null)
  const stageRef = useRef(null)
  const isStageInView = useInView(stageRef, { amount: 0.25, once: true })
  const foilSync = useFoilSync()

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })

  const smoothP = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 24,
    restDelta: 0.001,
  })

  // Scroll 1 (0.00–0.26): Direction 1 — Bright Room Entry -> Curve Trace -> Iris Close-In -> Open Arc
  // Hybrid automatic (0.65s hold then 2.35s reveal) + bidirectional scroll-linked progression
  const s1Phase = useMotionValue(0)
  const s1AutoCtrlRef = useRef(null)
  const s1ScrollTakenRef = useRef(false)

  useEffect(() => {
    if (reduce) {
      s1Phase.set(1)
      return undefined
    }
    if (!isStageInView || s1ScrollTakenRef.current) return undefined
    s1AutoCtrlRef.current = animate(s1Phase, 1, {
      delay: 0.65,
      duration: 2.35,
      ease: [0.22, 1, 0.36, 1],
    })
    return () => s1AutoCtrlRef.current?.stop()
  }, [isStageInView, reduce, s1Phase])

  useMotionValueEvent(smoothP, 'change', (v) => {
    if (reduce) return
    const scrollNorm = Math.max(0, Math.min(1, v / 0.18))
    if (v >= 0.18) {
      s1ScrollTakenRef.current = true
      s1AutoCtrlRef.current?.stop()
      s1Phase.set(1)
      return
    }
    if (s1ScrollTakenRef.current) {
      s1AutoCtrlRef.current?.stop()
      s1Phase.set(scrollNorm)
      return
    }
    if (v > 0.015 && scrollNorm >= s1Phase.get()) {
      s1AutoCtrlRef.current?.stop()
      s1Phase.set(scrollNorm)
    }
  })

  const s1ImgOp = useTransform(smoothP, [0, 0.27, 0.36], [1, 1, 0])
  const s1ExitOp = useTransform(smoothP, [0, 0.26, 0.34], [1, 1, 0])
  const s1TxtY = useTransform(smoothP, [0, 0.26, 0.34], [0, 0, -14])
  const s1RoomScale = useTransform(s1Phase, [0, 0.85, 1], [1.06, 1, 1])
  const s1IrisOp = useTransform(s1Phase, [0.16, 0.72, 1], [0, 0.94, 0.96])
  const s1CurveLen = useTransform(s1Phase, [0.1, 0.54], [0, 1])
  const s1CurveOp = useTransform(s1Phase, [0.08, 0.26, 0.62, 0.9], [0, 0.78, 0.62, 0.14])
  const s1GuideLen = useTransform(s1Phase, [0.26, 0.68], [0, 1])
  const s1GuideOp = useTransform(s1Phase, [0.24, 0.44, 1], [0, 1, 1])
  const arcSweepDeg = useTransform(s1Phase, [0.45, 0.96], ['-14deg', '360deg'])
  const s1HeadInOp = useTransform(s1Phase, [0.36, 0.78], [0, 1])
  const s1HeadInY = useTransform(s1Phase, [0.36, 0.78], [16, 0])
  const s1HeadOp = useTransform([s1HeadInOp, s1ExitOp], ([enter, exit]) => enter * exit)
  const s1SubInOp = useTransform(s1Phase, [0.44, 0.84], [0, 1])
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
  const soloPathLen = useTransform(smoothP, [0.64, 0.72], [0, 1])
  const soloOp = useTransform(smoothP, [0.62, 0.66, 0.73, 0.77], [0, 1, 1, 0])
  const patternScale = useTransform(smoothP, [0.72, 0.79], [1, 0.56])
  const maskScaleX = useTransform(smoothP, [0.72, 0.78], [0.033, 1])
  const maskScaleY = useTransform(smoothP, [0.73, 0.8], [0.0588, 1])
  const rowsOp = useTransform(smoothP, [0.72, 0.75, 0.84, 0.9], [0, 0.98, 0.98, 0.08])
  const starOp = useTransform(smoothP, [0.84, 0.9, 1], [0, 1, 1])

  const step1Op = useTransform(smoothP, [0.62, 0.66, 0.72, 0.75], [0.42, 1, 1, 0.42])
  const step2Op = useTransform(smoothP, [0.72, 0.75, 0.84, 0.87], [0.42, 1, 1, 0.42])
  const step3Op = useTransform(smoothP, [0.84, 0.87, 1], [0.42, 1, 1])

  const b3NextOp = useTransform(smoothP, [0.86, 0.93, 1], [0, 1, 1])
  const b3NextY = useTransform(smoothP, [0.86, 0.93, 1], [12, 0, 0])

  // Bottom captions for Scrolls 2 & 3
  const act2Op = useTransform(smoothP, [0.31, 0.38, 0.58, 0.64], [0, 1, 1, 0])
  const act3Op = useTransform(smoothP, [0.64, 0.69, 1], [0, 1, 1])

  const progressScale = useTransform(smoothP, [0, 1], [0, 1])

  return (
    <section
      id="context"
      ref={trackRef}
      className={`chapter-section cxd-section ${reduce ? 'is-reduced' : ''}`}
    >
      <div ref={stageRef} className="cxd-sticky-stage">
        {/* SCROLL 1 BACKDROP: Bright r-sculpt.jpg pulling back gently -> Iris Close-In */}
        <motion.div
          className="cxd-full-bg"
          style={reduce ? { opacity: 0 } : { opacity: s1ImgOp }}
          aria-hidden="true"
        >
          <motion.img
            src="./img/r-sculpt.jpg"
            alt=""
            className="cxd-photo"
            style={
              reduce
                ? { objectPosition: '50% 50%' }
                : { objectPosition: '50% 50%', scale: s1RoomScale }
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
          style={reduce ? { opacity: 0 } : { opacity: slide2BgOp }}
          aria-hidden="true"
        >
          <img
            src="./img/r-seat2.jpg"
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
          style={reduce ? { opacity: 0 } : { opacity: slide3Op }}
        >
          <div className="cxd-grill-stage">
            <motion.div
              className="cxd-grill-crop"
              style={reduce ? { opacity: 0.06 } : { opacity: grillPhotoOp }}
            >
              <img
                src="./img/r-grill-closeup.jpg"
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
                starOp={starOp}
                reduce={reduce}
              />
            </div>
          </div>
        </motion.div>

        {/* Dedicated Top & Longer Bottom Gradients */}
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
          style={reduce ? { opacity: 0, pointerEvents: 'none' } : { opacity: s1ExitOp }}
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
              ? { opacity: 0, pointerEvents: 'none' }
              : { opacity: s1ExitOp, scale: arcScale, rotate: arcRotate }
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

        <motion.div
          className="cxd-s4-text-stage"
          style={reduce ? { opacity: 0, pointerEvents: 'none' } : { opacity: s1HeadOp, y: s1TxtY }}
        >
          <motion.div
            className="cxd-s4-statement"
            style={reduce ? undefined : { y: s1HeadInY }}
          >
            <h2 className="cxd-s4-big-headline">
              Open curves led to <em className="gold-word">the open arc.</em>
            </h2>
          </motion.div>
        </motion.div>

        {/* SCROLL 2 FOREGROUND: Lower-Anchored Colour Circles with Plain-English Provenance Notes */}
        <motion.div
          className="cxd-slide2-layer"
          style={reduce ? { opacity: 0, pointerEvents: 'none' } : { opacity: slide2Op, y: slide2Y }}
        >
          <div className="cxd-swatch-row">
            {ALIGNED_SURFACE_SWATCHES.map((sw) => (
              <div key={sw.id} className="cxd-swatch-col">
                <div className="cxd-crop-ring">
                  <img src={sw.img} alt={sw.source} style={{ objectPosition: sw.cropPos }} />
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
              <motion.div className="cxd-cap cxd-cap-subline" style={{ opacity: s1SubOp }}>
                <p className="cxd-cap-sub">
                  Soft contours, sweeping brass, and rounded forms kept every composition open, never boxed.
                </p>
              </motion.div>
              <motion.div className="cxd-cap" style={{ opacity: act2Op }}>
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
