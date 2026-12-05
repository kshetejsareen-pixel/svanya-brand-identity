import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { RevealCard, SplitLineReveal, GoldHairline, LUX_EASE } from '../components/MotionPrimitives.jsx'

const LETTERS = [
  { char: 'S', svn: true, svnIndex: 0 },
  { char: 'v', svn: true, svnIndex: 1 },
  { char: 'a', svn: false },
  { char: 'n', svn: true, svnIndex: 2 },
  { char: 'y', svn: false },
  { char: 'a', svn: false },
]

const PRONUNCIATION_MODES = [
  {
    id: 'en',
    label: 'English',
    display: 'svahn · yah',
    note: 'One smooth initial breath (sv), followed by an open warm vowel.',
  },
  {
    id: 'hi',
    label: 'Devanagari',
    display: 'स्वान्या',
    note: 'Balanced vertical cadence for Hindi architectural signage.',
  },
  {
    id: 'te',
    label: 'Telugu',
    display: 'స్వాన్య',
    note: 'Drawn naturally for local Vizianagaram street presence.',
  },
]

const COINAGE_FACTS = [
  {
    tag: 'Coined Word',
    title: 'Zero Dictionary Baggage',
    body: 'Borrowed from nowhere. Search Google and the slate is clean — leaving the dining room free to define it.',
  },
  {
    tag: 'Root & Craft',
    title: 'Savour & Soigné',
    body: 'Carries poised warmth and Indian tonal rhythm, screened clear in Class 43 hospitality.',
  },
  {
    tag: 'Parent Lineage',
    title: 'S · V · N Inside',
    body: 'Embeds Hotel SVN Lake Palace directly inside the name — binding twenty years of local trust.',
  },
]

// The S·V·N pulse owns its own tick, so only these few spans re-render each beat
// (not the whole Naming scene), and it sleeps while off screen — the hero-to-Naming
// hand-off scrolls over a page with no React work in flight.
function SvnPulse({ reduce }) {
  const ref = useRef(null)
  const [pulsePhase, setPulsePhase] = useState(0)

  useEffect(() => {
    if (reduce || !ref.current) return undefined
    let timer = 0
    const io = new IntersectionObserver(([entry]) => {
      clearInterval(timer)
      timer = 0
      if (entry.isIntersecting) {
        timer = setInterval(() => setPulsePhase((p) => (p + 1) % 4), 950)
      }
    })
    io.observe(ref.current)
    return () => {
      io.disconnect()
      clearInterval(timer)
    }
  }, [reduce])

  return (
    <div ref={ref} className="svn-pulse">
          <div className="svn-open-head">
            <span className="eyebrow">Parent Lineage · Hotel SVN Lake Palace (Est. 2007)</span>
            <div className="svn-legend-row">
              {['S', 'V', 'N'].map((ltr, idx) => {
                const active = reduce || pulsePhase === 3 || pulsePhase === idx
                return (
                  <span key={ltr} className={`svn-dot-pill ${active ? 'on' : ''}`}>
                    {ltr}
                  </span>
                )
              })}
              <span className="svn-legend-copy">
                Initials glowing verbatim inside <em>Svanya</em>
              </span>
            </div>
          </div>

          <div className="svn-word-stage" aria-label="Svanya highlighting S V N initials">
            {LETTERS.map((item, idx) => {
              const isLit =
                item.svn && (reduce || pulsePhase === 3 || pulsePhase === item.svnIndex)
              return (
                <motion.span
                  key={`${item.char}-${idx}`}
                  className={`svn-glyph ${item.svn ? 'is-svn' : 'is-soft'} ${isLit ? 'lit' : ''}`}
                  animate={
                    reduce
                      ? undefined
                      : item.svn
                      ? {
                          scale: isLit ? 1.07 : 1,
                          y: isLit ? -5 : 0,
                        }
                      : undefined
                  }
                  transition={{ duration: 0.45, ease: LUX_EASE }}
                >
                  {item.char}
                </motion.span>
              )
            })}
          </div>
    </div>
  )
}

export default function NamingSection({ onNext }) {
  const reduce = useReducedMotion()
  const [scriptId, setScriptId] = useState('en')

  const activePron = PRONUNCIATION_MODES.find((m) => m.id === scriptId) || PRONUNCIATION_MODES[0]

  return (
    <section id="naming" className="chapter-section naming-section">
      <div className="chapter-inner">
        {/* Open Asymmetric Header: Headline + Integrated Inline Pronunciation on Left, Floating Mark Dock on Right (Zero Dead Void) */}
        <div className="naming-hero-split">
          <div className="naming-lead-col">
            <ChapterCrest label="The Name & Origin" />
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 70px)' }} data-ribbon-target="">
              A <em className="gold-word">coined word</em> carrying the family initials.
            </SplitLineReveal>
            <p className="lead-copy" style={{ marginTop: 18 }}>
              With no prior dictionary meaning or search clutter to live down, Svanya starts as an unwritten page —
              earned solely by what this kitchen serves every night.
            </p>

            {/* Open Borderless Pronunciation Strip directly beneath lead copy (eliminates negative space gap) */}
            <div className="naming-phonetic-inline">
              <div className="pron-rule-tabs" role="tablist" aria-label="Pronunciation scripts">
                <span className="pron-prefix">Pronounced</span>
                {PRONUNCIATION_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`pron-tab-link ${scriptId === m.id ? 'on' : ''}`}
                    onClick={() => setScriptId(m.id)}
                  >
                    {m.label}
                    {scriptId === m.id && (
                      <motion.span layoutId="pron-underline" className="pron-tab-line" />
                    )}
                  </button>
                ))}
              </div>

              <div className="pron-open-readout">
                <span className="pron-open-word">{activePron.display}</span>
                <span className="pron-open-note">{activePron.note}</span>
              </div>
            </div>
          </div>

          <div className="naming-dock-col">
            <div id="naming-stage-dock" className="mark-dock" style={{ width: 270, height: 270 }}>
              <div className="mark-dock-vitrine" />
              <DockedMark id="naming-docked-mark" mode="word" caption="Svanya · svahn·yah" />
            </div>
          </div>
        </div>

        <GoldHairline delay={0.1} style={{ margin: '44px 0 36px' }} />

        {/* Unboxed Monumental SVN Lineage Sculpture Floating Directly on Canvas */}
        <RevealCard className="naming-svn-open-band">
          <SvnPulse reduce={reduce} />
        </RevealCard>

        {/* Open 3-Column Hairline Provenance Ledger (Zero Boxy Cards) */}
        <div className="editorial-ledger-3">
          {COINAGE_FACTS.map((fact, idx) => (
            <RevealCard key={fact.tag} delay={0.07 * idx} className="ledger-col">
              <span className="eyebrow" style={{ marginBottom: 10 }}>{fact.tag}</span>
              <h3>{fact.title}</h3>
              <p>{fact.body}</p>
            </RevealCard>
          ))}
        </div>

        {/* Floating Typographic Pull-Quote (No Banner Box) */}
        <RevealCard className="promise-open-quote" delay={0.1}>
          <span className="eyebrow" style={{ justifyContent: 'center', marginBottom: 12 }}>
            The Meaning We Earn
          </span>
          <blockquote>
            A blank word cannot lean on folklore. Svanya becomes real only as a{' '}
            <em>promise this kitchen keeps — plate by plate, evening after evening, time and again.</em>
          </blockquote>
        </RevealCard>

        {onNext && (
          <div className="stage-next-row">
            <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="NEXT ACT">
              <span className="sun-mini-orb" />
              <span>Follow to Purpose &amp; Vision ↓</span>
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
