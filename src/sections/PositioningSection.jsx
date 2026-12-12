import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import { CornerJaliAura } from '../components/PatternSystem.jsx'
import { FilmChapterEnvelope, LUX_EASE } from '../components/MotionPrimitives.jsx'
import { useReadingOrder } from '../components/useReadingOrder.js'
import { PERSONALITY_TRAITS } from '../data/brandData.js'

// Scene 09 · the positioning: what each part of the menu does for Svanya.
const ROLES = [
  { k: 'The reason to come', v: 'Sushi, dimsum and Thai, the city’s firsts.' },
  { k: 'The signature', v: 'Cocktails with Guntur chili, gongura and curry leaf. New, and from here.' },
  { k: 'The reason to return', v: 'Tandoor, biryani and Andhra curries, so nobody misses out.' },
]

// The entrance is one element at a time from the top: each `data-beat` below, in reading order.

export default function PositioningSection({ onNext }) {
  const [activeTrait, setActiveTrait] = useState(0)
  const sectionRef = useRef(null)
  useReadingOrder(sectionRef)
  const reduce = useReducedMotion()
  const trait = PERSONALITY_TRAITS[activeTrait] || PERSONALITY_TRAITS[0]

  // Each part of the scene has its own ground colour: tell the page which part holds the screen.
  useEffect(() => {
    const parts = Array.from(sectionRef.current?.querySelectorAll('[data-part]') ?? [])
    let raf = 0
    const read = () => {
      raf = 0
      const middle = window.innerHeight / 2
      // the last part to have crossed the middle of the screen, so gaps between parts never stick
      const here = [...parts].reverse().find((el) => el.getBoundingClientRect().top <= middle) ?? parts[0]
      if (here) document.documentElement.dataset.posPart = here.dataset.part
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      delete document.documentElement.dataset.posPart
    }
  }, [])

  return (
    <section ref={sectionRef} id="positioning" className="chapter-section positioning-dedicated-section">
      <div className="positioning-umber-bg" aria-hidden="true" />
      <CornerJaliAura pattern="p01" corner="tr" />
      <FilmChapterEnvelope className="chapter-inner">
        {/* Act I — the positioning: the headline, the three roles, the permission */}
        <div className="pos-lede" data-part="market">
          <div data-beat>
            <ChapterCrest label="First to the City · Market Position" />
          </div>
          <h2 className="display-h1 pos-lede-title" data-beat data-step="600">
            New to Vizianagaram, <em className="gold-word">at a table it already trusts.</em>
          </h2>

          <div className="rule-frame pos-roles-frame">
            <i className="draw-rule at-top" data-beat="rule" data-step="320" aria-hidden="true" />
            <ol className="pos-roles">
              {ROLES.map((r) => (
                <li key={r.k} className="pos-role" data-beat data-step="420">
                  <span className="pos-role-k">{r.k}</span>
                  <p className="pos-role-v">{r.v}</p>
                </li>
              ))}
            </ol>
            <i className="draw-rule at-bottom" data-beat="rule" data-step="320" aria-hidden="true" />
          </div>

          <p className="pos-lede-close" data-beat>
            Twenty years of SVN’s kitchen make the new safe to try.
          </p>
        </div>

        {/* Act II — Interactive Dialogue Studio */}
        <div className="voice-section-block" data-part="voice">
          <i className="draw-rule at-top" data-beat="rule" data-step="320" aria-hidden="true" />
          <div className="voice-section-head">
            <div data-beat>
              <span className="eyebrow" style={{ marginBottom: 12 }}>
                Table Dialogue · Personality &amp; Voice
              </span>
            </div>
            <h3 className="voice-section-title" data-beat>
              Simple words. Real warmth. Zero clutter.
            </h3>
            <div data-beat>
              <p className="voice-section-lead">
                Select a voice quality to hear how Svanya speaks at the doorway, at the pass, and in print.
              </p>
            </div>
          </div>

          <div className="voice-studio">
            <i className="draw-rule at-top" data-beat="rule" data-step="320" aria-hidden="true" />
            <div className="voice-studio-rail" role="tablist" aria-label="Svanya Voice Qualities">
              {PERSONALITY_TRAITS.map((t, idx) => {
                const isOn = activeTrait === idx
                const num = String(idx + 1).padStart(2, '0')
                return (
                  <button
                    key={t.id || t.title}
                    type="button"
                    role="tab"
                    data-beat
                    data-step="220"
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

            <div className="voice-studio-stage" role="tabpanel" data-beat="fade" data-beat-once data-step="200">
              <AnimatePresence mode="wait">
                <motion.div
                  key={trait.id || trait.title}
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.34, ease: LUX_EASE }}
                  className="voice-stage-panel"
                >
                  <div className="voice-stage-head" data-beat>
                    <h4 className="voice-stage-title">{trait.title}</h4>
                    <span className="voice-stage-anti">{trait.anti}</span>
                  </div>
                  <p className="voice-stage-desc" data-beat>{trait.desc}</p>
                  <div className="voice-stage-rule" data-beat>{trait.rule}</div>

                  <ul className="voice-stanza-list">
                    {trait.examples.map((ex) => {
                      const cleanLine = ex.line.replace(/^[“"]|[”"]$/g, '')
                      return (
                        <li key={ex.context} className="voice-stanza-item" data-beat>
                          <span className="voice-stanza-context">{ex.context}</span>
                          <blockquote className="voice-stanza-line">“{cleanLine}”</blockquote>
                        </li>
                      )
                    })}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>
            <i className="draw-rule at-bottom" data-beat="rule" data-step="320" aria-hidden="true" />
          </div>
        </div>

        {onNext && (
          <div className="stage-next-row" data-part="voice" data-beat>
            <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="Next Act">
              <span className="stage-cue-pin" />
              <span>Enter the Brand World ↓</span>
            </button>
          </div>
        )}
      </FilmChapterEnvelope>
    </section>
  )
}
