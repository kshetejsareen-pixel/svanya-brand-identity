import { useEffect, useRef, useState } from 'react'
import { useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import { TYPE_ROLES } from '../data/brandData.js'
import { Cue, SplitLineReveal } from '../components/MotionPrimitives.jsx'

/**
 * Scene 08 — Typography · "One Line, Six Sizes".
 * One sentence steps down through the six type roles, largest to smallest, as you scroll.
 * Only transform and opacity move on scroll; the active step is switched by class, so the
 * motion is eased by CSS and reverses cleanly when scrolling back up.
 */
const STEP_ORDER = ['headline', 'subhead', 'voice', 'label', 'body-sample', 'detail']
const STEPS = STEP_ORDER.map((cls) => TYPE_ROLES.find((r) => r.cls === cls)).filter(Boolean)
const LINE = TYPE_ROLES.find((r) => r.cls === 'voice')?.sample ?? ''
const LAST = STEPS.length - 1

/** True on narrow screens and for reduced motion: show all six sizes stacked, no pinning. */
function useStackedLayout(reduce) {
  const [narrow, setNarrow] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 960px)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 960px)')
    const onChange = (e) => setNarrow(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return Boolean(reduce) || narrow
}

export default function TypographySection({ onNext }) {
  const reduce = useReducedMotion()
  const stacked = useStackedLayout(reduce)
  const trackRef = useRef(null)
  const [active, setActive] = useState(0)

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const next = Math.min(LAST, Math.max(0, Math.floor(v * STEPS.length)))
    setActive((prev) => (prev === next ? prev : next))
  })

  const jumpTo = (i) => {
    const el = trackRef.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const span = Math.max(0, el.offsetHeight - window.innerHeight)
    window.scrollTo({ top: top + span * ((i + 0.5) / STEPS.length), behavior: 'smooth' })
  }

  const current = STEPS[active]

  return (
    <section
      id="typography"
      ref={trackRef}
      className={`chapter-section type-cascade${stacked ? ' is-stacked' : ''}`}
      data-glow-live
    >
      <div className="type-cascade-stage">
        <div className="chapter-inner type-cascade-inner">
          <div className="section-header-grid type-cascade-head">
            <div>
              <Cue delay={0.04} y={14}>
                <ChapterCrest label="Typography" />
              </Cue>
              <SplitLineReveal
                as="h2"
                className="display-h1"
                style={{ fontSize: 'clamp(34px, 3.8vw, 58px)' }}
                delay={0.12}
              >
                Two voices. Zero noise.
              </SplitLineReveal>
            </div>
            <Cue delay={0.22} y={16}>
              <p className="lead-copy" style={{ marginTop: 0 }}>
                <b>The Seasons</b> (shown via Cormorant Garamond) sets heads and one italic voice line.{' '}
                <b>Hanken Grotesk</b> sets dishes, ₹ figures, and notes.
              </p>
            </Cue>
          </div>

          <div className="type-cascade-body">
            <ol className="type-ruler" aria-label="The six type sizes">
              {STEPS.map((r, i) => (
                <li key={r.cls}>
                  <button
                    type="button"
                    className={`type-ruler-tick${i === active ? ' is-on' : ''}${i < active ? ' is-passed' : ''}`}
                    onClick={() => jumpTo(i)}
                    aria-current={i === active ? 'step' : undefined}
                    data-cursor="Size"
                  >
                    <span className="type-ruler-bar" aria-hidden="true" />
                    <span className="type-ruler-num">{r.num}</span>
                    <span className="type-ruler-text">
                      <b>{r.role}</b>
                      <i>{r.size}</i>
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            <div className="type-cascade-line">
              {/* A calm patch: the diamond glow stays clear of this area so the small sizes stay legible. */}
              <div className="type-reading-plate" data-glow-clear aria-hidden="true" />
              {STEPS.map((r, i) => (
                <div
                  key={r.cls}
                  className={`type-step is-${r.cls} ${i === active ? 'is-active' : i < active ? 'is-past' : 'is-next'}`}
                >
                  <span className="type-step-meta">
                    {r.num} · {r.role} · {r.size} · {r.spec}
                  </span>
                  <p className={`type-layer is-${r.cls}`} aria-hidden={i > 0 ? true : undefined}>
                    {LINE}
                    {r.cls === 'detail' && <span className="type-layer-detail">{r.sample}</span>}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="type-cascade-foot">
            <div className="type-foot-caption" aria-live="polite">
              <span key={active} className="type-foot-cap-in">
                <span className="type-foot-role">
                  {current.num} · {current.role}
                </span>
                <span className="type-foot-size">{current.size}</span>
                <span>{current.spec}</span>
              </span>
            </div>
            <div className="type-foot-actions">
              <a className="pill-btn" href="./fonts/CormorantGaramond-Variable.ttf" download>
                Download Cormorant TTF
              </a>
              <a className="pill-btn" href="./fonts/HankenGrotesk-Variable.ttf" download>
                Download Hanken TTF
              </a>
              {onNext && (
                <button
                  type="button"
                  className={`stage-sun-next type-foot-next${active === LAST || stacked ? ' is-ready' : ''}`}
                  onClick={onNext}
                  data-cursor="Next Act"
                  tabIndex={active === LAST || stacked ? 0 : -1}
                >
                  <span className="stage-cue-pin" />
                  <span>Discover the City Firsts ↓</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
