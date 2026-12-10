import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { Cue, GoldHairline, LUX_EASE } from '../components/MotionPrimitives.jsx'

const LETTERS = [
  { char: 'S', label: 'S', svn: true, svnIndex: 0 },
  { char: 'v', label: 'V', svn: true, svnIndex: 1 },
  { char: 'a', svn: false },
  { char: 'n', label: 'N', svn: true, svnIndex: 2 },
  { char: 'y', svn: false },
  { char: 'a', svn: false },
]

const PRONUNCIATION_NOTES = [
  {
    label: 'Two Smooth Beats',
    key: 'Svaan · ya',
    note: 'Gentle stress on “Svaan”, opening into an unhurried “ya”.',
  },
  {
    label: 'Open Vowel',
    key: 'Warm “ah”, as in calm',
    note: 'One easy breath — smooth glide, open vowel, never clipped.',
  },
  {
    label: 'Root Cadence',
    key: 'Echoing “soignée”',
    note: 'Named for the hush and poise of a well-tended room.',
  },
]

const PHILOSOPHY_PILLARS = [
  {
    num: '01',
    lead: 'Soignée — care refined until it feels effortless.',
    copy: 'Every plate tasted, every table paced, every corner lit so guests feel held without ever seeing the labour.',
  },
  {
    num: '02',
    lead: 'Completed only when the guest sits down.',
    copy: 'The kitchen tends the fire, yet the brushstroke stays open at 2 o’clock until a guest closes the circle.',
  },
]

function SvnPulse({ reduce }) {
  const [pulsePhase, setPulsePhase] = useState(0)
  const [inView, setInView] = useState(false)
  const wrapRef = useRef(null)

  useEffect(() => {
    const target = wrapRef.current
    if (!target) return
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting)
        setInView(visible)
        if (visible) setPulsePhase(0)
      },
      { threshold: 0.2 }
    )
    io.observe(target)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (reduce || !inView) return undefined
    const id = window.setInterval(() => {
      setPulsePhase((p) => (p + 1) % 4)
    }, 900)
    return () => window.clearInterval(id)
  }, [reduce, inView])

  return (
    <div ref={wrapRef} className="svn-pulse">
      <div className="svn-open-head is-centered">
        <span className="eyebrow">Parent Lineage · Hotel SVN Lake Palace</span>
      </div>

      <div className="svn-word-stage" aria-label="Svanya carrying S, V, and N verbatim">
        {LETTERS.map((item, idx) => {
          const isLit = item.svn && (reduce || pulsePhase === item.svnIndex)
          if (!item.svn) {
            return (
              <span key={`${item.char}-${idx}`} className="svn-glyph is-soft">
                {item.char}
              </span>
            )
          }
          return (
            <motion.span
              key={`${item.char}-${idx}`}
              className={`svn-glyph is-svn ${isLit ? 'lit' : ''}`}
              animate={{
                y: isLit && !reduce ? -6 : 0,
                scale: isLit && !reduce ? 1.05 : 1,
              }}
              transition={{ duration: 0.42, ease: LUX_EASE }}
            >
              {item.char}
            </motion.span>
          )
        })}
      </div>
    </div>
  )
}

// Scene 02 script (seconds after arrival). One lead at a time:
//   0.00  the logo lands from the Opening (lead)
//   0.60  crest
//   1.00  dictionary plate frame
//   1.35  headword "svan·ya" (lead)
//   2.10  Say it like  ->  2.50  Inspired by  ->  2.90  House meaning
//   3.30  pronunciation notes, one after another
const T = { crest: 0.6, plate: 1.0, head: 1.35, rows: 2.1, rowStep: 0.4, notes: 3.3 }

export default function NamingSection({ onNext }) {
  const reduce = useReducedMotion()
  return (
    /* =========================================================
        SCENE 02 — PRONUNCIATION & PHILOSOPHY:
        Big Central Logo -> Dictionary Pronunciation -> Soignee Philosophy
       ========================================================= */
    <section id="naming" className="chapter-section stage-act naming-lexicon-act">
        <div className="naming-forest-band" aria-hidden="true" />
        <div className="chapter-inner naming-stage-inner">
          {/* Crest Centered at Top */}
          <Cue className="naming-stage-crest" delay={T.crest} y={14} duration={0.9}>
            <ChapterCrest label="The Name · Pronunciation & Philosophy" />
          </Cue>

          {/* Beat 1: Monumental Centered Logo Dock (Hero flies & expands cleanly here) */}
          <div className="naming-center-dock-wrap">
            <div id="naming-stage-dock" className="mark-dock naming-center-dock">
              <div className="mark-dock-vitrine" />
              <DockedMark id="naming-docked-mark" mode="word" handoff />
            </div>
          </div>

          {/* Beat 2: Proper Dictionary-Styled Pronunciation Entry Centered Below Logo */}
          <Cue className="lexicon-plate" delay={T.plate} y={20} duration={0.9}>
            <Cue className="lexicon-headword-center" data-ribbon-target="" delay={T.head} y={26} duration={1.25}>
              <span className="lexicon-dict-index">Entry · House Name</span>
              <h2 className="lexicon-headword">
                svan<span className="lexicon-syllable-dot">·</span>
                <em className="gold-word">ya</em>
              </h2>
            </Cue>

            <div className="lexicon-phonetic-ledger" aria-label="Hospitality pronunciation guide">
              <Cue className="lexicon-phon-item" delay={T.rows} y={16} duration={0.85}>
                <span className="lexicon-phon-tag">Say It Like</span>
                <span className="lexicon-respell">Svaan · ya</span>
              </Cue>
              <Cue className="lexicon-phon-item" delay={T.rows + T.rowStep} y={16} duration={0.85}>
                <span className="lexicon-phon-tag">Inspired By</span>
                <span className="lexicon-origin-inline">
                  French “Soignée” — tended with care
                </span>
              </Cue>
              <Cue className="lexicon-phon-item" delay={T.rows + 2 * T.rowStep} y={16} duration={0.85}>
                <span className="lexicon-phon-tag">House Meaning</span>
                <span className="lexicon-pos-inline">Quiet hospitality at every table</span>
              </Cue>
            </div>

            {/* Structured Dictionary Pronunciation Notes */}
            <div className="lexicon-notes-grid">
              {PRONUNCIATION_NOTES.map((item, idx) => (
                <Cue key={item.label} className="lexicon-note-card" delay={T.notes + idx * 0.24} y={16} duration={0.85}>
                  <span className="lexicon-note-label">{item.label}</span>
                  <div className="lexicon-note-key">{item.key}</div>
                  <p className="lexicon-note-copy">{item.note}</p>
                </Cue>
              ))}
            </div>
          </Cue>

          <GoldHairline ornament delay={0.18} style={{ margin: '44px 0 40px' }} />

          {/* Beat 3: Svanya's Philosophy — Derived from French Soignee & Tied to Hospitality */}
          <div className="philosophy-act">
            <Cue className="philosophy-thesis" y={20} duration={0.95}>
              <span className="eyebrow">Philosophy · From French “Soignée”</span>
              <h3 className="philosophy-headline">
                To be <em className="gold-word">soignée</em> is to care in every detail — until hospitality feels effortless.
              </h3>
              <p className="philosophy-elaboration">
                In classic kitchens, <em>soignée</em> marks work finished with quiet devotion. <b>Svanya</b> brings that
                standard to Vizianagaram — open-fire craft, calm warmth, and attentive pacing.
              </p>
            </Cue>

            <div className="philosophy-pillars-grid">
              {PHILOSOPHY_PILLARS.map((pillar, idx) => (
                <Cue as="article" key={pillar.num} className="philosophy-pillar" delay={0.2 + idx * 0.35} y={18} duration={0.9}>
                  <span className="lexicon-sense-num">{pillar.num}</span>
                  <div>
                    <p className="lexicon-sense-lead">{pillar.lead}</p>
                    <p className="lexicon-sense-copy">{pillar.copy}</p>
                  </div>
                </Cue>
              ))}
            </div>
          </div>

          <GoldHairline ornament delay={0.18} style={{ margin: '44px 0 34px' }} />

          <div className="naming-svn-open-band is-centered">
            <SvnPulse reduce={reduce} />
            <p className="lead-copy" style={{ margin: '18px auto 0', maxWidth: '40em', textAlign: 'center' }}>
              From Hotel SVN Lake Palace comes an unwritten word — proved nightly at the table.
            </p>
          </div>

          {/* Guided Hand-off Cue into Scene 03 (Studio Ideology) */}
          {onNext && (
            <Cue className="stage-next-row" delay={0.35} y={14}>
              <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="Ideology">
                <span className="stage-cue-pin" />
                <span>Follow to Studio Ideology ↓</span>
              </button>
            </Cue>
          )}
        </div>
      </section>
  )
}
