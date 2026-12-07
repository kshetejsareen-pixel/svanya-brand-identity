import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { CornerJaliAura, CUSPED_DIAMOND_D } from '../components/PatternSystem.jsx'
import { Cue, GoldHairline, LUX_EASE, SplitLineReveal } from '../components/MotionPrimitives.jsx'
import { STRATEGY_PILLARS } from '../data/brandData.js'

/**
 * Symphony in Motion (Scene 05 — Purpose, Mission & Vision):
 * - Header triad ("PURPOSE · MISSION · VISION") animates in synchronization with the left-to-right score.
 * - Positions Svanya as first-to-market in Vizianagaram, introducing dishes never plated in the city before.
 */
export default function PurposeSection({ onNext }) {
  const reduce = useReducedMotion()
  const scoreRef = useRef(null)
  const inView = useInView(scoreRef, { once: true, amount: 0.08 })
  const [activeMovement, setActiveMovement] = useState(0)
  const [userLocked, setUserLocked] = useState(false)

  useEffect(() => {
    if (reduce || !inView || userLocked) return undefined
    const timer = window.setInterval(() => {
      setActiveMovement((idx) => (idx + 1) % STRATEGY_PILLARS.length)
    }, 4600)
    return () => window.clearInterval(timer)
  }, [reduce, inView, userLocked])

  const selectMovement = (idx) => {
    setUserLocked(true)
    setActiveMovement(idx)
  }

  return (
    <section id="purpose" className="chapter-section purpose-threshold-section">
      <div className="purpose-ambient-band" aria-hidden="true" />
      <CornerJaliAura pattern="p02" corner="bl" />
      <div className="chapter-inner" ref={scoreRef}>
        {/* Act Cue 1: Crest, Kinetic Header Triad (PURPOSE · MISSION · VISION), & Docked Open Arc */}
        <div className="section-header-grid">
          <div>
            <Cue delay={0.04} y={14}>
              <ChapterCrest label="Vanguard · First In Vizianagaram" />
            </Cue>

            {/* Kinetic Synchronized Header Triad */}
            <div className="symphony-header-triad" role="tablist" aria-label="Symphony page header">
              {STRATEGY_PILLARS.map((pillar, idx) => {
                const isOn = activeMovement === idx
                return (
                  <motion.button
                    key={pillar.key}
                    type="button"
                    role="tab"
                    aria-selected={isOn}
                    className={`triad-word-btn ${isOn ? 'on' : ''}`}
                    initial={reduce ? false : { opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.65, delay: 0.08 + idx * 0.1, ease: LUX_EASE }}
                    onClick={() => selectMovement(idx)}
                  >
                    <span className="triad-index">0{idx + 1}</span>
                    <span className="triad-word">{pillar.word}</span>
                    {isOn && (
                      <motion.span
                        layoutId="symphony-header-bar"
                        className="triad-active-bar"
                        transition={{ duration: 0.5, ease: LUX_EASE }}
                      />
                    )}
                  </motion.button>
                )
              })}
            </div>

            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 70px)', marginTop: 18 }} delay={0.18}>
              First to bring what the city <em className="gold-word">has never tasted</em>.
            </SplitLineReveal>
            <Cue delay={0.26} y={16}>
              <p className="lead-copy" style={{ marginTop: 16, maxWidth: '44em' }}>
                Anchored by twenty years of Hotel SVN Lake Palace hospitality, Svanya steps forward to lead a culinary
                shift in Vizianagaram — plating modern Indian craft and dishes the city has never been served before.
              </p>
            </Cue>
          </div>

          <div className="purpose-dock-wrap">
            <div id="purpose-stage-dock" className="mark-dock" style={{ width: 220, height: 220 }}>
              <div className="mark-dock-vitrine" />
              <DockedMark id="purpose-docked-mark" mode="arc" caption="The House North Star" />
            </div>
          </div>
        </div>

        {/* Act Cue 2: Harmonic Score Conductor Bar */}
        <Cue delay={0.28} y={14} className="symphony-conductor-bar">
          <div className="symphony-tempo-tag">
            <span className="symphony-eq" aria-hidden="true">
              <i /><i /><i /><i />
            </span>
            <span>Three Movements · Question &amp; Answer</span>
          </div>
          <div className="symphony-conductor-right">
            <div className="symphony-score-legend">
              {STRATEGY_PILLARS[activeMovement]?.movement} · {STRATEGY_PILLARS[activeMovement]?.word}
            </div>
            {userLocked && (
              <button
                type="button"
                className="pill-btn symphony-resume-btn"
                onClick={() => setUserLocked(false)}
              >
                Resume Score
              </button>
            )}
          </div>
        </Cue>

        <GoldHairline delay={0.3} style={{ margin: '14px 0 8px' }} />

        {/* Act Cue 3: Two-Chamber Inquiry & Answer Dialogue */}
        <div className="purpose-dialogue-list">
          {STRATEGY_PILLARS.map((pillar, idx) => {
            const isConducted = activeMovement === idx
            return (
              <motion.article
                key={pillar.key}
                className={`purpose-dialogue-row symphony-row ${isConducted ? 'is-conducted' : ''}`}
                initial={reduce ? false : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.78, ease: LUX_EASE, delay: 0.14 + idx * 0.12 }}
                onClick={() => selectMovement(idx)}
              >
                {/* Left Chamber: Monumental Question */}
                <div className="purpose-inquiry-chamber">
                  <div className="purpose-inquiry-head">
                    <span className="symphony-tempo-label">{pillar.movement}</span>
                    <span className="purpose-pillar-badge">
                      0{idx + 1} · {pillar.word}
                    </span>
                  </div>

                  <span className="purpose-chamber-kicker">{pillar.questionLabel}</span>
                  <h3 className="purpose-question-heading">{pillar.question}</h3>

                  <div className="symphony-stave-line" aria-hidden="true">
                    <motion.span
                      className="symphony-stave-fill"
                      animate={{ scaleX: isConducted ? 1 : 0.32, opacity: isConducted ? 1 : 0.45 }}
                      transition={{ duration: 0.85, ease: LUX_EASE }}
                    />
                  </div>

                  <p className="purpose-question-framing">{pillar.questionFraming}</p>
                </div>

                {/* Center Axis: Brass Diamond Fulcrum */}
                <div className="purpose-brass-axis" aria-hidden="true">
                  <span className="purpose-axis-line" />
                  <motion.svg
                    className="purpose-axis-diamond"
                    viewBox="0 0 100 100"
                    width="24"
                    height="24"
                    animate={
                      reduce
                        ? undefined
                        : {
                            rotate: isConducted ? 45 : 0,
                            scale: isConducted ? 1.08 : 0.94,
                            opacity: isConducted ? 1 : 0.5,
                          }
                    }
                    transition={{ duration: 0.7, ease: LUX_EASE }}
                  >
                    <path
                      d={CUSPED_DIAMOND_D}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4.2"
                    />
                  </motion.svg>
                  <span className="purpose-axis-line" />
                </div>

                {/* Right Chamber: Answer & Discipline */}
                <div className="purpose-answer-chamber">
                  <span className="purpose-chamber-kicker is-answer">{pillar.answerLabel}</span>
                  <motion.h4
                    className="purpose-answer-heading"
                    animate={reduce ? undefined : { x: isConducted ? 4 : 0 }}
                    transition={{ duration: 0.6, ease: LUX_EASE }}
                  >
                    {pillar.headline}
                  </motion.h4>
                  <p className="purpose-lead-note">{pillar.lead}</p>
                  <p className="purpose-elaborated-body">{pillar.elaboration}</p>

                  <div className="purpose-measures-row">
                    {pillar.measures.map((m) => (
                      <span key={m} className="purpose-measure-pill">{m}</span>
                    ))}
                  </div>
                </div>
              </motion.article>
            )
          })}
        </div>

        {/* Act Cue 4: Closing Fermata — House Operating Promise */}
        <Cue className="purpose-mandate-open" delay={0.36} y={18}>
          <span className="eyebrow">The Operating Promise · Fermata</span>
          <div className="purpose-mandate-line">
            The kitchen <em>keeps its promise</em>.
          </div>
        </Cue>

        {onNext && (
          <Cue className="stage-next-row" delay={0.42} y={12}>
            <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="Next Act">
              <span className="stage-cue-pin" />
              <span>Step Into Market Position ↓</span>
            </button>
          </Cue>
        )}
      </div>
    </section>
  )
}
