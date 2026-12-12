import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import { CornerJaliAura } from '../components/PatternSystem.jsx'
import { FilmChapterEnvelope, LUX_EASE } from '../components/MotionPrimitives.jsx'
import { useReadingOrder } from '../components/useReadingOrder.js'
import { CHAPTERS, DRIFT_TEST_ITEMS } from '../data/brandData.js'

// Scene 12 · The Drift Test. Ten yes/no questions, 10% each, answered by the reader; nothing ticks itself.
// Each question names the scene that holds its rule and jumps there. One screen.
const sceneOf = (id) => {
  const i = CHAPTERS.findIndex((c) => c.id === id)
  return { num: String(i + 1).padStart(2, '0'), label: CHAPTERS[i]?.label ?? '' }
}
const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
const RING = 2 * Math.PI * 52

export default function DriftTestSection() {
  const sectionRef = useRef(null)
  useReadingOrder(sectionRef)
  const [answers, setAnswers] = useState({})

  const total = DRIFT_TEST_ITEMS.length
  const yes = DRIFT_TEST_ITEMS.filter((i) => answers[i.id] === 'yes').length
  const no = DRIFT_TEST_ITEMS.filter((i) => answers[i.id] === 'no').length
  const pct = Math.round((yes / total) * 100)
  const status =
    yes === total
      ? 'Ready for service'
      : no > 0
        ? `${no} to fix before it goes out`
        : `${yes + no} of ${total} answered`

  const answer = (id, value) => setAnswers((prev) => ({ ...prev, [id]: prev[id] === value ? undefined : value }))

  return (
    <section ref={sectionRef} id="drift-test" className="chapter-section drift-section">
      <CornerJaliAura pattern="p01" corner="tr" />
      <FilmChapterEnvelope className="chapter-inner">
        <div className="drift-page" data-page>
          <header className="drift-head">
            <div>
              <div data-beat>
                <ChapterCrest label="House Standard" />
              </div>
              <h2 className="display-h1 drift-title" data-beat data-step="600">
                The Drift Test
              </h2>
            </div>
            <div className="drift-intro" data-beat>
              <p className="lead-copy">Run these ten checks before any design or brand decision, every six months, and before Svanya opens in a new city.</p>
            </div>
            <div className="drift-dial" data-beat="fade">
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <circle cx="60" cy="60" r="52" className="drift-dial-track" />
                <motion.circle
                  cx="60"
                  cy="60"
                  r="52"
                  className="drift-dial-fill"
                  strokeDasharray={RING}
                  initial={false}
                  animate={{ strokeDashoffset: RING * (1 - pct / 100) }}
                  transition={{ duration: 0.65, ease: LUX_EASE }}
                />
              </svg>
              <div className="drift-dial-read">
                <span className="drift-dial-pct">{pct}%</span>
                <span className="drift-dial-label">House Alignment</span>
              </div>
            </div>
            <i className="draw-rule at-bottom" data-beat="rule" data-step="320" aria-hidden="true" />
          </header>

          <div className="drift-body">
            <div className="drift-list">
              <div className="drift-bar" data-beat>
                <span className={`drift-status ${no ? 'is-fix' : yes === total ? 'is-ready' : ''}`} aria-live="polite">
                  {status}
                </span>
                <button type="button" className="drift-ctrl-btn" onClick={() => setAnswers({})} disabled={yes + no === 0}>
                  Start over
                </button>
              </div>
              <ol className="drift-qs">
                {DRIFT_TEST_ITEMS.map((item, i) => {
                  const a = answers[item.id]
                  const scene = sceneOf(item.rule)
                  return (
                    <li key={item.id} className={`drift-q ${a ? `is-${a}` : ''}`} data-beat data-step="260">
                      <span className="drift-q-num">{String(i + 1).padStart(2, '0')}</span>
                      <div className="drift-q-text">
                        <span className="drift-q-area">{item.area}</span>
                        <p>{item.question}</p>
                      </div>
                      <button type="button" className="drift-q-rule" onClick={() => goTo(item.rule)}>
                        {a === 'no' ? 'Fix it · ' : ''}Scene {scene.num} · {scene.label} →
                      </button>
                      <div className="drift-q-answer" role="group" aria-label={`${item.area}: yes or no`}>
                        <button type="button" aria-pressed={a === 'yes'} className="is-yes" onClick={() => answer(item.id, 'yes')}>
                          Yes
                        </button>
                        <button type="button" aria-pressed={a === 'no'} className="is-no" onClick={() => answer(item.id, 'no')}>
                          No
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </div>
          </div>
        </div>
      </FilmChapterEnvelope>
    </section>
  )
}
