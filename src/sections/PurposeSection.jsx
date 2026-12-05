import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { Cue, GoldHairline, LUX_EASE, SplitLineReveal } from '../components/MotionPrimitives.jsx'
import { STRATEGY_PILLARS } from '../data/brandData.js'

/**
 * Symphony in Motion (Scene 04 — Purpose, Mission & Vision):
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

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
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
            <span>Three Movements · Score</span>
          </div>
          <div className="symphony-score-legend">
            {STRATEGY_PILLARS[activeMovement]?.movement} · {STRATEGY_PILLARS[activeMovement]?.word}
          </div>
        </Cue>

        <GoldHairline delay={0.3} style={{ margin: '14px 0 8px' }} />

        {/* Act Cue 3: Three Elaborated Orchestral Movements */}
        <div className="purpose-monuments">
          {STRATEGY_PILLARS.map((pillar, idx) => {
            const isConducted = activeMovement === idx
            return (
              <motion.article
                key={pillar.key}
                className={`purpose-monument-row symphony-row ${isConducted ? 'is-conducted' : ''}`}
                initial={reduce ? false : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.78, ease: LUX_EASE, delay: 0.14 + idx * 0.12 }}
                onClick={() => selectMovement(idx)}
              >
                {/* Left Tempo Stave */}
                <div className="purpose-monument-meta">
                  <span className="symphony-tempo-label">{pillar.movement}</span>
                  <span className="eyebrow" style={{ marginTop: 6 }}>{pillar.eyebrow}</span>
                  <div className="symphony-stave-line" aria-hidden="true">
                    <motion.span
                      className="symphony-stave-fill"
                      animate={{ scaleX: isConducted ? 1 : 0.28, opacity: isConducted ? 1 : 0.4 }}
                      transition={{ duration: 0.85, ease: LUX_EASE }}
                    />
                  </div>
                </div>

                {/* Right Elaborated Score Narrative */}
                <div className="purpose-monument-content">
                  <motion.h3
                    className="purpose-dominant-heading"
                    animate={reduce ? undefined : { x: isConducted ? 6 : 0 }}
                    transition={{ duration: 0.6, ease: LUX_EASE }}
                  >
                    {pillar.headline}
                  </motion.h3>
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
            <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="NEXT ACT">
              <span className="stage-cue-pin" />
              <span>Step Into Market Position ↓</span>
            </button>
          </Cue>
        )}
      </div>
    </section>
  )
}
