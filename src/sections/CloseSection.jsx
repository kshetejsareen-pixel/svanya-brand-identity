import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import PaintArc from '../components/PaintArc.jsx'
import { StarLatticeHalo, PatternFrieze } from '../components/PatternSystem.jsx'
import { DRIFT_TEST_ITEMS } from '../data/brandData.js'
import { Cue, FilmChapterEnvelope, LUX_EASE, SplitLineReveal } from '../components/MotionPrimitives.jsx'
import { useBeatProgress } from '../components/useBeatProgress.js'

const ALL_VERIFIED = Object.fromEntries(DRIFT_TEST_ITEMS.map((item) => [item.id, true]))

// Scene 11 script (seconds after arrival), one lead at a time:
//   0.10 crest -> 0.30 headline -> 0.95 lead -> 1.10 the Drift Test panel
//   1.60 dial wakes; the six house checks then tick one by one, 0.5s apart, and the dial fills to 100%
const T = { crest: 0.1, head: 0.3, lead: 0.95, panel: 1.1, checks: 1.7, checkStep: 0.5 }

export default function CloseSection({ onTop, onExploreWorld }) {
  const reduce = useReducedMotion()
  const [checked, setChecked] = useState(() => (reduce ? ALL_VERIFIED : {}))
  const driftRef = useRef(null)
  const driftInView = useInView(driftRef, { once: true, amount: 0.55 })
  const ran = useRef(false)

  useEffect(() => {
    if (!driftInView || ran.current) return undefined
    ran.current = true
    if (reduce) {
      setChecked(ALL_VERIFIED)
      return undefined
    }
    const timers = DRIFT_TEST_ITEMS.map((item, i) =>
      window.setTimeout(
        () => setChecked((prev) => ({ ...prev, [item.id]: true })),
        (T.checks + i * T.checkStep) * 1000,
      ),
    )
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [driftInView, reduce])
  const finaleWrapRef = useRef(null)
  const finaleRef = useRef(null)
  const finaleInView = useInView(finaleRef, { once: true, amount: 0.35 })
  const finaleReady = reduce || finaleInView

  const { scrollYProgress: finaleScroll } = useScroll({
    target: finaleWrapRef,
    offset: ['start end', 'end end'],
  })
  // The settle plays through once the finale starts to arrive.
  const finaleProgress = useBeatProgress(finaleScroll, [0, 1], { bounds: [0.2], min: 1, max: 1.4 })

  const cameraScale = useTransform(finaleProgress, [0, 0.6, 0.88, 1], [0.955, 0.992, 1, 1])
  const cameraY = useTransform(finaleProgress, [0, 0.6, 0.88, 1], [24, 4, 0, 0])
  const cameraOpacity = useTransform(finaleProgress, [0, 0.6, 0.88, 1], [0.45, 1, 1, 1])

  const toggle = (id) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }))
  const verifyAll = () => setChecked(ALL_VERIFIED)
  const resetAll = () => setChecked({})
  const count = DRIFT_TEST_ITEMS.filter((i) => checked[i.id]).length
  const pct = Math.round((count / DRIFT_TEST_ITEMS.length) * 100)

  return (
    <section id="close" className="chapter-section" style={{ paddingBottom: 140 }}>
      <FilmChapterEnvelope className="chapter-inner" exitFade={false}>
        <div className="section-header-grid">
          <div>
            <Cue delay={T.crest} y={14}>
              <ChapterCrest label="House Standard" />
            </Cue>
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }} delay={T.head}>
              The Drift Test
            </SplitLineReveal>
          </div>
          <Cue delay={T.lead} y={16}>
            <p className="lead-copy" style={{ marginTop: 0 }}>
              Six quiet checks before opening night — and before any new city opens.
            </p>
          </Cue>
        </div>

        <Cue
          ref={driftRef}
          delay={T.panel}
          y={20}
          style={{
            display: 'grid',
            gridTemplateColumns: '300px 1fr',
            gap: 44,
            alignItems: 'center',
            padding: '28px 0 26px',
            borderTop: '1px solid rgba(212, 175, 55, 0.25)',
            borderBottom: '1px solid rgba(212, 175, 55, 0.18)',
          }}
          className="drift-grid"
        >
          <div style={{ display: 'grid', placeItems: 'center' }}>
            <div className="drift-dial" style={{ position: 'relative', width: 210, height: 210, display: 'grid', placeItems: 'center' }}>
              <svg viewBox="0 0 120 120" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(236,229,216,0.1)" strokeWidth="2.5" />
                <motion.circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="#E3C46A"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 52}
                  animate={{ strokeDashoffset: 2 * Math.PI * 52 * (1 - pct / 100) }}
                  transition={{ duration: 0.65, ease: LUX_EASE }}
                />
              </svg>
              <div style={{ position: 'absolute', textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--serif)', fontSize: 54, fontWeight: 300, color: 'var(--gold-pale)', lineHeight: 1 }}>
                  {pct}%
                </div>
                <div style={{ fontSize: 13.5, letterSpacing: '0.03em', textTransform: 'none', color: 'var(--mute)', marginTop: 4 }}>
                  House Alignment
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="drift-controls-bar">
              <span className="drift-controls-status">
                {count} / {DRIFT_TEST_ITEMS.length} {count === DRIFT_TEST_ITEMS.length ? '· Ready for Service' : '· Checks Held'}
              </span>
              <div className="drift-controls-actions">
                <button
                  type="button"
                  className="drift-ctrl-btn"
                  onClick={verifyAll}
                  disabled={count === DRIFT_TEST_ITEMS.length}
                >
                  Check All
                </button>
                <span className="drift-ctrl-sep" aria-hidden="true">/</span>
                <button
                  type="button"
                  className="drift-ctrl-btn"
                  onClick={resetAll}
                  disabled={count === 0}
                >
                  Clear
                </button>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--line)' }}>
            {DRIFT_TEST_ITEMS.map((item) => {
              const on = !!checked[item.id]
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  className={`drift-row ${on ? 'is-checked' : ''}`}
                  onClick={() => toggle(item.id)}
                  whileTap={{ scale: 0.99 }}
                  data-cursor={on ? 'Checked' : 'Verify'}
                >
                  <span
                    className="drift-check-circle"
                    style={{
                      border: `1px solid ${on ? 'var(--gold-pale)' : 'var(--mute)'}`,
                      background: on ? 'var(--gold)' : 'transparent',
                    }}
                  >
                    {on ? '✓' : ''}
                  </span>
                  <span className="drift-area">
                    {item.area}
                  </span>
                  <span className="drift-desc" style={{ color: on ? 'var(--bone)' : 'var(--mute)' }}>{item.check}</span>
                </motion.button>
              )
            })}
            </div>
          </div>
        </Cue>

        {/* Closing Finale */}
        <div
          ref={finaleWrapRef}
          className="close-finale-wrap"
          style={{ marginTop: 56, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
        >
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: '42%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 'min(540px, 90vw)',
              height: 420,
              background: 'radial-gradient(circle, rgba(212, 175, 55, 0.14) 0%, rgba(212, 175, 55, 0.04) 44%, transparent 72%)',
              filter: 'blur(26px)',
              pointerEvents: 'none',
            }}
          />

          <div
            ref={finaleRef}
            data-mark-dock="close"
            data-dock-mode="handoff"
            style={{ position: 'relative', width: 'min(290px, 58vw)', aspectRatio: '1020/1007' }}
          >
            <StarLatticeHalo />
            {finaleReady && <PaintArc delay={0.1} replayKey={100} />}
            <motion.div
              className="pa-inner-fit"
              initial={reduce ? false : { opacity: 0, filter: 'blur(8px)' }}
              animate={finaleReady ? { opacity: 1, filter: 'blur(0px)' } : {}}
              transition={{ duration: 1.2, delay: 1.85, ease: [0.32, 0.72, 0, 1] }}
            >
              <div className="mask-el m-wname lus-surface lus-surface-crisp" />
            </motion.div>
            <motion.div
              className="pa-inner-fit"
              initial={reduce ? false : { opacity: 0, filter: 'blur(8px)' }}
              animate={finaleReady ? { opacity: 1, filter: 'blur(0px)' } : {}}
              transition={{ duration: 1.2, delay: 2.2, ease: [0.32, 0.72, 0, 1] }}
            >
              <div className="mask-el m-desc lus-surface lus-surface-crisp" />
            </motion.div>
          </div>

          <motion.div
            className="close-finale-camera"
            style={reduce ? undefined : { scale: cameraScale, y: cameraY, opacity: cameraOpacity }}
          >
            <span className="eyebrow" style={{ marginTop: 24 }}>Vizianagaram · Opening Night</span>
            <SplitLineReveal as="h3" className="close-finale-headline" delay={0.12}>
              The fire is lit. <em className="gold-word">The arc stays open.</em>
            </SplitLineReveal>
            <p className="close-finale-whisper">
              Eighty-four seats, live hearth smoke, and Vizianagaram’s first taste of Svanya — from the house of Hotel SVN Lake Palace.
            </p>
            <div className="close-finale-meta">
              84 Seats · Brass &amp; Charcoal · Hotel SVN Lake Palace
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14, marginTop: 28 }}>
              <button type="button" className="cta-gold" data-cursor="Top" onClick={onTop}>
                <span>Return to Opening ↑</span>
              </button>
              {onExploreWorld && (
                <button type="button" className="pill-btn" data-cursor="World" onClick={onExploreWorld}>
                  Revisit the Brand World ↑
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </FilmChapterEnvelope>
      <PatternFrieze pattern="p02" className="pattern-frieze-close-footer" />
    </section>
  )
}
