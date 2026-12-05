import { useState } from 'react'
import { motion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import {
  HERO_QUESTIONS,
  PERSONALITY_TRAITS,
  STRATEGY_PILLARS,
} from '../data/brandData.js'
import {
  LUX_EASE,
  ScrubbedMarquee,
  SplitLineReveal,
  TiltCard,
} from '../components/MotionPrimitives.jsx'

export default function StrategySection() {
  const [heroQ, setHeroQ] = useState('A')
  const [activeTrait, setActiveTrait] = useState(0)

  return (
    <section id="strategy" className="chapter-section" style={{ paddingTop: 0 }}>
      <div className="chapter-bleed" aria-hidden="true">
        <img src="./img/r-sculpt.jpg" alt="" loading="lazy" />
      </div>
      <ScrubbedMarquee
        items={[
          'The kitchen keeps its promise',
          'Vizianagaram',
          'Est. 2007 Hotel SVN Lake Palace',
          '82–84 Covers',
          'Live Kitchen & Small Bar',
          'A host, never a brand',
        ]}
      />

      <div className="chapter-inner" style={{ paddingTop: 'clamp(72px, 9vh, 110px)' }}>
        <div className="section-header-grid">
          <div>
            <ChapterCrest roman="I" label="Chapter I · Soul & Strategy" />
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }}>
              The moment a restaurant has its own name, it stops being the hotel’s.
            </SplitLineReveal>
          </div>
          <div>
            <p className="lead-copy" style={{ marginTop: 0 }}>
              <b>The Brand Idea:</b> <i>The kitchen keeps its promise.</i> Every promise Svanya makes — from the open
              hearth to the final mint at the table — is one the kitchen can keep tonight and every night after.
            </p>
          </div>
        </div>

        {/* Sticky Editorial Split: Living Mark Dock + Strategy Pillars */}
        <div className="sticky-split">
          <div className="sticky-dock-col">
            <div
              className="mark-dock"
              data-mark-dock="strategy"
              data-dock-mode="full"
              data-dock-caption="The kitchen keeps its promise"
            >
              <div className="mark-dock-vitrine" />
            </div>
          </div>

          <div>
            {/* Purpose / Mission / Vision */}
            <div style={{ display: 'grid', gap: 20 }}>
              {STRATEGY_PILLARS.map((pillar, idx) => (
                <TiltCard key={pillar.key} className="pillar-card" cursor="INSPECT">
                  <motion.div
                    className="pillar-topline"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.9, delay: idx * 0.12, ease: LUX_EASE }}
                  />
                  <span className="eyebrow">{pillar.eyebrow}</span>
                  <h3 className="display-h3" style={{ fontSize: 'clamp(22px, 2.2vw, 30px)', lineHeight: 1.2 }}>
                    {pillar.headline}
                  </h3>
                  <p className="lead-copy" style={{ fontSize: 14, marginTop: 4 }}>
                    {pillar.body}
                  </p>
                </TiltCard>
              ))}
            </div>

            {/* Hero Question Interactive Selector */}
            <div style={{ marginTop: 48 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: 16 }}>
                <div>
                  <span className="eyebrow">Positioning · The Hero Question</span>
                  <h3 className="display-h3" style={{ marginTop: 10 }}>
                    The one question in a guest’s head Svanya must always answer.
                  </h3>
                </div>
                <span style={{ fontSize: 12, color: 'var(--mute)' }}>Click to compare</span>
              </div>

              <div className="hero-q-grid" style={{ gridTemplateColumns: '1fr', gap: 14 }}>
                {HERO_QUESTIONS.map((q) => {
                  const isOn = heroQ === q.id
                  return (
                    <button
                      key={q.id}
                      type="button"
                      className={`hero-q-btn ${isOn ? 'active' : ''}`}
                      data-cursor="SELECT"
                      onClick={() => setHeroQ(q.id)}
                    >
                      {isOn && (
                        <motion.div
                          layoutId="hero-q-glow"
                          style={{
                            position: 'absolute',
                            inset: 0,
                            borderRadius: 6,
                            border: '1px solid var(--gold-light)',
                            pointerEvents: 'none',
                          }}
                          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                        />
                      )}
                      <span className="eyebrow" style={{ fontSize: 10 }}>{q.tag}</span>
                      <div
                        style={{
                          fontFamily: 'var(--serif)',
                          fontSize: 'clamp(22px, 2vw, 28px)',
                          lineHeight: 1.15,
                          color: isOn ? 'var(--gold-pale)' : 'var(--bone)',
                          marginTop: 10,
                        }}
                      >
                        {q.question}
                      </div>
                      <p style={{ fontSize: 13, color: 'var(--mute)', margin: '8px 0 0', lineHeight: 1.55 }}>
                        {q.note}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Personality & Four Rules of Voice */}
        <div style={{ marginTop: 64 }}>
          <span className="eyebrow">Personality &amp; Voice · A host, never a brand</span>
          <div className="traits-grid">
            {PERSONALITY_TRAITS.map((t, i) => {
              const isSelected = activeTrait === i
              return (
                <motion.div
                  key={t.title}
                  className="trait-card"
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.35, ease: LUX_EASE }}
                  onClick={() => setActiveTrait(i)}
                  data-cursor="VOICE"
                  style={{
                    borderColor: isSelected ? 'rgba(227, 196, 106, 0.7)' : undefined,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <span
                      style={{
                        fontFamily: 'var(--serif)',
                        fontSize: 34,
                        fontWeight: 300,
                        color: 'var(--bone)',
                        lineHeight: 1,
                      }}
                    >
                      {t.title}
                    </span>
                    <span style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', color: 'var(--gold)', fontSize: 20 }}>
                      0{i + 1}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 10.5,
                      letterSpacing: '0.18em',
                      textTransform: 'uppercase',
                      color: 'var(--gold)',
                      marginTop: 8,
                    }}
                  >
                    {t.anti}
                  </div>
                  <p style={{ fontSize: 13.5, color: 'var(--mute)', margin: '12px 0 0' }}>{t.desc}</p>
                  <div
                    style={{
                      marginTop: 16,
                      paddingTop: 12,
                      borderTop: '1px solid var(--line)',
                      fontSize: 12.5,
                      color: 'var(--bone)',
                    }}
                  >
                    <strong style={{ color: 'var(--gold-light)', fontWeight: 500 }}>Voice Rule:</strong> {t.rule}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
