import { Fragment, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { GoldHairline, LUX_EASE } from '../components/MotionPrimitives.jsx'
import { useSceneActs } from '../components/useSceneActs.js'
import { CUSPED_DIAMOND_D } from '../components/PatternSystem.jsx'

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
        <span className="eyebrow n2">Parent Lineage · Hotel SVN Lake Palace</span>
      </div>

      <div className="svn-word-stage" aria-label="Svanya carrying S, V, and N verbatim">
        {LETTERS.map((item, idx) => {
          const isLit = item.svn && (reduce || pulsePhase === item.svnIndex)
          if (!item.svn) {
            return (
              <span key={`${item.char}-${idx}`} className="n2 n2-letter" style={{ '--d': `${0.25 + idx * 0.1}s` }}>
                <span className="svn-glyph is-soft">{item.char}</span>
              </span>
            )
          }
          return (
            <span key={`${item.char}-${idx}`} className="n2 n2-letter" style={{ '--d': `${0.25 + idx * 0.1}s` }}>
            <motion.span
              className={`svn-glyph is-svn ${isLit ? 'lit' : ''}`}
              animate={{
                y: isLit && !reduce ? -6 : 0,
                scale: isLit && !reduce ? 1.05 : 1,
              }}
              transition={{ duration: 0.42, ease: LUX_EASE }}
            >
              {item.char}
            </motion.span>
            </span>
          )
        })}
      </div>
    </div>
  )
}

// Scene 02 is staged like the Opening: one lead at a time, on the same silk curve.
//   the mark lands (lead)  ->  lattice wakes  ->  crest  ->  "svan" · "ya"  ->  the three readings
//   ->  notes; further down: thesis, pillars, lineage, and the way on. See useSceneActs.
const landed = (sec) => sec.classList.contains('is-arrived') && sec.classList.contains('is-landed')

const HEADLINE = [
  ...'To be'.split(' ').map((w) => ({ w })),
  { w: 'soignée', gold: true },
  ...'is to care in every detail — until hospitality feels effortless.'.split(' ').map((w) => ({ w })),
]

const d = (s) => ({ '--d': `${s}s` })

export default function NamingSection({ onNext }) {
  const reduce = useReducedMotion()
  const sectionRef = useRef(null)
  useSceneActs(sectionRef, landed)
  return (
    /* =========================================================
        SCENE 02 — PRONUNCIATION & PHILOSOPHY:
        Big Central Logo -> Dictionary Pronunciation -> Soignee Philosophy
       ========================================================= */
    <section id="naming" ref={sectionRef} className="chapter-section stage-act naming-lexicon-act">
        <div className="naming-forest-band" aria-hidden="true" />
        {/* The Opening's lattice wakes behind the landed mark, with the same slow sheen */}
        <div className="naming-lattice" aria-hidden="true">
          <svg width="100%" height="100%">
            <defs>
              <pattern id="naming-p01" width="120" height="120" patternUnits="userSpaceOnUse">
                <path d={CUSPED_DIAMOND_D} transform="translate(60 60) scale(1.2) translate(-50 -50)" fill="none" stroke="#D4AF37" strokeWidth="1.15" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#naming-p01)" />
          </svg>
          <div className="hero-lattice-sheen" />
        </div>
        <div className="chapter-inner naming-stage-inner">
          {/* Crest Centered at Top */}
          <div className="naming-stage-crest" data-act="0.3">
            <div className="n2">
              <ChapterCrest label="The Name · Pronunciation & Philosophy" />
            </div>
          </div>

          {/* Beat 1: Monumental Centered Logo Dock (Hero flies & expands cleanly here) */}
          <div className="naming-center-dock-wrap">
            <div id="naming-stage-dock" className="mark-dock naming-center-dock">
              <div className="mark-dock-vitrine" />
              <DockedMark id="naming-docked-mark" mode="word" handoff />
            </div>
          </div>

          {/* Beat 2: Proper Dictionary-Styled Pronunciation Entry Centered Below Logo */}
          <div className="lexicon-plate">
            <div className="lexicon-headword-center" data-ribbon-target="" data-act="1.7">
              <span className="lexicon-dict-index n2">Entry · House Name</span>
              <h2 className="lexicon-headword">
                <span className="n2 n2-say is-first" style={d(0.3)}>svan</span>
                <span className="lexicon-syllable-dot n2" style={d(0.7)}>·</span>
                <em className="gold-word n2 n2-say is-second" style={d(0.95)}>ya</em>
              </h2>
            </div>

            <div className="lexicon-phonetic-ledger" data-act="1.7" aria-label="Hospitality pronunciation guide">
              <div className="lexicon-phon-item n2" style={d(0.55)}>
                <span className="lexicon-phon-tag">Say It Like</span>
                <span className="lexicon-respell">Svaan · ya</span>
              </div>
              <div className="lexicon-phon-item n2" style={d(0.9)}>
                <span className="lexicon-phon-tag">Inspired By</span>
                <span className="lexicon-origin-inline">
                  French “Soignée” — tended with care
                </span>
              </div>
              <div className="lexicon-phon-item n2" style={d(1.25)}>
                <span className="lexicon-phon-tag">House Meaning</span>
                <span className="lexicon-pos-inline">Quiet hospitality at every table</span>
              </div>
            </div>

            {/* Structured Dictionary Pronunciation Notes */}
            <div className="lexicon-notes-grid" data-act="1">
              {PRONUNCIATION_NOTES.map((item, idx) => (
                <div key={item.label} className="lexicon-note-card n2" style={d(idx * 0.28)}>
                  <span className="lexicon-note-label">{item.label}</span>
                  <div className="lexicon-note-key">{item.key}</div>
                  <p className="lexicon-note-copy">{item.note}</p>
                </div>
              ))}
            </div>
          </div>

          <GoldHairline ornament delay={0.18} style={{ margin: '44px 0 40px' }} />

          {/* Beat 3: Svanya's Philosophy — Derived from French Soignee & Tied to Hospitality */}
          <div className="philosophy-act">
            <div className="philosophy-thesis" data-act="1.9">
              <span className="eyebrow n2">Philosophy · From French “Soignée”</span>
              <h3 className="philosophy-headline">
                {HEADLINE.map((t, i) => (
                  <Fragment key={i}>
                    {t.gold ? (
                      <em className="gold-word n2 n2-word" style={d(0.3 + i * 0.07)}>{t.w}</em>
                    ) : (
                      <span className="n2 n2-word" style={d(0.3 + i * 0.07)}>{t.w}</span>
                    )}
                    {i < HEADLINE.length - 1 ? ' ' : null}
                  </Fragment>
                ))}
              </h3>
              <p className="philosophy-elaboration n2" style={d(1.45)}>
                In classic kitchens, <em>soignée</em> marks work finished with quiet devotion. <b>Svanya</b> brings that
                standard to Vizianagaram — open-fire craft, calm warmth, and attentive pacing.
              </p>
            </div>

            <div className="philosophy-pillars-grid" data-act="1.2">
              {PHILOSOPHY_PILLARS.map((pillar, idx) => (
                <article key={pillar.num} className="philosophy-pillar n2" style={d(idx * 0.55)}>
                  <span className="lexicon-sense-num">{pillar.num}</span>
                  <div>
                    <p className="lexicon-sense-lead">{pillar.lead}</p>
                    <p className="lexicon-sense-copy">{pillar.copy}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <GoldHairline ornament delay={0.18} style={{ margin: '44px 0 34px' }} />

          <div className="naming-svn-open-band is-centered" data-act="1.6">
            <SvnPulse reduce={reduce} />
            <p className="lead-copy n2" style={{ margin: '18px auto 0', maxWidth: '40em', textAlign: 'center', ...d(1.1) }}>
              From Hotel SVN Lake Palace comes an unwritten word — proved nightly at the table.
            </p>
          </div>

          {/* Guided Hand-off Cue into Scene 03 (Studio Ideology) */}
          {onNext && (
            <div className="stage-next-row" data-act="0.5">
              <button type="button" className="stage-sun-next n2" onClick={onNext} data-cursor="Ideology">
                <span className="stage-cue-pin" />
                <span>Follow to Studio Ideology ↓</span>
              </button>
            </div>
          )}
        </div>
      </section>
  )
}
