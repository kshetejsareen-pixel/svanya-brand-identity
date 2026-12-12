import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import { CornerJaliAura } from '../components/PatternSystem.jsx'
import { FilmChapterEnvelope, LUX_EASE } from '../components/MotionPrimitives.jsx'
import PaintArc from '../components/PaintArc.jsx'
import { useRewind } from '../components/sceneMemory.js'
import { useReadingOrder } from '../components/useReadingOrder.js'
import { CATEGORY_ENTRY_POINTS, PERSONALITY_TRAITS } from '../data/brandData.js'

// Scene 09 names only what is on the final food and beverage menus.
const TABLE_CUES = [
  { k: 'Sushi', v: 'Avocado maki, spicy chicken mayo, dynamite prawn. No raw fish.' },
  { k: 'Dimsum and Bao', v: 'Prawn har gow, chicken chili oil, kumbhi bao.' },
  { k: 'Thai and Burmese', v: 'Green and red curry, pad thai, khao suey.' },
  { k: 'Global', v: 'Chicken souvlaki, falafel and hummus, fish and chips.' },
]

const BAR_CUES = [
  { k: 'Guntur Chili Picante', v: 'Tequila, Guntur chili, agave and coriander.' },
  { k: 'Gongura Berry Fizz', v: 'Gongura-infused gin, berry syrup and ginger ale.' },
  { k: 'Curry Leaf and Mango Sour', v: 'Curry leaf whiskey and fresh mango.' },
  { k: 'Without Alcohol', v: 'Seven zero-proof drinks too.' },
]

// The entrance is one element at a time from the top: each `data-beat` below, in reading order.

export default function PositioningSection({ onNext }) {
  const [activeTrait, setActiveTrait] = useState(0)
  const sectionRef = useRef(null)
  useReadingOrder(sectionRef)
  const reduce = useReducedMotion()
  const trait = PERSONALITY_TRAITS[activeTrait] || PERSONALITY_TRAITS[0]

  // The logo under the entry points paints itself when its turn comes.
  const markRef = useRef(null)
  const [markOn, setMarkOn] = useState(false)
  useRewind(() => setMarkOn(false))
  useEffect(() => {
    const el = markRef.current
    const play = () => setMarkOn(true)
    el?.addEventListener('beat', play)
    return () => el?.removeEventListener('beat', play)
  }, [])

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
        {/* Act I — what is new: the headline, then the two City Firsts */}
        <div className="pos-lede" data-part="market">
          <div data-beat>
            <ChapterCrest label="First to the City · Market Position" />
          </div>
          <h2 className="display-h1 pos-lede-title" data-beat data-step="600">
            Sushi, dimsum and Thai, <em className="gold-word">new to Vizianagaram.</em>
          </h2>
          <p className="lead-copy pos-lede-line" data-beat data-step="600">
            Anchored by twenty years of SVN trust.
          </p>

          <div className="pos-diptych">
            <article className="pos-first is-forest" data-beat="fade" data-step="200">
              <h4 className="pos-first-title" data-beat>
                New on the table
              </h4>
              <ul className="pos-first-cues">
                {TABLE_CUES.map((c) => (
                  <li key={c.k} className="pos-first-cue" data-beat data-step="240">
                    <span className="pos-first-cue-k">{c.k}</span>
                    <span className="pos-first-cue-v">{c.v}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="pos-first is-burgundy" data-beat="fade" data-step="200">
              <h4 className="pos-first-title" data-beat>
                Cocktails with <em className="gold-word">Andhra flavours.</em>
              </h4>
              <ul className="pos-first-cues">
                {BAR_CUES.map((c) => (
                  <li key={c.k} className="pos-first-cue" data-beat data-step="240">
                    <span className="pos-first-cue-k">{c.k}</span>
                    <span className="pos-first-cue-v">{c.v}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>

          <p className="pos-lede-close" data-beat>
            And what you already love: tandoor, biryani and Andhra curries.
          </p>
        </div>

        {/* Act II — Category Entry Points, a page of its own */}
        <div className="cep-page" data-part="entry" data-page>
          <div className="cep-head">
            <div data-beat>
              <span className="eyebrow">Category Entry Points</span>
            </div>
            <h3 className="cep-title" data-beat>Ten moments to own.</h3>
            <p className="cep-lead" data-beat>
              The moments when someone asks “where shall we eat?”. Svanya should come to mind in all ten. Every campaign, post and offer starts from one of them.
            </p>
          </div>
          <div className="cep-cols" data-beat aria-hidden="true">
            <span>For marketing</span>
          </div>
          <ol className="cep-grid">
            {CATEGORY_ENTRY_POINTS.map((c, i) => (
              <li key={c.title} className="cep-item" data-beat data-step="340">
                <span className="cep-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="cep-tag">{c.tag}</span>
                <h4 className="cep-moment">{c.title}</h4>
                <p className="cep-line">{c.line}</p>
                <p className="cep-use">
                  <span>For marketing</span>
                  {c.use}
                </p>
              </li>
            ))}
          </ol>
          <div className="cep-mark" ref={markRef} data-beat="fade">
            <div className="cep-mark-art">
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
        </div>

        {/* Act III — Interactive Dialogue Studio */}
        <div className="voice-section-block" data-part="voice">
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
