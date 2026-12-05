import { useState } from 'react'
import { motion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { COLOUR_PROPORTIONS, TYPE_ON_DARK } from '../data/brandData.js'
import { AnimatedCounter, Cue, LUX_EASE, ScrubbedMarquee, SplitLineReveal, TiltCard } from '../components/MotionPrimitives.jsx'

const SURFACE_PRESETS = [
  { id: 'menu', label: 'Evening Menu', bg: '#000000', accent: '#D4AF37', text: '#ECE5D8', tag: 'Jet Black · Champagne Gold' },
  { id: 'frame', label: 'Velvet Frame', bg: '#0B2E20', accent: '#D4AF37', text: '#ECE5D8', tag: 'Forest Green · Gold Line' },
  { id: 'bar', label: 'Bar & Private Dining', bg: '#390517', accent: '#E3C46A', text: '#ECE5D8', tag: 'Burgundy · Lustre Gold' },
]

// The mark is never flat: on every approved ground it is the lustre.
const LOGO_GROUNDS = [
  { id: 'black', label: 'Jet Black', bg: '#000000' },
  { id: 'forest', label: 'Forest Green', bg: '#0B2E20' },
  { id: 'burgundy', label: 'Burgundy', bg: '#390517' },
  { id: 'antique', label: 'Antique Gold', bg: '#3E3A1D' },
]

export default function ColourSection({ onCopy }) {
  const [hoveredSeg, setHoveredSeg] = useState(null)
  const [preset, setPreset] = useState(SURFACE_PRESETS[0])

  const copyHex = (label, hex) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(hex).catch(() => {})
    }
    onCopy(`${label} · ${hex} copied`)
  }

  return (
    <section id="colour" className="chapter-section" style={{ paddingTop: 0 }}>
      <ScrubbedMarquee
        baseVelocity={36}
        items={[
          '50% Jet Black #000000',
          '14% Champagne Gold #D4AF37',
          '8% Antique Gold #3E3A1D',
          '20% Forest Green #0B2E20',
          '8% Burgundy #390517',
          'Warm White type #ECE5D8',
        ]}
      />
      <div className="chapter-bleed" aria-hidden="true">
        <img src="./img/r-pdr.jpg" alt="" loading="lazy" />
      </div>
      <div className="chapter-inner" style={{ paddingTop: 'clamp(72px, 9vh, 110px)' }}>
        <div className="section-header-grid">
          <div>
            <Cue delay={0.04} y={14}>
              <ChapterCrest label="Colour System" />
            </Cue>
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }} delay={0.12}>
              Black leads. Gold follows.
            </SplitLineReveal>
          </div>
          <Cue delay={0.22} y={16}>
            <p className="lead-copy" style={{ marginTop: 0 }}>
              Five colours, in order of use. Black leads and carries the grounds. Gold follows as the metal and the
              line. Forest green is the one green, for frames and second grounds. Burgundy is kept for the bar, private
              dining and occasions. Click any colour to copy its hex.
            </p>
          </Cue>
        </div>

        {/* Interactive Proportion Bar */}
        <div className="prop-bar-wrap" role="region" aria-label="Colour proportion ratios">
          {COLOUR_PROPORTIONS.map((c) => {
            const isHov = hoveredSeg === c.id
            const flexVal = hoveredSeg === null ? c.pct : isHov ? c.pct + 12 : Math.max(6, c.pct - 3)
            return (
              <motion.div
                key={c.id}
                className={`prop-seg ${c.cls}`}
                style={{ flexGrow: flexVal, flexShrink: 1, flexBasis: 0 }}
                initial={{ opacity: 0, scaleY: 0.85 }}
                whileInView={{ opacity: 1, scaleY: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.9, ease: LUX_EASE }}
                onPointerEnter={() => setHoveredSeg(c.id)}
                onPointerLeave={() => setHoveredSeg(null)}
                onClick={() => copyHex(c.name, c.hex)}
                data-cursor="COPY HEX"
              >
                <div className="prop-num">
                  <AnimatedCounter to={c.pct} suffix="%" />
                </div>
                <div className="prop-name">{c.short}</div>
                <div className="prop-role">{c.role}</div>
              </motion.div>
            )
          })}
        </div>
        <p className="prop-note">
          Balance across the feed — a guide, not a rule: black leads, gold follows, forest green supports, and burgundy
          stays small so it keeps its value. Warm white ({TYPE_ON_DARK.hex}) is used for type on dark grounds.
        </p>

        {/* Sticky Split: Travelling Mark Dock + Swatch Deck */}
        <div className="sticky-split" style={{ marginTop: 44 }}>
          <div className="sticky-dock-col">
            <div id="colour-stage-dock" className="mark-dock">
              <div className="mark-dock-vitrine" />
              <DockedMark id="colour-docked-mark" mode="full" caption="Black leads · Gold follows" />
            </div>
          </div>

          <div className="swatch-grid" style={{ marginTop: 0, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            {COLOUR_PROPORTIONS.map((c) => (
              <TiltCard
                key={c.id}
                className="swatch-card is-dark"
                cursor="COPY HEX"
                onClick={() => copyHex(c.name, c.hex)}
              >
                <div className={`swatch-top swatch-lustre ${c.cls}`} style={{ '--sw': c.hex }} />
                <div className="swatch-body">
                  <div className="swatch-order">{c.order}</div>
                  <div className="swatch-name">{c.name}</div>
                  <div className="swatch-hex">{c.hex}</div>
                  <div className="swatch-rgb">RGB {c.rgb}</div>
                  <p className="swatch-desc">{c.desc}</p>
                </div>
              </TiltCard>
            ))}

            <TiltCard
              className="swatch-card is-dark is-type"
              cursor="COPY HEX"
              onClick={() => copyHex(TYPE_ON_DARK.name, TYPE_ON_DARK.hex)}
            >
              <div className="swatch-top swatch-type">
                <span>Aa</span>
              </div>
              <div className="swatch-body">
                <div className="swatch-order">Type on dark</div>
                <div className="swatch-name">{TYPE_ON_DARK.name}</div>
                <div className="swatch-hex">{TYPE_ON_DARK.hex}</div>
                <div className="swatch-rgb">RGB 236 · 229 · 216</div>
                <p className="swatch-desc">Not a ground colour. Used only for type on the dark grounds.</p>
              </div>
            </TiltCard>
          </div>
        </div>

        {/* The logo is always metal: the lustre mark on each approved ground */}
        <Cue delay={0.12} y={20} className="logo-grounds">
          <span className="eyebrow">The logo is always metal</span>
          <div className="logo-grounds-row">
            {LOGO_GROUNDS.map((g, gIdx) => (
              <motion.figure
                key={g.id}
                className="logo-ground"
                style={{ background: g.bg }}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.65, delay: gIdx * 0.08, ease: LUX_EASE }}
              >
                <div className="logo-ground-mark">
                  <div className="mask-el m-mark lus-surface" role="img" aria-label={`Svanya mark in lustre on ${g.label}`} />
                </div>
                <figcaption>{g.label}</figcaption>
              </motion.figure>
            ))}
          </div>
          <p className="prop-note" style={{ marginTop: 14 }}>
            Lustre runs Antique Gold to Champagne to a pale highlight. Patterns stay flat.
          </p>
        </Cue>

        {/* Live Surface Mood Previewer (Open Editorial Split) */}
        <div
          style={{
            marginTop: 52,
            padding: '36px 0 0',
            borderTop: '1px solid var(--line)',
            display: 'grid',
            gridTemplateColumns: '1fr 1.1fr',
            gap: 32,
            alignItems: 'center',
          }}
        >
          <div>
            <span className="eyebrow">Surface Combination Preview</span>
            <h3 className="display-h3" style={{ marginTop: 10 }}>
              How surfaces wear the palette
            </h3>
            <p className="lead-copy" style={{ fontSize: 14 }}>
              Switch surface recipes below to inspect typography contrast and gold restraint across different guest
              touchpoints.
            </p>
            <div className="chip-tabs" style={{ marginTop: 20 }}>
              {SURFACE_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`chip-tab ${preset.id === p.id ? 'on' : ''}`}
                  onClick={() => setPreset(p)}
                >
                  {preset.id === p.id && <motion.span layoutId="colour-preset-pill" className="chip-tab-bg" />}
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <motion.div
            animate={{ backgroundColor: preset.bg, color: preset.text }}
            transition={{ duration: 0.55, ease: LUX_EASE }}
            style={{
              padding: '32px 28px',
              border: `1px solid ${preset.accent}`,
              minHeight: 210,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12.5, letterSpacing: '0.13em', textTransform: 'uppercase', color: preset.accent }}>
                {preset.tag}
              </span>
              <span style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 18, color: preset.accent }}>
                Svanya
              </span>
            </div>
            <div>
              <div style={{ fontFamily: 'var(--serif)', fontSize: 34, fontWeight: 300, lineHeight: 1.08 }}>
                An evening at the table.
              </div>
              <div style={{ fontSize: 13, opacity: 0.8, marginTop: 8 }}>
                Char-roasted malai broccoli · Smoked ghee kulcha · Table 12 · ₹680
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
