import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { Cue, RevealCard, SplitLineReveal, LUX_EASE } from '../components/MotionPrimitives.jsx'
import { HERO_QUESTIONS, PERSONALITY_TRAITS } from '../data/brandData.js'

const ROOM_ANCHORS = [
  { label: 'Capacity', value: '82–84 Covers' },
  { label: 'Theatre', value: 'Open-Fire Kitchen' },
  { label: 'Finale', value: 'Dedicated Last Course' },
  { label: 'Heritage', value: 'SVN Lake Palace · 2007' },
]

export default function PositioningSection({ onNext }) {
  const [selectedQ, setSelectedQ] = useState('A')
  const currentQ = HERO_QUESTIONS.find((q) => q.id === selectedQ) || HERO_QUESTIONS[0]

  return (
    <section id="positioning" className="chapter-section positioning-dedicated-section">
      <div className="positioning-umber-bg" aria-hidden="true" />
      <div className="chapter-inner">
        <div className="section-header-grid">
          <div>
            <Cue delay={0.04} y={14}>
              <ChapterCrest label="Market Position" />
            </Cue>
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }} delay={0.12}>
              Vizianagaram’s table of <em className="gold-word">first resort</em>.
            </SplitLineReveal>
          </div>
          <Cue delay={0.22} y={16}>
            <p className="lead-copy" style={{ marginTop: 0 }}>
              A destination room guests choose for the food itself — modern Indian cooking grounded in twenty years of
              Hotel SVN Lake Palace trust.
            </p>
          </Cue>
        </div>

        {/* Open Hairline-Ruled Room Coordinates Strip + Smoked Brass Dock */}
        <div className="pos-top-runway">
          <div className="sticky-dock-col" style={{ height: 300 }}>
            <div id="positioning-stage-dock" className="mark-dock">
              <div className="mark-dock-vitrine" />
              <DockedMark id="positioning-docked-mark" mode="full" theme="dark" caption="The Room Position" />
            </div>
          </div>

          <div className="pos-facts-ledger">
            {ROOM_ANCHORS.map((item, idx) => (
              <RevealCard key={item.label} delay={0.12 + idx * 0.08} className="pos-ledger-item">
                <span className="pos-fact-label">{item.label}</span>
                <strong className="pos-fact-val">{item.value}</strong>
              </RevealCard>
            ))}
          </div>
        </div>

        {/* Open Editorial Split: Underline Selector Ledger + Floating Gold Rule Spotlight */}
        <Cue delay={0.14} y={20} className="pos-arena-open">
          <div>
            <span className="eyebrow" style={{ marginBottom: 14 }}>
              Three Hero Questions
            </span>
            <h3 className="pos-sub-title">Select the question the city asks first</h3>
            <div className="pos-q-list">
              {HERO_QUESTIONS.map((q) => {
                const active = selectedQ === q.id
                return (
                  <button
                    key={q.id}
                    type="button"
                    className={`pos-q-line ${active ? 'on' : ''}`}
                    onClick={() => setSelectedQ(q.id)}
                  >
                    {active && <motion.span layoutId="pos-q-bar" className="pos-q-active-bar" />}
                    <span className="pos-q-tag">{q.tag}</span>
                    <strong>{q.question}</strong>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="pos-open-spotlight">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQ.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.38, ease: LUX_EASE }}
              >
                <span className="eyebrow" style={{ marginBottom: 16 }}>{currentQ.tag}</span>
                <div className="pos-big-quote">{currentQ.question}</div>
                <p className="pos-quote-note">{currentQ.note}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </Cue>

        {/* Open 4-Column Voice Ledger (Hairline Rules Only, Zero Cards) */}
        <div style={{ marginTop: 64 }}>
          <Cue delay={0.06} y={12}>
            <span className="eyebrow" style={{ marginBottom: 18 }}>
              Personality &amp; Voice Discipline
            </span>
          </Cue>
          <div className="editorial-ledger-4-light">
            {PERSONALITY_TRAITS.map((trait, idx) => (
              <RevealCard key={trait.title} delay={0.1 + idx * 0.08} className="voice-ledger-col">
                <div className="pcard-top">
                  <strong>{trait.title}</strong>
                  <span>{trait.anti}</span>
                </div>
                <p>{trait.desc}</p>
                <div className="pcard-rule">{trait.rule}</div>
              </RevealCard>
            ))}
          </div>
        </div>

        {onNext && (
          <Cue delay={0.2} y={12} className="stage-next-row">
            <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="NEXT ACT">
              <span className="stage-cue-pin" />
              <span>Inspect the Open Mark ↓</span>
            </button>
          </Cue>
        )}
      </div>
    </section>
  )
}
