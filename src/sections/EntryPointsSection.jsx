import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import { CornerJaliAura } from '../components/PatternSystem.jsx'
import { FilmChapterEnvelope } from '../components/MotionPrimitives.jsx'
import PaintArc from '../components/PaintArc.jsx'
import { useRewind } from '../components/sceneMemory.js'
import { useReadingOrder } from '../components/useReadingOrder.js'
import { CATEGORY_ENTRY_POINTS, CEP_GROUPS } from '../data/brandData.js'

// Scene 10 · Category Entry Points. Page one says what they are and how to use them;
// page two lays the ten out by occasion, five across and two deep. Everything arrives in reading order.
const STEPS = [
  'Pick one moment before you make anything: a post, an offer, an event.',
  'Show the moment itself: the table, the people, the dish that fits it.',
  'Say it in the guest’s own words, so they see themselves in it.',
  'Cover all ten across the year, so Svanya comes to mind in each.',
]

const numbered = CATEGORY_ENTRY_POINTS.map((c, i) => ({ ...c, num: String(i + 1).padStart(2, '0') }))

export default function EntryPointsSection() {
  const sectionRef = useRef(null)
  useReadingOrder(sectionRef)
  const reduce = useReducedMotion()

  // The logo paints itself when its turn comes.
  const markRef = useRef(null)
  const [markOn, setMarkOn] = useState(false)
  useRewind(() => setMarkOn(false))
  useEffect(() => {
    const el = markRef.current
    const play = () => setMarkOn(true)
    el?.addEventListener('beat', play)
    return () => el?.removeEventListener('beat', play)
  }, [])

  return (
    <section ref={sectionRef} id="entry-points" className="chapter-section cep-section">
      <CornerJaliAura pattern="p01" corner="tr" />
      <FilmChapterEnvelope className="chapter-inner">
        {/* Page one — what an entry point is, and how marketing uses one */}
        <div className="cep-intro" data-page>
          <div className="cep-intro-head">
            <div data-beat>
              <ChapterCrest label="Category Entry Points · How Guests Choose" />
            </div>
            <h2 className="display-h1 cep-intro-title" data-beat data-step="600">
              Ten moments <em className="gold-word">to own.</em>
            </h2>
            <div className="cep-meaning" data-beat data-step="600">
              <span className="cep-kicker">What it means</span>
              <p>
                An entry point is the moment someone needs a place to eat and starts asking where. People choose from
                the few names that come to mind right then. Svanya’s job is to be one of those names in each of these
                ten moments.
              </p>
            </div>
          </div>

          <div className="cep-intro-mark" ref={markRef} data-beat="fade">
            <div className="cep-intro-mark-art">
              {(reduce || markOn) && (
                <>
                  <PaintArc delay={0.05} />
                  <div className="pa-inner-fit cep-mark-word">
                    <div className="mask-el m-wname lus-surface lus-surface-crisp" />
                  </div>
                  <div className="pa-inner-fit cep-mark-word">
                    <div className="mask-el m-desc lus-surface lus-surface-crisp" />
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="cep-how">
            <span className="cep-kicker" data-beat>
              How to use it
            </span>
            <div className="rule-frame cep-steps-frame">
              <i className="draw-rule at-top" data-beat="rule" data-step="320" aria-hidden="true" />
              <ol className="cep-steps">
                {STEPS.map((step, i) => (
                  <li key={step} className="cep-step" data-beat data-step="420">
                    <span className="cep-step-num">{String(i + 1).padStart(2, '0')}</span>
                    <p>{step}</p>
                  </li>
                ))}
              </ol>
              <i className="draw-rule at-bottom" data-beat="rule" data-step="320" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Page two — the ten, by occasion */}
        <div className="cep-ten" data-page>
          <div className="cep-ten-head">
            <div data-beat>
              <span className="eyebrow">The Ten Moments</span>
            </div>
            <h3 className="cep-ten-title" data-beat>
              Four occasions, ten reasons to choose.
            </h3>
          </div>
          <div className="cep-groups">
            {CEP_GROUPS.map((g) => (
              <section key={g.id} className={`cep-group is-${g.id}`} aria-label={g.title}>
                <header className="cep-group-head" data-beat="line">
                  <h4>{g.title}</h4>
                  <span>{g.who}</span>
                </header>
                <div className="cep-cards">
                {numbered
                  .filter((c) => c.group === g.id)
                  .map((c) => (
                    <article key={c.title} className="cep-card" data-beat data-step="300">
                      <div className="cep-card-top">
                        <span className="cep-num">{c.num}</span>
                        <span className="cep-tag">{c.tag}</span>
                      </div>
                      <h5 className="cep-moment">{c.title}</h5>
                      <p className="cep-line">{c.line}</p>
                      <p className="cep-use">
                        <span>For marketing</span>
                        {c.use}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </FilmChapterEnvelope>
    </section>
  )
}
