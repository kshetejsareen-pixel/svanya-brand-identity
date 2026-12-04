import { useEffect, useRef, useState } from 'react'
import {
  motion,
  useMotionValue,
  useSpring,
  useScroll,
  useVelocity,
  useAnimationFrame,
  useInView,
  useReducedMotion,
} from 'framer-motion'

export const LUX_EASE = [0.22, 1, 0.36, 1]

export function TiltCard({ children, className = '', style = {}, cursor = '', onClick, maxTilt = 7 }) {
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
      {children}
    </motion.div>
  )
}

export function CurtainImage({ src, alt, className = '', delay = 0 }) {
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
        initial={reduce ? false : { scale: 1.1 }}
        whileInView={{ scale: 1 }}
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

export function GoldHairline({ delay = 0, style = {} }) {
  const reduce = useReducedMotion()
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
        background: 'linear-gradient(90deg, rgba(227,196,106,0.52), rgba(201,162,39,0.18), transparent)',
        ...style,
      }}
      aria-hidden="true"
    />
  )
}

export function ScrubbedMarquee({ items, baseVelocity = -42 }) {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const scrollVelocity = useVelocity(scrollY)
  const smoothVel = useSpring(scrollVelocity, { damping: 50, stiffness: 320 })
  const x = useMotionValue(0)
  const trackRef = useRef(null)

  useAnimationFrame((_, delta) => {
    if (reduce || !trackRef.current) return
    const chunkWidth = trackRef.current.scrollWidth / 2
    if (!chunkWidth) return
    const velBoost = smoothVel.get() * 0.045
    let next = x.get() + (baseVelocity - velBoost) * (delta / 1000)
    if (next <= -chunkWidth) next += chunkWidth
    if (next > 0) next -= chunkWidth
    x.set(next)
  })

  return (
    <div className="marquee-band">
      <motion.div ref={trackRef} className="marquee-track" style={{ x }}>
        {[0, 1].map((dup) => (
          <div key={dup} className="marquee-chunk" aria-hidden={dup === 1}>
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

export function AnimatedCounter({ to, suffix = '', duration = 1.4 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const reduce = useReducedMotion()
  const [val, setVal] = useState(reduce ? to : 0)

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
      const eased = 1 - Math.pow(1 - p, 4)
      setVal(Math.round(to * eased))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [inView, to, duration, reduce])

  return (
    <span ref={ref}>
      {val}
      {suffix}
    </span>
  )
}
