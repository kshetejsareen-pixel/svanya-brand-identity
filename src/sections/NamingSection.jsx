import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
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
    note: 'Set effortlessly in Hindi signage with balanced vertical rhythm.',
  },
  {
    id: 'te',
    label: 'Telugu',
    display: 'స్వాన్య',
    note: 'Written cleanly for local Vizianagaram street presence.',
  },
]

const COINAGE_FACTS = [
  {
    tag: 'Coined Word',
    title: 'Zero Dictionary Baggage',
    body: 'Not borrowed from any existing restaurant or lexicon. Almost nothing turns up on Google — giving the room a clean page to write itself.',
  },
  {
    tag: 'Root & Craft',
    title: 'Shaped from Savour & Soigné',
    body: 'Carries the poised restraint of soigné and an Indian tonal cadence, screened clear in Class 43 hospitality.',
  },
  {
    tag: 'Parent Lineage',
    title: 'S · V · N Inside the Name',
    body: 'The initials of Hotel SVN Lake Palace live inside Svanya by design — binding twenty years of local trust to a new table.',
  },
]

export default function NamingSection({ onNext }) {
  const reduce = useReducedMotion()
  const [pulsePhase, setPulsePhase] = useState(0)
  const [scriptId, setScriptId] = useState('en')

  // Continuous staggered loop drawing the eye to S -> v -> n -> all SVN initials
  useEffect(() => {
    if (reduce) return
    const timer = setInterval(() => {
      setPulsePhase((p) => (p + 1) % 4)
    }, 950)
    return () => clearInterval(timer)
  }, [reduce])

  const activePron = PRONUNCIATION_MODES.find((m) => m.id === scriptId) || PRONUNCIATION_MODES[0]

  return (
    <section id="naming" className="chapter-section naming-section stage-act">
      <div className="chapter-inner">
        <div className="section-header-grid">
          <div>
            <ChapterCrest label="The Name & Origin" />
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }} data-ribbon-target="">
              A <em className="gold-word">coined word</em> carrying the family initials.
            </SplitLineReveal>
            <p className="lead-copy" style={{ marginTop: 18 }}>
              With no dictionary entry or Google clutter to live down, Svanya starts as a clean slate — earned only
              by what this kitchen serves every night.
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div
              className="mark-dock"
              style={{ width: 250, height: 250 }}
              data-mark-dock="naming"
              data-dock-mode="word"
              data-dock-caption="Svanya · svahn·yah"
            >
              <div className="mark-dock-vitrine" />
            </div>
          </div>
        </div>

        <GoldHairline delay={0.14} style={{ margin: '44px 0 40px' }} />

        {/* Looping SVN Lineage Stage + Interactive Pronunciation */}
        <RevealCard className="naming-lineage-stage">
          <div className="naming-svn-panel">
            <span className="eyebrow" style={{ marginBottom: 18 }}>
              Parent Lineage · Hotel SVN Lake Palace
            </span>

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
                            y: isLit ? -4 : 0,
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
                Initials embedded verbatim inside <em>Svanya</em>
              </span>
            </div>
          </div>

          <div className="naming-phonetic-panel">
            <span className="eyebrow" style={{ marginBottom: 14 }}>
              Pronunciation Notes
            </span>

            <div className="pron-tab-row">
              {PRONUNCIATION_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`pill-btn ${scriptId === m.id ? 'on' : ''}`}
                  onClick={() => setScriptId(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="pron-display-box">
              <div className="pron-big">{activePron.display}</div>
              <p className="pron-note">{activePron.note}</p>
            </div>
          </div>
        </RevealCard>

        {/* Three Crisp Derivation Facts (Full Width) */}
        <div className="cols-3" style={{ marginTop: 28 }}>
          {COINAGE_FACTS.map((fact, idx) => (
            <RevealCard key={fact.tag} delay={0.08 * idx} className="gcard coinage-card">
              <span className="eyebrow" style={{ marginBottom: 12 }}>{fact.tag}</span>
              <h3>{fact.title}</h3>
              <p>{fact.body}</p>
            </RevealCard>
          ))}
        </div>

        {/* Core Story: A Promise Kept Time and Again */}
        <RevealCard className="promise-callout" delay={0.12}>
          <span className="eyebrow" style={{ justifyContent: 'center', marginBottom: 14 }}>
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
