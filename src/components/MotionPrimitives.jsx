import { useEffect, useRef, useState } from 'react'
import {
  motion,
  useMotionValue,
  useSpring,
  useAnimationFrame,
  useInView,
  useReducedMotion,
} from 'framer-motion'
import { CUSPED_DIAMOND_D, JaliGlareOverlay } from './PatternSystem.jsx'

export const LUX_EASE = [0.22, 1, 0.36, 1]
export const HERO_EASE = [0.32, 0.72, 0, 1]

/**
 * Cinema Cue: stages individual "actors" (title, lead, rule, props, quotes) along a time-ordered film beat.
 * Uses subtle translation + opacity + optional horizontal hairline expansion with zero layout thrash.
 */
export function Cue({
  children,
  delay = 0,
  y = 20,
  x = 0,
  scale = 1,
  duration = 0.72,
  amount = 0.08,
  className = '',
  style = {},
  as = 'div',
  ...rest
}) {
  const reduce = useReducedMotion()
  const Comp = motion[as] || motion.div

  return (
    <Comp
      className={className}
      style={style}
      initial={reduce ? false : { opacity: 0, y, x, scale }}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      viewport={{ once: true, amount }}
      transition={{ duration, delay, ease: LUX_EASE }}
      {...rest}
    >
      {children}
    </Comp>
  )
}

export function TiltCard({ children, className = '', style = {}, cursor = '', onClick, maxTilt = 7, jaliGlare = false }) {
  const cardRef = useRef(null)
  const reduce = useReducedMotion()
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const srx = useSpring(rx, { stiffness: 220, damping: 24 })
  const sry = useSpring(ry, { stiffness: 220, damping: 24 })
  const [glare, setGlare] = useState({ x: 50, y: 50 })

  const handleMove = (e) => {
    if (reduce || !cardRef.current) return
    const r = cardRef.current.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    rx.set((0.5 - py) * maxTilt * 2)
    ry.set((px - 0.5) * maxTilt * 2)
    setGlare({ x: px * 100, y: py * 100 })
  }

  const handleLeave = () => {
    rx.set(0)
    ry.set(0)
  }

  return (
    <motion.div
      ref={cardRef}
      className={`tilt-card ${className}`}
      style={{
        perspective: 900,
        rotateX: reduce ? 0 : srx,
        rotateY: reduce ? 0 : sry,
        '--mx': `${glare.x}%`,
        '--my': `${glare.y}%`,
        ...style,
      }}
      data-cursor={cursor || undefined}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onClick={onClick}
    >
      <div
        className="tilt-glare"
        style={{
          background: `radial-gradient(320px circle at ${glare.x}% ${glare.y}%, rgba(255, 243, 196, 0.16), transparent 65%)`,
        }}
      />
      {jaliGlare && <JaliGlareOverlay />}
      {children}
    </motion.div>
  )
}

export function CurtainImage({ src, alt, className = '', delay = 0, zoom = 1, focus = '50% 50%' }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={`curtain-frame ${className}`}
      initial={reduce ? false : { clipPath: 'inset(18% 0% 0% 0%)', opacity: 0.35 }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
      viewport={{ once: true, amount: 0.04 }}
      transition={{ duration: 0.75, delay: Math.min(delay, 0.25), ease: LUX_EASE }}
    >
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        style={{ transformOrigin: focus }}
        initial={reduce ? false : { scale: zoom * 1.08 }}
        whileInView={{ scale: zoom }}
        viewport={{ once: true, amount: 0.04 }}
        transition={{ duration: 0.95, delay: Math.min(delay, 0.25), ease: LUX_EASE }}
      />
    </motion.div>
  )
}

export function SplitLineReveal({ children, delay = 0, as = 'div', className = '', style = {}, ...rest }) {
  const reduce = useReducedMotion()
  const Comp = motion[as] || motion.div

  return (
    <div style={{ overflow: 'hidden' }}>
      <Comp
        className={className}
        style={style}
        initial={reduce ? false : { y: '48%', opacity: 0.1 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: true, amount: 0.02 }}
        transition={{ duration: 0.85, delay, ease: LUX_EASE }}
        {...rest}
      >
        {children}
      </Comp>
    </div>
  )
}

export function RevealCard({ children, className = '', style = {}, delay = 0, ...rest }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      style={style}
      initial={reduce ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.04 }}
      transition={{ duration: 0.68, delay: Math.min(delay, 0.25), ease: LUX_EASE }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

export function GoldHairline({ delay = 0, style = {}, ornament = false, flush = false }) {
  const reduce = useReducedMotion()
  if (ornament) {
    return (
      <motion.div
        className="gold-hairline-ornate"
        initial={reduce ? false : { scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.9, delay, ease: LUX_EASE }}
        style={style}
        aria-hidden="true"
      >
        <span className="gold-hairline-wing is-left" />
        <svg className="gold-hairline-diamond" width="18" height="18" viewBox="0 0 100 100">
          <path d={CUSPED_DIAMOND_D} fill="rgba(11, 11, 11, 0.92)" stroke="#D4AF37" strokeWidth="4.8" />
          <circle cx="50" cy="50" r="6" fill="#E3C46A" />
        </svg>
        <span className="gold-hairline-wing is-right" />
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={reduce ? false : { scaleX: 0, opacity: 0 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.9, delay, ease: LUX_EASE }}
      style={{
        height: 1,
        width: '100%',
        transformOrigin: 'left center',
        background: flush
          ? 'linear-gradient(90deg, rgba(227, 196, 106, 0.7), rgba(212, 175, 55, 0.25) 48%, transparent 92%)'
          : 'linear-gradient(90deg, rgba(227,196,106,0.52), rgba(212, 175, 55,0.18), transparent)',
        ...style,
      }}
      aria-hidden="true"
    />
  )
}

export function ScrubbedMarquee({ items, baseVelocity = -42, className = '' }) {
  const reduce = useReducedMotion()
  const x = useMotionValue(0)
  const trackRef = useRef(null)

  useAnimationFrame((_, delta) => {
    if (reduce || !trackRef.current) return
    const chunkWidth = trackRef.current.scrollWidth / 3
    if (!chunkWidth) return
    let next = x.get() + baseVelocity * (delta / 1000)
    if (next <= -chunkWidth) next += chunkWidth
    if (next > 0) next -= chunkWidth
    x.set(next)
  })

  return (
    <div className={`marquee-band ${className}`.trim()}>
      <motion.div ref={trackRef} className="marquee-track" style={{ x }}>
        {[0, 1, 2].map((dup) => (
          <div key={dup} className="marquee-chunk" aria-hidden={dup > 0}>
            {items.map((text, idx) => (
              <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: 32 }}>
                <span>{text}</span>
                <span className="marquee-dot" />
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  )
}

export function AnimatedCounter({ to, suffix = '', duration = 0.45 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.05 })
  const reduce = useReducedMotion()
  const seed = Math.round(to * 0.85)
  const [val, setVal] = useState(reduce ? to : seed)

  useEffect(() => {
    if (!inView || reduce) {
      if (reduce) setVal(to)
      return
    }
    let start = null
    let raf = 0
    const step = (ts) => {
      if (!start) start = ts
      const p = Math.min(1, (ts - start) / (duration * 1000))
      if (p >= 0.92) {
        setVal(to)
        return
      }
      const eased = 1 - Math.pow(1 - p / 0.92, 4)
      setVal(Math.round(seed + (to - seed) * eased))
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [inView, to, seed, duration, reduce])

  return (
    <span ref={ref}>
      {val}
      {suffix}
    </span>
  )
}
