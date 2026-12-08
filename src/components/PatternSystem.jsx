import { useId, useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'

export const P_SHARED =
  'M50 13.9A36.1 36.1 0 0 1 13.9 50M86.1 50A36.1 36.1 0 0 1 50 13.9M50 86.1A36.1 36.1 0 0 1 86.1 50M13.9 50A36.1 36.1 0 0 1 50 86.1M50 0L50 13.9M50 86.1L50 100M0 50H13.9M86.1 50H100M38.3 0L61.7 0M38.3 100L61.7 100M0 38.3L0 61.7M100 38.3L100 61.7'

export const CUSPED_DIAMOND_D =
  'M50 13.9A36.1 36.1 0 0 1 13.9 50A36.1 36.1 0 0 1 50 86.1A36.1 36.1 0 0 1 86.1 50A36.1 36.1 0 0 1 50 13.9Z'

export const PATTERNS = [
  {
    id: 'p01',
    code: 'P01',
    name: 'Fretwork',
    sub: 'Flat gold on black · drawn from lobby brass screens',
    d: 'M13.9 13.9L86.1 13.9L86.1 86.1L13.9 86.1Z' + P_SHARED,
  },
  {
    id: 'p02',
    code: 'P02',
    name: 'Circle Lattice',
    sub: 'Flat gold on black · concentric medallion repeat',
    d: 'M13.9 50A36.1 36.1 0 0 1 86.1 50A36.1 36.1 0 0 1 13.9 50Z' + P_SHARED,
  },
]

const getPattern = (id) => PATTERNS.find((p) => p.id === id) || PATTERNS[0]

/**
 * PAT-1 · Single-row horizontal architectural border frieze.
 * 54px tall desktop, 42px <720px, edge-faded softly at both horizontal ends.
 */
export function PatternFrieze({ pattern = 'p01', className = '', style = {} }) {
  const uid = useId().replace(/:/g, '')
  const pat = getPattern(pattern)
  const patternId = `sv-frieze-${pat.id}-${uid}`

  return (
    <div className={`pattern-frieze ${className}`} style={style} aria-hidden="true">
      <svg
        className="pattern-frieze-svg"
        viewBox="0 0 3200 100"
        preserveAspectRatio="xMidYMid slice"
        width="100%"
        height="100%"
      >
        <defs>
          <pattern id={patternId} width="100" height="100" patternUnits="userSpaceOnUse">
            <path
              d={pat.d}
              fill="none"
              stroke="#D4AF37"
              strokeWidth={1.1}
              vectorEffect="non-scaling-stroke"
            />
          </pattern>
        </defs>
        <rect width="3200" height="100" fill={`url(#${patternId})`} />
      </svg>
    </div>
  )
}

/**
 * PAT-3 · Architectural corner jali aura (380x380, opacity 0.06, radially faded away from text).
 */
export function CornerJaliAura({ pattern = 'p01', corner = 'tr', className = '', style = {} }) {
  const uid = useId().replace(/:/g, '')
  const wrapRef = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ['start end', 'end start'],
  })
  const y = useTransform(scrollYProgress, [0, 1], corner === 'tr' ? [-18, 18] : [18, -18])
  const scale = useTransform(scrollYProgress, [0, 1], [0.96, 1.05])
  const pat = getPattern(pattern)
  const patternId = `sv-corner-${pat.id}-${uid}`

  return (
    <div
      ref={wrapRef}
      className={`corner-jali-aura is-${corner} ${className}`}
      style={style}
      aria-hidden="true"
    >
      <motion.svg
        viewBox="0 0 380 380"
        width="380"
        height="380"
        style={reduce ? undefined : { y, scale }}
      >
        <defs>
          <pattern id={patternId} width="95" height="95" patternUnits="userSpaceOnUse">
            <g transform="scale(0.95)">
              <path
                d={pat.d}
                fill="none"
                stroke="#D4AF37"
                strokeWidth={1.05}
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </pattern>
        </defs>
        <rect width="380" height="380" fill={`url(#${patternId})`} />
      </motion.svg>
    </div>
  )
}

/**
 * PAT-5 · Soft radially faded 440x440 P02 Circle Lattice halo behind the closing finale.
 */
export function CircleLatticeHalo({ className = '', style = {} }) {
  const uid = useId().replace(/:/g, '')
  const wrapRef = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ['start end', 'end start'],
  })
  const scale = useTransform(scrollYProgress, [0, 1], [0.88, 1])
  const rotate = useTransform(scrollYProgress, [0, 1], [-12, 0])
  const pat = getPattern('p02')
  const patternId = `sv-halo-p02-${uid}`

  return (
    <div ref={wrapRef} className={`close-lattice-halo ${className}`} style={style} aria-hidden="true">
      <motion.svg
        viewBox="0 0 440 440"
        width="440"
        height="440"
        style={reduce ? undefined : { scale, rotate }}
      >
        <defs>
          <pattern id={patternId} width="88" height="88" patternUnits="userSpaceOnUse">
            <g transform="scale(0.88)">
              <path
                d={pat.d}
                fill="none"
                stroke="#D4AF37"
                strokeWidth={1.1}
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </pattern>
        </defs>
        <rect width="440" height="440" fill={`url(#${patternId})`} />
      </motion.svg>
    </div>
  )
}

/**
 * PAT-2 · Cursor-awakened P01 cusped-diamond foil grain overlay (masked radially around --mx/--my).
 */
export function JaliGlareOverlay({ className = 'tilt-jali-glare', style = {} }) {
  const uid = useId().replace(/:/g, '')
  const pat = getPattern('p01')
  const patternId = `sv-glare-p01-${uid}`

  return (
    <div className={className} style={style} aria-hidden="true">
      <svg width="100%" height="100%">
        <defs>
          <pattern id={patternId} width="56" height="56" patternUnits="userSpaceOnUse">
            <g transform="scale(0.56)">
              <path
                d={pat.d}
                fill="none"
                stroke="#D4AF37"
                strokeWidth={1.05}
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  )
}
