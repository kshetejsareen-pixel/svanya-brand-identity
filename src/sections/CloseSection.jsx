import { useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import PaintArc from '../components/PaintArc.jsx'
import { DRIFT_TEST_ITEMS } from '../data/brandData.js'
import { LUX_EASE, SplitLineReveal } from '../components/MotionPrimitives.jsx'

export default function CloseSection({ onTop }) {
  const [checked, setChecked] = useState({ 'dt-1': true, 'dt-2': true })
  const finaleRef = useRef(null)
  const finaleInView = useInView(finaleRef, { once: true, amount: 0.4 })

  const toggle = (id) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }))
  const count = DRIFT_TEST_ITEMS.filter((i) => checked[i.id]).length
  const pct = Math.round((count / DRIFT_TEST_ITEMS.length) * 100)

  return (
    <section id="close" className="chapter-section" style={{ paddingBottom: 140 }}>
      <div className="chapter-inner">
        <div className="section-header-grid">
          <div>
            <ChapterCrest roman="VIII" label="Chapter VIII · Six-Month Stewardship" />
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }}>
              The Drift Test
            </SplitLineReveal>
          </div>
          <p className="lead-copy" style={{ marginTop: 0 }}>
            Every six months — and before opening a new city across Andhra Pradesh — audit the dining room against
            these six checks so Svanya never drifts from the house that built it.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '300px 1fr',
            gap: 40,
            alignItems: 'center',
            padding: 32,
            border: '1px solid rgba(201, 162, 39, 0.25)',
            background: 'rgba(15, 14, 11, 0.72)',
          }}
          className="drift-grid"
        >
          <div style={{ display: 'grid', placeItems: 'center' }}>
            <div style={{ position: 'relative', width: 210, height: 210, display: 'grid', placeItems: 'center' }}>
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
                <div style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--mute)', marginTop: 4 }}>
                  Coherence Score
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 10 }}>
            {DRIFT_TEST_ITEMS.map((item) => {
              const on = !!checked[item.id]
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => toggle(item.id)}
                  whileTap={{ scale: 0.99 }}
                  data-cursor={on ? 'CHECKED' : 'VERIFY'}
                  style={{
                    textAlign: 'left',
                    display: 'grid',
                    gridTemplateColumns: '26px 150px 1fr',
                    gap: 14,
                    alignItems: 'center',
                    padding: '13px 16px',
                    border: `1px solid ${on ? 'rgba(227, 196, 106, 0.55)' : 'var(--line)'}`,
                    background: on ? 'rgba(201, 162, 39, 0.08)' : 'rgba(11, 11, 11, 0.55)',
                    transition: 'border-color 0.3s, background 0.3s',
                  }}
                >
                  <span
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      border: `1px solid ${on ? 'var(--gold-pale)' : 'var(--mute)'}`,
                      background: on ? 'var(--gold)' : 'transparent',
                      display: 'grid',
                      placeItems: 'center',
                      color: '#0B0B0B',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {on ? '✓' : ''}
                  </span>
                  <span style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--gold-light)' }}>
                    {item.area}
                  </span>
                  <span style={{ fontSize: 13.5, color: on ? 'var(--bone)' : 'var(--mute)' }}>{item.check}</span>
                </motion.button>
              )
            })}
          </div>
        </div>

        {/* Closing Finale */}
        <div
          ref={finaleRef}
          style={{ marginTop: 88, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
        >
          <div
            data-mark-dock="close"
            data-dock-mode="handoff"
            style={{ position: 'relative', width: 'min(290px, 58vw)', aspectRatio: '1020/1007' }}
          >
            {finaleInView && <PaintArc delay={0.15} replayKey={100} />}
            <motion.div
              className="pa-layer lk-word"
              initial={{ opacity: 0, filter: 'blur(8px)' }}
              animate={finaleInView ? { opacity: 1, filter: 'blur(0px)' } : {}}
              transition={{ duration: 1.1, delay: 1.6, ease: LUX_EASE }}
            >
              <div className="mask-el m-lockup lus-surface" />
            </motion.div>
            <motion.div
              className="pa-layer lk-desc"
              initial={{ opacity: 0, filter: 'blur(8px)' }}
              animate={finaleInView ? { opacity: 1, filter: 'blur(0px)' } : {}}
              transition={{ duration: 1.1, delay: 1.9, ease: LUX_EASE }}
            >
              <div className="mask-el m-lockup lus-surface" />
            </motion.div>
          </div>

          <span className="eyebrow" style={{ marginTop: 24 }}>End of Brand Identity System</span>
          <p
            style={{
              fontFamily: 'var(--serif)',
              fontStyle: 'italic',
              fontWeight: 300,
              fontSize: 'clamp(24px, 2.8vw, 36px)',
              color: 'var(--bone)',
              margin: '12px 0 6px',
            }}
          >
            Start from the supplied files, and leave the arc open.
          </p>
          <p style={{ fontSize: 13, color: 'var(--mute)', margin: 0 }}>
            Prepared for Hotel SVN Lake Palace, Vizianagaram · Svanya Modern Indian Kitchen
          </p>

          <button type="button" className="cta-gold" style={{ marginTop: 28 }} data-cursor="TOP" onClick={onTop}>
            <span>Return to Opening</span>
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
              <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  )
}
