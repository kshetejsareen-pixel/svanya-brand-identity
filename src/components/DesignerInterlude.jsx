import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { CUSPED_DIAMOND_D, PatternFrieze } from './PatternSystem.jsx'
import { Cue, GoldHairline, SplitLineReveal } from './MotionPrimitives.jsx'

export default function DesignerInterlude({
  id,
  indexLabel,
  headline,
  body,
  axioms = [],
  pullQuote,
  nextLabel,
  onNext,
  tone = 'obsidian',
  frieze = 'p01',
}) {
  const trackRef = useRef(null)
  const reduce = useReducedMotion()
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 961px)').matches : true
  )

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 961px)')
    const onChange = () => setIsDesktop(mq.matches)
    onChange()
    if (mq.addEventListener) {
      mq.addEventListener('change', onChange)
      return () => mq.removeEventListener('change', onChange)
    }
    mq.addListener(onChange)
    return () => mq.removeListener(onChange)
  }, [])

  const activePin = isDesktop && !reduce

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start end', 'end start'],
  })

  const stageOpacity = useTransform(scrollYProgress, [0, 0.14, 0.66, 0.96], [0.45, 1, 1, 0.38])
  const stageScale = useTransform(scrollYProgress, [0, 0.14, 0.66, 0.96], [0.985, 1, 1, 0.976])
  const veilY = useTransform(scrollYProgress, [0, 1], [-24, 24])
  const friezeY = useTransform(scrollYProgress, [0, 1], [-14, 14])
  const diamondRotate = useTransform(scrollYProgress, [0.15, 0.42, 0.58, 0.85], [-28, 0, 24, 52])
  const diamondScale = useTransform(scrollYProgress, [0.15, 0.42, 0.58, 0.85], [0.86, 1.06, 1, 0.94])
  const headlineY = useTransform(scrollYProgress, [0.18, 0.42, 0.58, 0.88], [14, 0, 0, -10])
  const quoteY = useTransform(scrollYProgress, [0.22, 0.42, 0.58, 0.88], [12, 0, 0, -8])
  const quoteOpacity = useTransform(scrollYProgress, [0.2, 0.36, 0.64, 0.92], [0.78, 1, 1, 0.52])

  return (
    <section id={id} ref={trackRef} className={`designer-interlude tone-${tone}`}>
      <div className="designer-interlude-veil-clip" aria-hidden="true">
        <motion.div className="designer-interlude-veil" style={activePin ? { y: veilY } : undefined} />
      </div>

      <div className="designer-interlude-stage">
        <motion.div className="designer-interlude-frieze-wrap" style={activePin ? { y: friezeY } : undefined}>
          <PatternFrieze pattern={frieze} className="designer-interlude-frieze" />
        </motion.div>

        <motion.div
          className="designer-interlude-inner"
          style={activePin ? { opacity: stageOpacity, scale: stageScale } : undefined}
        >
          <Cue delay={0.04} y={14}>
            <div className="designer-interlude-kicker">
              <motion.svg
                width="14"
                height="14"
                viewBox="0 0 100 100"
                aria-hidden="true"
                style={activePin ? { rotate: diamondRotate, scale: diamondScale } : undefined}
              >
                <path
                  d={CUSPED_DIAMOND_D}
                  fill="rgba(11, 11, 11, 0.9)"
                  stroke="#D4AF37"
                  strokeWidth="6"
                />
                <circle cx="50" cy="50" r="8" fill="#E3C46A" />
              </motion.svg>
              <span>{indexLabel}</span>
            </div>
          </Cue>

          <motion.div style={activePin ? { y: headlineY } : undefined}>
            <SplitLineReveal as="h2" className="designer-interlude-headline" delay={0.1}>
              {headline}
            </SplitLineReveal>
          </motion.div>

          <GoldHairline flush delay={0.18} style={{ margin: '30px 0 26px' }} />

          <Cue delay={0.22} y={16}>
            <p className="designer-interlude-body">{body}</p>
          </Cue>

          {axioms.length > 0 && (
            <Cue delay={0.28} y={16}>
              <div className="designer-interlude-axioms">
                {axioms.map((ax, idx) => (
                  <div key={ax.title || ax.num || idx} className="designer-interlude-axiom">
                    <div className="designer-interlude-axiom-title">{ax.title || ax.num}</div>
                    <p className="designer-interlude-axiom-copy">{ax.copy}</p>
                  </div>
                ))}
              </div>
            </Cue>
          )}

          {(pullQuote || onNext) && (
            <Cue delay={0.14} y={14}>
              <div className="designer-interlude-footer">
                {pullQuote && (
                  <motion.p
                    className="designer-interlude-quote"
                    style={activePin ? { y: quoteY, opacity: quoteOpacity } : undefined}
                  >
                    {pullQuote}
                  </motion.p>
                )}
                {onNext && (
                  <div className="designer-interlude-actions">
                    <button
                      type="button"
                      className="stage-sun-next"
                      onClick={onNext}
                      data-cursor="Next Act"
                    >
                      <span className="stage-cue-pin" />
                      <span>{nextLabel}</span>
                    </button>
                  </div>
                )}
              </div>
            </Cue>
          )}
        </motion.div>
      </div>
    </section>
  )
}
