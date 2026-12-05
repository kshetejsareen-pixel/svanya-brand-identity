import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { GoldHairline, LUX_EASE, SplitLineReveal } from '../components/MotionPrimitives.jsx'

const LETTERS = [
  { char: 'S', svn: true, svnIndex: 0 },
  { char: 'v', svn: true, svnIndex: 1 },
  { char: 'a', svn: false },
  { char: 'n', svn: true, svnIndex: 2 },
  { char: 'y', svn: false },
  { char: 'a', svn: false },
]

const PRONUNCIATION_NOTES = [
  {
    label: 'Syllabication & Stress',
    key: 'SVAHN · yah',
    note: 'Two calm syllables (svan·ya). Primary stress settles gently on the first syllable, dropping smoothly into an unclipped, open final vowel.',
  },
  {
    label: 'Consonant & Vowel Weight',
    key: '/ˈsvɑːn.jə/',
    note: 'Sounded in one seamless breath: a crisp initial “sv-” glide opening into a broad, warm “ah” (as in calm), never rushed or nasalized.',
  },
  {
    label: 'Acoustic Kinship · Fr. Soignée',
    key: '≈ soignée /swa.ɲe/',
    note: 'Shaped after the English culinary cadence of the French “soignée” — carrying the hush, grace, and polished warmth of the word before a dish arrives.',
  },
]

const PHILOSOPHY_PILLARS = [
  {
    num: '01',
    lead: 'Soignée — care refined until it feels effortless.',
    copy: 'In classical gastronomy and hospitality, the French word “soignée” (from soigner, to tend and finish with devotion) is the quietest and highest praise a house can earn: every plate tasted, every table paced, every corner lit so the guest feels held without ever seeing the labour.',
  },
  {
    num: '02',
    lead: 'Completed only when the guest sits down.',
    copy: 'Even a soignée kitchen is only part of the circle on its own. That is why the Svanya brushstroke lifts open at 2 o’clock — the house sets the standard and tends the fire, yet the emblem and evening complete themselves only when the guest arrives at the table.',
  },
]

const COINING_PILLARS = [
  {
    num: '01 · An Unwritten Page',
    title: 'Zero borrowed baggage',
    body: 'Instead of leaning on an existing dictionary cliché or crowded culinary term, the name was coined cleanly from scratch — free of prior clutter so every association belongs solely to this house.',
  },
  {
    num: '02 · Parent House Spine',
    title: 'Initials S, V & N carried verbatim',
    body: 'Coined exclusively for Hotel SVN Lake Palace (Est. 2007), the letters S, V, and N sit unbroken inside “Svanya” — locking twenty years of Vizianagaram trust into the spine of the name.',
  },
  {
    num: '03 · Earned Every Evening',
    title: 'Meaning proved in service',
    body: 'A coined word begins blank by design: what starts purely as poised sound matures into reputation night after night through live fire, steady craft, and guests who return.',
  },
]

// Sequentially illuminates S -> V -> N verbatim inside Svanya while in viewport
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
            Initials carried verbatim inside <em>Svanya</em>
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
              animate={isLit && !reduce ? { y: -6, scale: 1.04 } : { y: 0, scale: 1 }}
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

export default function NamingSection({ onNext }) {
  const reduce = useReducedMotion()

  const goRoots = () => {
    const el = document.getElementById('roots')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      {/* =========================================================
          SCENE 02 — PRONUNCIATION & PHILOSOPHY:
          Big Central Logo -> Dictionary Pronunciation -> Soignee Philosophy
         ========================================================= */}
      <section id="naming" className="chapter-section stage-act naming-lexicon-act">
        <div className="naming-forest-band" aria-hidden="true" />
        <div className="chapter-inner naming-stage-inner">
          {/* Crest Centered at Top */}
          <motion.div
            className="naming-stage-crest"
            initial={reduce ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: LUX_EASE }}
          >
            <ChapterCrest label="The Name · Pronunciation & Philosophy" />
          </motion.div>

          {/* Beat 1: Monumental Centered Logo Dock (Hero flies & expands cleanly here) */}
          <div className="naming-center-dock-wrap">
            <div id="naming-stage-dock" className="mark-dock naming-center-dock">
              <div className="mark-dock-vitrine" />
              <DockedMark id="naming-docked-mark" mode="word" />
            </div>
          </div>

          {/* Beat 2: Proper Dictionary-Styled Pronunciation Entry Centered Below Logo */}
          <motion.div
            className="lexicon-plate"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.72, ease: LUX_EASE }}
          >
            <div className="lexicon-headword-center" data-ribbon-target="">
              <span className="lexicon-dict-index">Entry · Proper House Name</span>
              <h2 className="lexicon-headword">
                svan<span className="lexicon-syllable-dot">·</span>
                <em className="gold-word">ya</em>
              </h2>
            </div>

            <div className="lexicon-phonetic-ledger" aria-label="Dictionary pronunciation guide">
              <div className="lexicon-phon-item">
                <span className="lexicon-phon-tag">IPA</span>
                <span className="lexicon-ipa">/ˈsvɑːn.jə/</span>
              </div>
              <div className="lexicon-phon-item">
                <span className="lexicon-phon-tag">Pronounced</span>
                <span className="lexicon-respell">SVAHN · yah</span>
              </div>
              <div className="lexicon-phon-item">
                <span className="lexicon-phon-tag">Part of Speech</span>
                <span className="lexicon-pos-inline">noun (house philosophy)</span>
              </div>
              <div className="lexicon-phon-item">
                <span className="lexicon-phon-tag">Phonetic Root</span>
                <span className="lexicon-origin-inline">
                  after French <em>soignée</em> (/swa.ɲe/)
                </span>
              </div>
            </div>

            {/* Structured Dictionary Pronunciation Notes */}
            <div className="lexicon-notes-grid">
              {PRONUNCIATION_NOTES.map((item, idx) => (
                <motion.div
                  key={item.label}
                  className="lexicon-note-card"
                  initial={reduce ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.65, delay: 0.1 + idx * 0.1, ease: LUX_EASE }}
                >
                  <span className="lexicon-note-label">{item.label}</span>
                  <div className="lexicon-note-key">{item.key}</div>
                  <p className="lexicon-note-copy">{item.note}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <GoldHairline delay={0.18} style={{ margin: '44px 0 40px' }} />

          {/* Beat 3: Svanya's Philosophy — Derived from French Soignee & Tied to Hospitality */}
          <div className="philosophy-act">
            <motion.div
              className="philosophy-thesis"
              initial={reduce ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, ease: LUX_EASE }}
            >
              <span className="eyebrow">The Philosophy · Derived From French “Soignée”</span>
              <h3 className="philosophy-headline">
                To be <em className="gold-word">soignée</em> is to care deeply in every detail — until hospitality feels effortless.
              </h3>
              <p className="philosophy-elaboration">
                Drawn directly from the French word <em>soignée</em> — used in great dining rooms for
                work that is scrupulously prepared, tended with quiet grace, and finished to the very last
                detail — <b>Svanya</b> carries that sensibility into an Indian dining room: thoughtful
                open-fire craft, calm warmth at the door, and a table where the guest is looked after
                before they ever have to ask.
              </p>
            </motion.div>

            <div className="philosophy-pillars-grid">
              {PHILOSOPHY_PILLARS.map((pillar, idx) => (
                <motion.article
                  key={pillar.num}
                  className="philosophy-pillar"
                  initial={reduce ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.7, delay: 0.14 + idx * 0.12, ease: LUX_EASE }}
                >
                  <span className="lexicon-sense-num">{pillar.num}</span>
                  <div>
                    <p className="lexicon-sense-lead">{pillar.lead}</p>
                    <p className="lexicon-sense-copy">{pillar.copy}</p>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>

          {/* Beat 4: Guided Hand-off Cue into Scene 03 (Coining & Hotel SVN Roots) */}
          <motion.div
            className="stage-next-row"
            initial={reduce ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.35, ease: LUX_EASE }}
          >
            <button type="button" className="stage-sun-next" onClick={goRoots} data-cursor="COINING">
              <span className="stage-cue-pin" />
              <span>Follow to Coining &amp; Hotel SVN Roots ↓</span>
            </button>
          </motion.div>
        </div>
      </section>

      {/* =========================================================
          SCENE 03 — COINING & ROOTS: Why Coined + Hotel SVN Lake Palace
         ========================================================= */}
      <section id="roots" className="chapter-section stage-act roots-stage-section">
        <div className="roots-antique-band" aria-hidden="true" />
        <div className="chapter-inner">
          {/* Beat 1: Headline + Coining Rationale */}
          <div className="roots-header-band">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.72, ease: LUX_EASE }}
            >
              <ChapterCrest label="Coining & Origin · Hotel SVN Lake Palace" />
              <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 70px)' }} data-ribbon-target="">
                Coined from scratch for <em className="gold-word">Hotel SVN Lake Palace</em>.
              </SplitLineReveal>
            </motion.div>

            <motion.p
              className="lead-copy"
              style={{ marginTop: 18, maxWidth: '46em' }}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.72, delay: 0.16, ease: LUX_EASE }}
            >
              While the sound echoes <em>soignée</em>, the spelling was engineered exclusively for{' '}
              <b>Hotel SVN Lake Palace</b> — carrying zero borrowed baggage while folding the parent
              house initials <b>S</b>, <b>V</b>, and <b>N</b> verbatim inside Svanya so twenty years of
              Vizianagaram trust live permanently in the kitchen’s name.
            </motion.p>
          </div>

          <GoldHairline delay={0.2} style={{ margin: '36px 0 10px' }} />

          {/* Beat 2: Three-Column Coining Architecture Ledger */}
          <div className="editorial-ledger-3">
            {COINING_PILLARS.map((item, idx) => (
              <motion.article
                key={item.num}
                className="ledger-col"
                initial={reduce ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.68, delay: 0.1 + idx * 0.1, ease: LUX_EASE }}
              >
                <span className="eyebrow" style={{ marginBottom: 10 }}>{item.num}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </motion.article>
            ))}
          </div>

          {/* Beat 3: Full-Stage Monumental S·V·N Sequence */}
          <motion.div
            className="naming-svn-open-band"
            style={{ marginTop: 34 }}
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.78, delay: 0.22, ease: LUX_EASE }}
          >
            <SvnPulse reduce={reduce} />
          </motion.div>

          {/* Beat 4: Quiet Kitchen Promise Takeaway */}
          <motion.div
            className="promise-open-quote"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, delay: 0.32, ease: LUX_EASE }}
          >
            <blockquote>
              From Hotel SVN Lake Palace comes an unwritten word — made real only by a{' '}
              <em>promise this kitchen keeps, night after night.</em>
            </blockquote>
          </motion.div>

          {/* Beat 5: Guided Hand-off Cue into Scene 04 (Purpose) */}
          {onNext && (
            <motion.div
              className="stage-next-row"
              initial={reduce ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, delay: 0.4, ease: LUX_EASE }}
            >
              <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="NEXT ACT">
                <span className="stage-cue-pin" />
                <span>Follow to Purpose &amp; Vision ↓</span>
              </button>
            </motion.div>
          )}
        </div>
      </section>
    </>
  )
}
