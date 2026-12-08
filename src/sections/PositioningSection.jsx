import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { CornerJaliAura } from '../components/PatternSystem.jsx'
import { Cue, FilmChapterEnvelope, GoldHairline, RevealCard, SplitLineReveal, LUX_EASE } from '../components/MotionPrimitives.jsx'
import { HERO_QUESTIONS, PERSONALITY_TRAITS } from '../data/brandData.js'

const ROOM_ANCHORS = [
  {
    num: '01',
    label: 'Room Scale',
    value: '82–84 Covers',
    note: 'Calibrated pacing across every table',
    tone: 'umber',
  },
  {
    num: '02',
    label: 'Culinary First',
    value: 'Open-Fire Kitchen',
    note: 'Unseen dishes finished live on flame',
    tone: 'forest',
    badge: 'City First',
  },
  {
    num: '03',
    label: 'Bar First',
    value: 'Craft Cocktail Bar',
    note: 'Vizianagaram’s first high-end cocktails',
    tone: 'burgundy',
    badge: 'City First',
  },
  {
    num: '04',
    label: 'Established',
    value: 'Svanya · Est. 2026',
    note: 'Anchored by twenty years of SVN trust',
    tone: 'umber',
  },
]

const CITY_FIRST_PILLARS = [
  {
    id: 'cuisine',
    num: '01',
    eyebrow: '01 · Unseen Kitchen Plates',
    tone: 'forest',
    headline: 'Dishes the city travelled for, cooked fresh at home.',
    lead: 'Live-fire tandoors, hand-folded dumplings, and slow-cooked rice pots finish to order across the dining room.',
    notes: [
      { k: 'Live Hearth', v: 'Breads and meats blister over open charcoal to order.' },
      { k: 'New Flavours', v: 'Modern Indian plates served beside familiar city comfort.' },
      { k: 'Table Pace', v: 'Hot breads and finished courses arrive together, never rushed.' },
    ],
  },
  {
    id: 'cocktails',
    num: '02',
    eyebrow: '02 · Vizianagaram’s First Craft Bar',
    tone: 'burgundy',
    headline: 'Proper craft cocktails poured in the city for the first time.',
    lead: 'House-made infusions, clear hand-cut ice, and balanced pours served in cut crystal at the evening bar.',
    notes: [
      { k: 'House Infusions', v: 'Fresh citrus, herbs, and syrups prepared daily behind the bar.' },
      { k: 'Bar Craft', v: 'Clear ice and balanced drinks shaken in full view of the room.' },
      { k: 'Evening Habit', v: 'Made for an unhurried first drink before dinner or late evening.' },
    ],
  },
]

export default function PositioningSection({ onNext }) {
  const [selectedQ, setSelectedQ] = useState('A')
  const [userLocked, setUserLocked] = useState(false)
  const arenaRef = useRef(null)
  const inView = useInView(arenaRef, { amount: 0.18 })
  const reduce = useReducedMotion()
  const isCycling = inView && !reduce && !userLocked
  const currentQ = HERO_QUESTIONS.find((q) => q.id === selectedQ) || HERO_QUESTIONS[0]

  useEffect(() => {
    if (!isCycling) return undefined
    const timer = window.setInterval(() => {
      setSelectedQ((prev) => {
        const idx = HERO_QUESTIONS.findIndex((q) => q.id === prev)
        const nextIdx = idx >= 0 ? (idx + 1) % HERO_QUESTIONS.length : 0
        return HERO_QUESTIONS[nextIdx].id
      })
    }, 4600)
    return () => window.clearInterval(timer)
  }, [isCycling])

  return (
    <section id="positioning" className="chapter-section positioning-dedicated-section">
      <div className="positioning-umber-bg" aria-hidden="true" />
      <CornerJaliAura pattern="p01" corner="tr" />
      <FilmChapterEnvelope className="chapter-inner">
        <div className="section-header-grid">
          <div>
            <Cue delay={0.04} y={14}>
              <ChapterCrest label="Market Position" />
            </Cue>
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }} delay={0.12}>
              The table Vizianagaram <em className="gold-word">chooses first</em>.
            </SplitLineReveal>
          </div>
          <Cue delay={0.22} y={16}>
            <p className="lead-copy" style={{ marginTop: 0 }}>
              Unseen Modern Indian plates and Vizianagaram’s first craft cocktail bar — anchored by twenty years of SVN trust.
            </p>
          </Cue>
        </div>

        {/* Museum-Plinth Room Coordinates + Smoked Brass Dock */}
        <div className="pos-top-runway">
          <div className="pos-dock-col">
            <div id="positioning-stage-dock" className="mark-dock" style={{ width: 236, height: 236 }}>
              <div className="mark-dock-vitrine" />
              <DockedMark id="positioning-docked-mark" mode="full" caption="The Room Position" />
            </div>
          </div>

          <div className="pos-plinths-grid">
            {ROOM_ANCHORS.map((item, idx) => (
              <RevealCard
                key={item.num}
                delay={0.1 + idx * 0.07}
                className={`pos-ledger-item pos-plinth-card is-tone-${item.tone}`}
              >
                <div className="pos-plinth-head">
                  <div className="pos-plinth-meta">
                    <span className="pos-plinth-num">{item.num}</span>
                    <span className="pos-fact-label">{item.label}</span>
                  </div>
                  {item.badge && <span className="pos-plinth-badge">{item.badge}</span>}
                </div>
                <strong className="pos-fact-val">{item.value}</strong>
                <p className="pos-plinth-note">{item.note}</p>
              </RevealCard>
            ))}
          </div>
        </div>

        {/* Show-Stopping Centerpiece: Two City Firsts (Unseen Cuisine × Craft Cocktail Bar) */}
        <div className="pos-vanguard-stage">
          <GoldHairline flush delay={0.08} style={{ marginBottom: 34 }} />
          <div className="pos-vanguard-head">
            <div>
              <Cue delay={0.06} y={12}>
                <span className="eyebrow" style={{ marginBottom: 0 }}>
                  Two City Firsts · New Ground
                </span>
              </Cue>
              <SplitLineReveal as="h3" className="pos-vanguard-title" delay={0.12}>
                What Vizianagaram has <em className="gold-word">never tasted</em> — or poured.
              </SplitLineReveal>
            </div>
            <Cue delay={0.18} y={12}>
              <p className="pos-vanguard-lead">
                Two new standards under one roof — built for everyday dinner and proper evening drinks.
              </p>
            </Cue>
          </div>

          <div className="pos-vanguard-grid">
            {CITY_FIRST_PILLARS.map((pillar, idx) => (
              <RevealCard
                key={pillar.id}
                delay={0.1 + idx * 0.1}
                className={`pos-vanguard-card is-text-only is-tone-${pillar.tone}`}
              >
                <div className="pos-pillar-body">
                  <span className="eyebrow" style={{ marginBottom: 10 }}>
                    {pillar.eyebrow}
                  </span>
                  <h4 className="pos-pillar-title">{pillar.headline}</h4>
                  <p className="pos-pillar-lead">{pillar.lead}</p>

                  <ul className="pos-pillar-notes">
                    {pillar.notes.map((n) => (
                      <li key={n.k} className="pos-pillar-note-row">
                        <span className="pos-pillar-note-k">{n.k}</span>
                        <span className="pos-pillar-note-v">{n.v}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </RevealCard>
            ))}
          </div>
        </div>

        {/* Open Editorial Split: Underline Selector Ledger + Floating Gold Rule Spotlight */}
        <Cue ref={arenaRef} delay={0.14} y={20} className="pos-arena-open">
          <div>
            <div className="pos-q-head-row">
              <span className="eyebrow" style={{ marginBottom: 0 }}>
                Three Hero Questions
              </span>
              {userLocked && !reduce ? (
                <button
                  type="button"
                  className="pos-resume-btn"
                  onClick={() => setUserLocked(false)}
                >
                  Resume cycle
                </button>
              ) : isCycling ? (
                <span className="pos-cycle-cue">
                  <i className="pos-cycle-dot" aria-hidden="true" />
                  Auto-cycling
                </span>
              ) : null}
            </div>
            <h3 className="pos-sub-title">Three questions the city asks first</h3>
            <div className="pos-q-list" role="tablist" aria-label="Three Hero Questions">
              {HERO_QUESTIONS.map((q) => {
                const active = selectedQ === q.id
                return (
                  <button
                    key={q.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`pos-q-line ${active ? 'on' : ''}`}
                    onClick={() => {
                      setSelectedQ(q.id)
                      setUserLocked(true)
                    }}
                  >
                    {active && <motion.span layoutId="pos-q-bar" className="pos-q-active-bar" />}
                    <span className="pos-q-tag">{q.tag}</span>
                    <strong>{q.question}</strong>
                    {active && isCycling && (
                      <motion.span
                        key={`pos-prog-${q.id}-${selectedQ}`}
                        className="pos-q-progress"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 4.6, ease: 'linear' }}
                        aria-hidden="true"
                      />
                    )}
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
                <p className="pos-quote-detail">{currentQ.detail}</p>
                <div className="pos-proof-row">
                  {currentQ.proofs.map((p) => (
                    <span key={p} className="pos-proof-item">{p}</span>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </Cue>

        {/* Personality & Voice 2x2 Section */}
        <div className="voice-section-block">
          <div className="voice-section-head">
            <Cue delay={0.04} y={12}>
              <span className="eyebrow" style={{ marginBottom: 12 }}>
                How Svanya Speaks · Personality &amp; Voice
              </span>
            </Cue>
            <SplitLineReveal as="h3" className="voice-section-title" delay={0.1}>
              Simple words. Real warmth. Zero clutter.
            </SplitLineReveal>
            <Cue delay={0.14} y={12}>
              <p className="voice-section-lead">
                Every menu line, booking reply, and greeting follows four plain habits — clear, calm, and human.
              </p>
            </Cue>
          </div>

          <div className="voice-grid-2x2">
            {PERSONALITY_TRAITS.map((trait, idx) => (
              <RevealCard key={trait.title} delay={0.08 + idx * 0.08} className="voice-card">
                <div className="voice-card-head">
                  <strong>{trait.title}</strong>
                  <span>{trait.anti}</span>
                </div>
                <p className="voice-card-desc">{trait.desc}</p>
                <div className="voice-card-rule">{trait.rule}</div>
                <div className="voice-examples-box">
                  <span className="voice-examples-label">How It Sounds</span>
                  <ul className="voice-examples-list">
                    {trait.examples.map((ex) => (
                      <li key={ex.context} className="voice-example-item">
                        <span className="voice-example-context">{ex.context}</span>
                        <span className="voice-example-line">{ex.line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </RevealCard>
            ))}
          </div>
        </div>

        {onNext && (
          <Cue delay={0.2} y={12} className="stage-next-row">
            <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="Next Act">
              <span className="stage-cue-pin" />
              <span>Inspect the Open Mark ↓</span>
            </button>
          </Cue>
        )}
      </FilmChapterEnvelope>
    </section>
  )
}
