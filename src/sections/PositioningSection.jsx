import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import { RevealCard, SplitLineReveal, GoldHairline, LUX_EASE } from '../components/MotionPrimitives.jsx'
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
    <section id="positioning" className="chapter-section positioning-dedicated-section stage-act">
      <div className="positioning-paper-bg" aria-hidden="true" />
      <div className="chapter-inner">
        <div className="section-header-grid">
          <div>
            <ChapterCrest label="Market Position" />
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }} data-ribbon-target="">
              Vizianagaram’s table of <em className="gold-word">first resort</em>.
            </SplitLineReveal>
          </div>
          <p className="lead-copy" style={{ marginTop: 0 }}>
            A destination room guests choose for the food itself — modern Indian cooking grounded in twenty years of
            Hotel SVN Lake Palace trust.
          </p>
        </div>

        {/* Sticky Split: Dedicated Positioning Facts & Dock */}
        <div className="sticky-split" style={{ marginTop: 12 }}>
          <div className="sticky-dock-col" style={{ height: 320 }}>
            <div
              className="mark-dock"
              data-mark-dock="positioning"
              data-dock-mode="full"
              data-dock-theme="light"
              data-dock-caption="The Room Position"
            >
              <div className="mark-dock-vitrine" />
            </div>
          </div>

          <div>
            {/* Hard Room Coordinates Strip */}
            <div className="pos-facts-strip" style={{ marginTop: 0 }}>
              {ROOM_ANCHORS.map((item, idx) => (
                <RevealCard key={item.label} delay={idx * 0.05} className="pos-fact-cell">
                  <span className="pos-fact-label">{item.label}</span>
                  <strong className="pos-fact-val">{item.value}</strong>
                </RevealCard>
              ))}
            </div>
          </div>
        </div>

        <GoldHairline delay={0.14} style={{ margin: '48px 0 42px' }} />

        {/* Dedicated Interactive Hero Questions Panel */}
        <div className="pos-arena">
          <div className="pos-selector-col">
            <span className="eyebrow" style={{ marginBottom: 14 }}>
              Three Hero Questions
            </span>
            <h3 className="pos-sub-title">Select the question the city asks first</h3>
            <div className="pos-q-buttons">
              {HERO_QUESTIONS.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  className={`pos-q-btn ${selectedQ === q.id ? 'on' : ''}`}
                  onClick={() => setSelectedQ(q.id)}
                >
                  <span className="pos-q-tag">{q.tag}</span>
                  <strong>{q.question}</strong>
                </button>
              ))}
            </div>
          </div>

          <RevealCard className="gcard pos-stage-card">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQ.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.38, ease: LUX_EASE }}
              >
                <span className="eyebrow" style={{ marginBottom: 18 }}>{currentQ.tag}</span>
                <div className="pos-big-quote">{currentQ.question}</div>
                <p className="pos-quote-note">{currentQ.note}</p>
              </motion.div>
            </AnimatePresence>
          </RevealCard>
        </div>

        {/* Crisp 4-pillar Voice Discipline */}
        <div style={{ marginTop: 56 }}>
          <span className="eyebrow" style={{ marginBottom: 18 }}>
            Personality & Voice Discipline
          </span>
          <div className="cols-4">
            {PERSONALITY_TRAITS.map((trait, idx) => (
              <RevealCard key={trait.title} delay={idx * 0.06} className="gcard personality-compact-card">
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
          <div className="stage-next-row">
            <button type="button" className="stage-sun-next light-surface" onClick={onNext} data-cursor="NEXT ACT">
              <span className="sun-mini-orb" />
              <span>Inspect the Open Mark ↓</span>
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
