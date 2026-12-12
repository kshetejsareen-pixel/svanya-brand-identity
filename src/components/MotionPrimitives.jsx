import { forwardRef, useEffect, useRef, useState } from 'react'
import {
  motion,
  useMotionValue,
  useSpring,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion'
import { CUSPED_DIAMOND_D, JaliGlareOverlay } from './PatternSystem.jsx'
import { useBeatProgress } from './useBeatProgress.js'
import { useKeptInView } from './sceneMemory.js'

export const LUX_EASE = [0.22, 1, 0.36, 1]
export const HERO_EASE = [0.32, 0.72, 0, 1]
export const REVEAL_VIEWPORT = { once: false, amount: 'some', margin: '48px 0px 48px 0px' }

/**
 * Scripted delays are measured from the moment the scene arrived (SceneChoreographer stamps it), so a
 * script plays in order on arrival, while an item revealed later by scrolling shows without waiting.
 */
export function remainingDelay(el, delay) {
  if (!delay || !el || typeof el.closest !== 'function') return delay || 0
  const sec = el.closest('.page-shell > section')
  const at = sec && Number(sec.dataset.arrivedAt)
  if (!at) return delay
  return Math.max(0, delay - (performance.now() - at) / 1000)
}

/**
 * Cinema Cue: stages individual "actors" (title, lead, rule, props, quotes) along a time-ordered film beat.
 * Uses subtle translation + opacity with reversible viewport triggers and zero layout thrash.
 */
export const Cue = forwardRef(function Cue(
  {
    children,
    delay = 0,
    y = 20,
    x = 0,
    scale = 1,
    duration = 0.97,
    amount: _amount,
    className = '',
    style = {},
    as = 'div',
    ...rest
  },
  forwardedRef,
) {
  const localRef = useRef(null)
  const reduce = useReducedMotion()
  const inView = useKeptInView(localRef, REVEAL_VIEWPORT)
  const shown = reduce || inView
  const Comp = motion[as] || motion.div

  const setRefs = (node) => {
    localRef.current = node
    if (typeof forwardedRef === 'function') forwardedRef(node)
    else if (forwardedRef) forwardedRef.current = node
  }

  return (
    <Comp
      ref={setRefs}
      className={className}
      style={style}
      initial={false}
      animate={
        reduce
          ? undefined
          : shown
            ? { opacity: 1, y: 0, x: 0, scale: 1 }
            : { opacity: 0, y, x, scale }
      }
      transition={
        reduce
          ? undefined
          : {
              duration: shown ? duration : 0.16,
              delay: shown ? remainingDelay(localRef.current, delay) : 0,
              ease: shown ? LUX_EASE : 'linear',
            }
      }
      {...rest}
    >
      {children}
    </Comp>
  )
})

export function TiltCard({ children, className = '', style = {}, cursor = '', onClick, maxTilt = 7, jaliGlare = false }) {
  const cardRef = useRef(null)
  const reduce = useReducedMotion()
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const srx = useSpring(rx, { stiffness: 220, damping: 24 })
  const sry = useSpring(ry, { stiffness: 220, damping: 24 })

  const handleMove = (e) => {
    if (reduce || !cardRef.current) return
    const r = cardRef.current.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    rx.set((0.5 - py) * maxTilt * 2)
    ry.set((px - 0.5) * maxTilt * 2)
    // straight to CSS: no React render per mouse move
    cardRef.current.style.setProperty('--mx', `${px * 100}%`)
    cardRef.current.style.setProperty('--my', `${py * 100}%`)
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
          background: `radial-gradient(320px circle at var(--mx, 50%) var(--my, 50%), rgba(255, 243, 196, 0.16), transparent 65%)`,
        }}
      />
      {jaliGlare && <JaliGlareOverlay />}
      {children}
    </motion.div>
  )
}

export function SpecularSweep({ active = true, delay = 0.08, className = '' }) {
  const reduce = useReducedMotion()
  if (reduce) return null

  return (
    <motion.span
      className={`specular-sweep-beam ${className}`.trim()}
      aria-hidden="true"
      initial={{ x: '-125%', opacity: 0 }}
      animate={active ? { x: '145%', opacity: [0, 0.9, 0.9, 0] } : { x: '-125%', opacity: 0 }}
      transition={{ duration: 1.42, delay, ease: HERO_EASE }}
    />
  )
}

export function CurtainImage({
  src,
  alt,
  className = '',
  delay = 0,
  zoom = 1,
  focus = '50% 50%',
  iris = 'aperture',
  ratio,
}) {
  const frameRef = useRef(null)
  const reduce = useReducedMotion()
  const inView = useKeptInView(frameRef, REVEAL_VIEWPORT)
  const shown = reduce || inView

  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ['start end', 'end start'],
  })
  const dollyScale = useTransform(scrollYProgress, [0, 1], [zoom * 1.07, zoom])

  const closedClip =
    iris === 'circle' ? 'circle(18% at 50% 50%)' : 'inset(14% 10% 14% 10% round 4px)'
  const openClip =
    iris === 'circle' ? 'circle(78% at 50% 50%)' : 'inset(0% 0% 0% 0% round 0px)'

  // Scripted scenes pass real delays, so the stagger is no longer squeezed into a quarter second.
  const clampedDelay = shown ? remainingDelay(frameRef.current, delay) : 0

  return (
    <motion.div
      ref={frameRef}
      className={`curtain-frame ${className}`.trim()}
      style={ratio ? { aspectRatio: ratio } : undefined}
      initial={false}
      animate={
        reduce
          ? undefined
          : shown
            ? { clipPath: openClip, opacity: 1 }
            : { clipPath: closedClip, opacity: 0.25 }
      }
      transition={
        reduce
          ? undefined
          : {
              duration: shown ? 1.05 : 0.16,
              delay: shown ? clampedDelay : 0,
              ease: shown ? LUX_EASE : 'linear',
            }
      }
    >
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        style={{
          objectPosition: focus,
          transformOrigin: focus,
          scale: reduce ? zoom : dollyScale,
        }}
      />
      <SpecularSweep active={shown} delay={clampedDelay + 0.08} />
    </motion.div>
  )
}

export function SplitLineReveal({ children, delay = 0, as = 'div', className = '', style = {}, ...rest }) {
  const wrapRef = useRef(null)
  const reduce = useReducedMotion()
  const inView = useKeptInView(wrapRef, REVEAL_VIEWPORT)
  const shown = reduce || inView
  const Comp = motion[as] || motion.div

  return (
    <div
      ref={wrapRef}
      style={{ overflow: 'hidden', paddingBottom: '0.08em', marginBottom: '-0.08em' }}
    >
      <Comp
        className={className}
        style={style}
        initial={false}
        animate={
          reduce
            ? undefined
            : {
                y: shown ? '0%' : '92%',
                opacity: shown ? 1 : 0.04,
              }
        }
        transition={
          reduce
            ? undefined
            : {
                duration: shown ? 1.15 : 0.16,
                delay: shown ? remainingDelay(wrapRef.current, delay) : 0,
                ease: shown ? LUX_EASE : 'linear',
              }
        }
        {...rest}
      >
        {children}
      </Comp>
    </div>
  )
}

export function RevealCard({ children, className = '', style = {}, delay = 0, ...rest }) {
  const localRef = useRef(null)
  const reduce = useReducedMotion()
  const inView = useKeptInView(localRef, REVEAL_VIEWPORT)
  const shown = reduce || inView

  return (
    <motion.div
      ref={localRef}
      className={className}
      style={style}
      initial={false}
      animate={reduce ? undefined : shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
      transition={
        reduce
          ? undefined
          : {
              duration: shown ? 0.92 : 0.16,
              delay: shown ? remainingDelay(localRef.current, delay) : 0,
              ease: shown ? LUX_EASE : 'linear',
            }
      }
      {...rest}
    >
      {children}
    </motion.div>
  )
}

export function GoldHairline({ delay: delayProp = 0, style = {}, ornament = false, flush = false }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const inView = useKeptInView(ref, REVEAL_VIEWPORT)
  const shown = reduce || inView
  const delay = shown ? remainingDelay(ref.current, delayProp) : delayProp

  if (ornament) {
    return (
      <motion.div
        ref={ref}
        className="gold-hairline-ornate"
        initial={false}
        animate={reduce ? undefined : shown ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
        transition={
          reduce
            ? undefined
            : {
                duration: shown ? 1.22 : 0.16,
                delay: shown ? delay : 0,
                ease: shown ? LUX_EASE : 'linear',
              }
        }
        style={style}
        aria-hidden="true"
      >
        <span className="gold-hairline-wing is-left">
          {!reduce && (
            <motion.span
              className="gold-hairline-sheen"
              initial={{ x: '-120%', opacity: 0 }}
              animate={shown ? { x: '340%', opacity: [0, 0.9, 0] } : { x: '-120%', opacity: 0 }}
              transition={{ duration: 1.28, delay: shown ? delay + 0.14 : 0, ease: HERO_EASE }}
            />
          )}
        </span>
        <motion.svg
          className="gold-hairline-diamond"
          width="18"
          height="18"
          viewBox="0 0 100 100"
          initial={false}
          animate={reduce ? undefined : { rotate: shown ? 0 : -45 }}
          transition={
            reduce
              ? undefined
              : {
                  duration: shown ? 1.15 : 0.16,
                  delay: shown ? delay + 0.06 : 0,
                  ease: shown ? LUX_EASE : 'linear',
                }
          }
        >
          <path d={CUSPED_DIAMOND_D} fill="rgba(11, 11, 11, 0.92)" stroke="#D4AF37" strokeWidth="4.8" />
          <circle cx="50" cy="50" r="6" fill="#E3C46A" />
        </motion.svg>
        <span className="gold-hairline-wing is-right">
          {!reduce && (
            <motion.span
              className="gold-hairline-sheen"
              initial={{ x: '-120%', opacity: 0 }}
              animate={shown ? { x: '340%', opacity: [0, 0.9, 0] } : { x: '-120%', opacity: 0 }}
              transition={{ duration: 1.28, delay: shown ? delay + 0.2 : 0, ease: HERO_EASE }}
            />
          )}
        </span>
      </motion.div>
    )
  }

  return (
    <motion.div
      ref={ref}
      className="gold-hairline-track"
      initial={false}
      animate={reduce ? undefined : shown ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
      transition={
        reduce
          ? undefined
          : {
              duration: shown ? 1.22 : 0.16,
              delay: shown ? delay : 0,
              ease: shown ? LUX_EASE : 'linear',
            }
      }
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
    >
      {!reduce && (
        <motion.span
          className="gold-hairline-sheen"
          initial={{ x: '-120%', opacity: 0 }}
          animate={shown ? { x: '340%', opacity: [0, 0.85, 0] } : { x: '-120%', opacity: 0 }}
          transition={{ duration: 1.28, delay: shown ? delay + 0.16 : 0, ease: HERO_EASE }}
        />
      )}
    </motion.div>
  )
}

/**
 * FilmChapterEnvelope: wraps chapter content in an untransformed scroll-measured track
 * so entrance/exit scale, lift, and opacity never shift scroll trigger geometry.
 */
export function FilmChapterEnvelope({
  children,
  className = 'chapter-inner',
  style = {},
  exitFade = true,
}) {
  const trackRef = useRef(null)
  const reduce = useReducedMotion()

  const { scrollYProgress: enterScroll } = useScroll({
    target: trackRef,
    offset: ['start 0.98', 'start 0.72'],
  })
  const { scrollYProgress: exitScroll } = useScroll({
    target: trackRef,
    offset: ['end 0.42', 'end 0.02'],
  })
  // Once a chapter starts to arrive or leave, it finishes on its own clock.
  const enterP = useBeatProgress(enterScroll, [0, 1], { bounds: [0.12], min: 0.8, max: 1 })
  const exitP = useBeatProgress(exitScroll, [0, 1], { bounds: [0.3], min: 0.8, max: 1.1, impact: false })

  const opacity = useTransform([enterP, exitP], ([en, ex]) => {
    const enterVal = 0.42 + 0.58 * en
    const exitMult = exitFade ? 1 - 0.64 * ex : 1
    return enterVal * exitMult
  })
  const scale = useTransform([enterP, exitP], ([en, ex]) => {
    return 0.982 + 0.018 * en - (exitFade ? 0.025 * ex : 0)
  })
  const y = useTransform([enterP, exitP], ([en, ex]) => {
    return 18 * (1 - en) - (exitFade ? 24 * ex : 0)
  })

  return (
    <div ref={trackRef} className={className} style={style}>
      <motion.div
        className="film-envelope-stage"
        style={reduce ? undefined : { opacity, scale, y }}
      >
        {children}
      </motion.div>
    </div>
  )
}

export function ParallaxLayer({
  children,
  speed = 28,
  scaleFrom = 1,
  scaleTo = 1,
  rotateFrom = 0,
  rotateTo = 0,
  className = '',
  style = {},
  ariaHidden = false,
}) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })

  const y = useTransform(scrollYProgress, [0, 1], [speed, -speed])
  const scale = useTransform(scrollYProgress, [0, 1], [scaleFrom, scaleTo])
  const rotate = useTransform(scrollYProgress, [0, 1], [rotateFrom, rotateTo])

  return (
    <motion.div
      ref={ref}
      className={className}
      style={reduce ? style : { y, scale, rotate, ...style }}
      aria-hidden={ariaHidden || undefined}
    >
      {children}
    </motion.div>
  )
}

export function ParallaxBleed({ src, alt = '', className = 'chapter-bleed', range = 7 }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const y = useTransform(scrollYProgress, [0, 1], [`-${range}%`, `${range}%`])

  return (
    <div ref={ref} className={className} aria-hidden={alt === '' ? true : undefined}>
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        style={reduce ? undefined : { y }}
      />
    </div>
  )
}

// Pure CSS: the browser glides the ribbon on its own, with nothing to measure per frame.
export function ScrubbedMarquee({ items, reverse = false, className = '' }) {
  return (
    <div className={`marquee-band ${className}`.trim()}>
      <div className={`marquee-track ${reverse ? 'is-reverse' : ''}`}>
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
      </div>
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
