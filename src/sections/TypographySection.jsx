import { useState } from 'react'
import { motion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { TYPE_ROLES } from '../data/brandData.js'
import { Cue, FilmChapterEnvelope, LUX_EASE, REVEAL_VIEWPORT, SplitLineReveal } from '../components/MotionPrimitives.jsx'

export default function TypographySection({ onNext }) {
  const [sampleText, setSampleText] = useState('Welcome to Svanya')
  const [fontSize, setFontSize] = useState(64)
  const [tracking, setTracking] = useState(-1)
  const [italic, setItalic] = useState(false)
  const [foilMode, setFoilMode] = useState(true)

  return (
    <section id="typography" className="chapter-section">
      <FilmChapterEnvelope className="chapter-inner">
        <div className="section-header-grid">
          <div>
            <Cue delay={0.04} y={14}>
              <ChapterCrest label="Typography" />
            </Cue>
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }} delay={0.12}>
              Two voices. Zero noise.
            </SplitLineReveal>
          </div>
          <Cue delay={0.22} y={16}>
            <p className="lead-copy" style={{ marginTop: 0 }}>
              <b>The Seasons</b> (shown via Cormorant Garamond) sets heads and one italic voice line.{' '}
              <b>Hanken Grotesk</b> sets dishes, ₹ figures, and notes.
            </p>
          </Cue>
        </div>

        {/* Big Animated Specimen Pair */}
        <Cue delay={0.12} y={20} className="type-specimen-pair">
          <motion.div whileHover={{ y: -3 }}>
            <span className="eyebrow">Display Face · The Seasons</span>
            <div
              style={{
                fontFamily: 'var(--serif)',
                fontWeight: 300,
                fontSize: 'clamp(56px, 7vw, 108px)',
                lineHeight: 0.92,
                marginTop: 14,
              }}
            >
              Aa Ss <span className="lus-text" style={{ fontStyle: 'italic' }}>Italic</span>
            </div>
            <p className="lead-copy" style={{ fontSize: 13.5 }}>
              High-contrast serif echoing the brush stroke. Light for heads; Italic once per surface.
            </p>
            <a className="pill-btn" style={{ marginTop: 14 }} href="./fonts/CormorantGaramond-Variable.ttf" download>
              Download Cormorant TTF
            </a>
          </motion.div>

          <motion.div whileHover={{ y: -3 }} className="type-specimen-col-alt">
            <span className="eyebrow">Utility Face · Hanken Grotesk</span>
            <div
              style={{
                fontFamily: 'var(--sans)',
                fontWeight: 400,
                fontSize: 'clamp(52px, 6.2vw, 94px)',
                letterSpacing: '-0.03em',
                lineHeight: 0.95,
                marginTop: 14,
              }}
            >
              Aa Gg <span style={{ color: 'var(--gold-light)', fontWeight: 500 }}>₹780</span>
            </div>
            <p className="lead-copy" style={{ fontSize: 13.5 }}>
              Open counters and tabular figures shaped for clear reading by candlelight at 9–11 pt.
            </p>
            <a className="pill-btn" style={{ marginTop: 14 }} href="./fonts/HankenGrotesk-Variable.ttf" download>
              Download Hanken TTF
            </a>
          </motion.div>
        </Cue>

        {/* Live Interactive Type Tester + 6-Role Hierarchy */}
        <Cue delay={0.14} y={20} className="type-lab-grid">
          <div className="type-tester">
            <div className="type-tester-head">
              <span className="eyebrow">Live Specimen Tester</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button type="button" className="pill-btn" onClick={() => setItalic((v) => !v)}>
                  {italic ? 'Italic: ON' : 'Italic: OFF'}
                </button>
                <button type="button" className="pill-btn" onClick={() => setFoilMode((v) => !v)}>
                  {foilMode ? 'Gold Foil' : 'Bone Ink'}
                </button>
              </div>
            </div>

            <input
              type="text"
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              className="type-editable"
              style={{
                '--spec-size': `${fontSize}px`,
                letterSpacing: `${tracking * 0.01}em`,
                fontStyle: italic ? 'italic' : 'normal',
                fontWeight: 300,
                lineHeight: 1.05,
                color: foilMode ? 'var(--gold-light)' : 'var(--bone)',
                textShadow: foilMode ? '0 0 28px rgba(227, 196, 106, 0.32)' : 'none',
              }}
              aria-label="Live typography tester"
            />

            <div className="type-sliders-grid">
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--mute)', marginBottom: 6 }}>
                  <span>Size</span>
                  <span>{fontSize} px</span>
                </div>
                <input
                  className="range-gold"
                  type="range"
                  min={28}
                  max={96}
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--mute)', marginBottom: 6 }}>
                  <span>Tracking</span>
                  <span>{tracking}%</span>
                </div>
                <input
                  className="range-gold"
                  type="range"
                  min={-4}
                  max={14}
                  value={tracking}
                  onChange={(e) => setTracking(Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          <div>
            <div style={{ borderTop: '1px solid var(--line)' }}>
              {TYPE_ROLES.map((r, i) => (
                <motion.div
                  key={r.role}
                  className="type-role-row"
                  initial={{ opacity: 0, x: 18 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={REVEAL_VIEWPORT}
                  transition={{ duration: 0.55, delay: i * 0.06, ease: LUX_EASE }}
                  whileHover={{ x: 6 }}
                >
                  <div className="type-role-meta">
                    <span style={{ color: 'var(--bone)', fontWeight: 500 }}>{r.role}</span>
                    <span style={{ color: 'var(--gold-light)', fontVariantNumeric: 'tabular-nums' }}>{r.size}</span>
                  </div>
                  <span className={`type-role-sample is-${r.cls}`}>{r.sample}</span>
                  <span className="type-role-spec" style={{ color: 'var(--mute)' }}>{r.spec}</span>
                </motion.div>
              ))}
            </div>

            <div className="type-dock-wrap">
              <div id="typography-stage-dock" className="mark-dock" style={{ width: 170, height: 170 }}>
                <div className="mark-dock-vitrine" />
                <DockedMark id="typography-docked-mark" mode="word" caption="The Seasons Light · hand-spaced" />
              </div>
            </div>
          </div>
        </Cue>

        {onNext && (
          <Cue delay={0.18} y={12} className="stage-next-row">
            <button type="button" className="stage-sun-next" onClick={onNext} data-cursor="Next Act">
              <span className="stage-cue-pin" />
              <span>Discover the City Firsts ↓</span>
            </button>
          </Cue>
        )}
      </FilmChapterEnvelope>
    </section>
  )
}
