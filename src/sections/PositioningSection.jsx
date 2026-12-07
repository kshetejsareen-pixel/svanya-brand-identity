import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { CornerJaliAura } from '../components/PatternSystem.jsx'
import { Cue, RevealCard, SplitLineReveal, LUX_EASE } from '../components/MotionPrimitives.jsx'
import { HERO_QUESTIONS, PERSONALITY_TRAITS } from '../data/brandData.js'

const ROOM_ANCHORS = [
  { label: 'Seats', value: '82–84' },
  { label: 'Kitchen', value: 'Open fire' },
  { label: 'Dessert', value: 'Its own room' },
  { label: 'Since', value: '2026' },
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
      <div className="chapter-inner">
        <div className="section-header-grid">
          <div>
            <Cue delay={0.04} y={14}>
              <ChapterCrest label="Positioning" />
            </Cue>
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }} delay={0.12}>
              The table Vizianagaram <em className="gold-word">chooses first</em>.
            </SplitLineReveal>
          </div>
          <Cue delay={0.22} y={16}>
            <p className="lead-copy" style={{ marginTop: 0 }}>
              Hungry? We want to be the first name you think of.
            </p>
          </Cue>
        </div>

        {/* Open Hairline-Ruled Room Coordinates Strip + Smoked Brass Dock */}
        <div className="pos-top-runway">
          <div className="pos-dock-col">
            <div id="positioning-stage-dock" className="mark-dock" style={{ width: 236, height: 236 }}>
              <div className="mark-dock-vitrine" />
              <DockedMark id="positioning-docked-mark" mode="full" />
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
        <Cue ref={arenaRef} delay={0.14} y={20} className="pos-arena-open">
          <div>
            <div className="pos-q-head-row">
              <span className="eyebrow" style={{ marginBottom: 0 }}>
                Three questions
              </span>
              {userLocked && !reduce ? (
                <button
                  type="button"
                  className="pos-resume-btn"
                  onClick={() => setUserLocked(false)}
                >
                  Play
                </button>
              ) : isCycling ? (
                <span className="pos-cycle-cue">
                  <i className="pos-cycle-dot" aria-hidden="true" />
                  Playing
                </span>
              ) : null}
            </div>
            <h3 className="pos-sub-title">One answer</h3>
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
              </motion.div>
            </AnimatePresence>
          </div>
        </Cue>

        {/* Personality & Voice 2x2 Section */}
        <div className="voice-section-block">
          <div className="voice-section-head">
            <Cue delay={0.04} y={12}>
              <span className="eyebrow" style={{ marginBottom: 12 }}>
                How we talk
              </span>
            </Cue>
            <SplitLineReveal as="h3" className="voice-section-title" delay={0.1}>
              Like a good host.
            </SplitLineReveal>
          </div>

          <div className="voice-grid-2x2">
            {PERSONALITY_TRAITS.map((trait, idx) => (
              <RevealCard key={trait.title} delay={0.08 + idx * 0.08} className="voice-card">
                <div className="voice-card-head">
                  <strong>{trait.title}</strong>
                  <span>{trait.anti}</span>
                </div>
                <p className="voice-example-line">{trait.example}</p>
              </RevealCard>
            ))}
          </div>
        </div>

        {onNext && (
          <Cue delay={0.2} y={12} className="stage-next-row">
            <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="Next Act">
              <span className="stage-cue-pin" />
              <span>Meet the mark ↓</span>
            </button>
          </Cue>
        )}
      </div>
    </section>
  )
}
