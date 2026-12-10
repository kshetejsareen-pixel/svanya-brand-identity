import { Fragment, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { CornerJaliAura } from '../components/PatternSystem.jsx'
import {
  Cue,
  CurtainImage,
  FilmChapterEnvelope,
  GoldHairline,
  RevealCard,
  SplitLineReveal,
  LUX_EASE,
} from '../components/MotionPrimitives.jsx'
import { HERO_QUESTIONS, PERSONALITY_TRAITS } from '../data/brandData.js'

const ROOM_LEDGER = [
  {
    num: '01',
    label: 'The Kitchen',
    badge: 'First in the City',
    value: 'Unseen Modern Indian Plates',
    note: 'Dishes the city travelled for, cooked fresh at home',
    tone: 'forest',
  },
  {
    num: '02',
    label: 'The Bar',
    badge: 'City’s First',
    value: 'First Craft Cocktail Bar',
    note: 'Botanical infusions, clear ice, and cut crystal under emerald light',
    tone: 'burgundy',
  },
  {
    num: '03',
    label: 'The Theatre',
    value: 'Open-Fire Hearth',
    note: 'Tandoors, charcoal smoke, and live finishing in plain sight',
    tone: 'umber',
  },
  {
    num: '04',
    label: 'The Room',
    value: 'Eighty-Four Seats · Est. 2026',
    note: 'Intimate dining-room pacing backed by twenty years of SVN trust',
    tone: 'umber',
  },
]

const KITCHEN_CUES = [
  { k: 'Twenty-Four Hour Black Dal', v: 'Slow-simmered overnight over mellowed coal' },
  { k: 'Open-Fire Tandoor', v: 'Smoke, hand-rolled breads, and tableside finish' },
  { k: 'Made for Tonight', v: 'Built for weeknight dinners and milestone celebrations' },
]

const BAR_CUES = [
  { k: 'Daily Infusions', v: 'Botanical cordials steeped fresh behind the bar' },
  { k: 'Cut Crystal & Clear Ice', v: 'Proper dilution, smoke, and citrus oil at the table' },
  { k: 'Evening Ritual', v: 'Burgundy bar covers and brass tray service' },
]

export default function PositioningSection({ onNext }) {
  const [selectedQ, setSelectedQ] = useState('A')
  const [userLocked, setUserLocked] = useState(false)
  const [activeTrait, setActiveTrait] = useState(0)
  const arenaRef = useRef(null)
  const inView = useInView(arenaRef, { amount: 0.18 })
  const reduce = useReducedMotion()
  const isCycling = inView && !reduce && !userLocked
  const currentQ = HERO_QUESTIONS.find((q) => q.id === selectedQ) || HERO_QUESTIONS[0]
  const trait = PERSONALITY_TRAITS[activeTrait] || PERSONALITY_TRAITS[0]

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
              <ChapterCrest label="First to the City · Market Position" />
            </Cue>
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }} delay={0.12}>
              What Vizianagaram has <em className="gold-word">never tasted or poured.</em>
            </SplitLineReveal>
          </div>
          <Cue delay={0.22} y={16}>
            <p className="lead-copy" style={{ marginTop: 0 }}>
              Introducing modern Indian plates and craft cocktails to the city for the first time — in an eighty-four-seat room anchored by twenty years of SVN trust.
            </p>
          </Cue>
        </div>

        {/* Act I — Unboxed Room Ledger + Smoked Brass Dock */}
        <div className="pos-top-runway">
          <div className="pos-dock-col">
            <div id="positioning-stage-dock" className="mark-dock" style={{ width: 236, height: 236 }}>
              <div className="mark-dock-vitrine" />
              <DockedMark id="positioning-docked-mark" mode="full" caption="First in the City" />
            </div>
          </div>

          <div className="pos-room-ledger">
            <GoldHairline flush delay={0.08} />
            {ROOM_LEDGER.map((item, idx) => (
              <Fragment key={item.num}>
                <RevealCard
                  delay={0.08 + idx * 0.06}
                  className={`pos-room-row is-tone-${item.tone}`}
                >
                  <div className="pos-room-row-head">
                    <span className="pos-room-num">{item.num}</span>
                    <span className="pos-room-label">{item.label}</span>
                    {item.badge && <span className="pos-room-badge">{item.badge}</span>}
                  </div>
                  <div className="pos-room-row-body">
                    <strong className="pos-room-value">{item.value}</strong>
                    <p className="pos-room-note">{item.note}</p>
                  </div>
                </RevealCard>
                <GoldHairline flush delay={0.1} />
              </Fragment>
            ))}
          </div>
        </div>

        {/* Act II — Centerpiece Photography Spreads */}
        <div className="pos-vanguard-stage">
          <GoldHairline flush delay={0.08} style={{ marginBottom: 34 }} />
          <div className="pos-vanguard-head">
            <div>
              <Cue delay={0.06} y={12}>
                <span className="eyebrow" style={{ marginBottom: 0 }}>
                  Vizianagaram’s First Modern Kitchen &amp; Craft Bar
                </span>
              </Cue>
              <SplitLineReveal as="h3" className="pos-vanguard-title" delay={0.12}>
                Two <em className="gold-word">City Firsts</em>
              </SplitLineReveal>
            </div>
            <Cue delay={0.18} y={12}>
              <p className="pos-vanguard-lead">
                Two standards under one roof — built for everyday dinner and proper evening drinks.
              </p>
            </Cue>
          </div>

          {/* Spread 01 — The Kitchen */}
          <article className="pos-feature-spread">
            <div className="pos-feature-media">
              <CurtainImage
                src="./img/m-d4-dum.jpg"
                alt="Steaming copper dum handi and modern Indian plates over dark stone"
                className="pos-feature-frame"
                ratio="16 / 10"
              />
            </div>

            <Cue delay={0.12} y={18} className="pos-feature-copy">
              <span className="eyebrow" style={{ marginBottom: 12 }}>
                City First · 01 · The Kitchen
              </span>
              <h4 className="pos-feature-title">
                Flavours Vizianagaram has <em className="gold-word">never tasted locally.</em>
              </h4>
              <p className="pos-feature-lead">
                Dishes the city once travelled for — slow-simmered dals, open-fire breads, and modern Indian plates finished fresh at your table.
              </p>
              <ul className="pos-feature-cues">
                {KITCHEN_CUES.map((c) => (
                  <li key={c.k} className="pos-feature-cue">
                    <span className="pos-feature-cue-k">{c.k}</span>
                    <span className="pos-feature-cue-v">{c.v}</span>
                  </li>
                ))}
              </ul>
            </Cue>
          </article>

          {/* Spread 02 — The Cocktail Bar */}
          <article className="pos-feature-spread is-flipped is-tone-burgundy">
            <Cue delay={0.12} y={18} className="pos-feature-copy">
              <span className="eyebrow" style={{ marginBottom: 12 }}>
                City First · 02 · The Cocktail Bar
              </span>
              <h4 className="pos-feature-title">
                High-end craft cocktails, <em className="gold-word">poured for the first time.</em>
              </h4>
              <p className="pos-feature-lead">
                House-steeped botanical cordials, clear hand-cut ice, and cut crystal glassware served under warm emerald bar light.
              </p>
              <ul className="pos-feature-cues">
                {BAR_CUES.map((c) => (
                  <li key={c.k} className="pos-feature-cue">
                    <span className="pos-feature-cue-k">{c.k}</span>
                    <span className="pos-feature-cue-v">{c.v}</span>
                  </li>
                ))}
              </ul>
            </Cue>

            <div className="pos-feature-media">
              <CurtainImage
                src="./img/m-d4-bar.jpg"
                alt="Handcrafted cocktails on black stone with brass candlelight"
                className="pos-feature-frame"
                ratio="16 / 10"
              />
            </div>
          </article>

          {/* Spread 03 — The Room Panorama */}
          <article className="pos-panorama-spread">
            <div className="pos-panorama-media">
              <CurtainImage
                src="./world/space-kitchen.jpg"
                alt="Svanya eighty-four seat dining room, brass fretwork pass, and emerald bar"
                className="pos-panorama-frame"
                ratio="16 / 9"
                focus="50% 48%"
              />
              <div className="pos-panorama-vignette" aria-hidden="true" />
            </div>

            <Cue delay={0.14} y={16} className="pos-panorama-caption">
              <h4 className="pos-panorama-title">Eighty-four seats. Open flame in sight.</h4>
              <p className="pos-panorama-copy">
                Close enough to watch rotis blister and feel the hearth’s warmth — calm enough that conversation never competes with the room.
              </p>
            </Cue>
          </article>
        </div>

        {/* Act III — Open Editorial Split: Three Hero Questions */}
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
                  Resume Cycle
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

          <div className="pos-open-spotlight" role="tabpanel">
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

        {/* Act IV — Interactive Dialogue Studio */}
        <div className="voice-section-block">
          <div className="voice-section-head">
            <Cue delay={0.04} y={12}>
              <span className="eyebrow" style={{ marginBottom: 12 }}>
                Table Dialogue · Personality &amp; Voice
              </span>
            </Cue>
            <SplitLineReveal as="h3" className="voice-section-title" delay={0.1}>
              Simple words. Real warmth. Zero clutter.
            </SplitLineReveal>
            <Cue delay={0.14} y={12}>
              <p className="voice-section-lead">
                Select a voice quality to hear how Svanya speaks at the doorway, at the pass, and in print.
              </p>
            </Cue>
          </div>

          <div className="voice-studio">
            <div className="voice-studio-rail" role="tablist" aria-label="Svanya Voice Qualities">
              {PERSONALITY_TRAITS.map((t, idx) => {
                const isOn = activeTrait === idx
                const num = String(idx + 1).padStart(2, '0')
                return (
                  <button
                    key={t.id || t.title}
                    type="button"
                    role="tab"
                    aria-selected={isOn}
                    className={`voice-trait-tab ${isOn ? 'is-active' : ''}`}
                    onClick={() => setActiveTrait(idx)}
                  >
                    {isOn && <motion.span layoutId="voice-trait-bar" className="voice-trait-bar" />}
                    <span className="voice-trait-num">{num}</span>
                    <span className="voice-trait-title">{t.title}</span>
                    <span className="voice-trait-anti">{t.anti}</span>
                  </button>
                )
              })}
            </div>

            <div className="voice-studio-stage" role="tabpanel">
              <AnimatePresence mode="wait">
                <motion.div
                  key={trait.id || trait.title}
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.34, ease: LUX_EASE }}
                  className="voice-stage-panel"
                >
                  <div className="voice-stage-head">
                    <h4 className="voice-stage-title">{trait.title}</h4>
                    <span className="voice-stage-anti">{trait.anti}</span>
                  </div>
                  <p className="voice-stage-desc">{trait.desc}</p>
                  <div className="voice-stage-rule">{trait.rule}</div>

                  <ul className="voice-stanza-list">
                    {trait.examples.map((ex) => {
                      const cleanLine = ex.line.replace(/^[“"]|[”"]$/g, '')
                      return (
                        <li key={ex.context} className="voice-stanza-item">
                          <span className="voice-stanza-context">{ex.context}</span>
                          <blockquote className="voice-stanza-line">“{cleanLine}”</blockquote>
                        </li>
                      )
                    })}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {onNext && (
          <Cue delay={0.2} y={12} className="stage-next-row">
            <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="Next Act">
              <span className="stage-cue-pin" />
              <span>Enter the Brand World ↓</span>
            </button>
          </Cue>
        )}
      </FilmChapterEnvelope>
    </section>
  )
}
