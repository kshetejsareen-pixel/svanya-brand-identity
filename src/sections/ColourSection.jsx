import { useState } from 'react'
import { motion } from 'framer-motion'
import ChapterCrest from '../components/ChapterCrest.jsx'
import DockedMark from '../components/DockedMark.jsx'
import { JaliGlareOverlay, PatternFrieze } from '../components/PatternSystem.jsx'
import { COLOUR_PROPORTIONS, TYPE_ON_DARK } from '../data/brandData.js'
import { AnimatedCounter, Cue, GoldHairline, LUX_EASE, ScrubbedMarquee, SplitLineReveal, TiltCard } from '../components/MotionPrimitives.jsx'

const LUSTRE_CRAFT_MODES = [
  {
    id: 'foil-black',
    label: 'Hot-Stamped Foil · Black',
    bg: '#000000',
    accent: '#D4AF37',
    rim: 'rgba(212, 175, 55, 0.35)',
    specNote: 'Pantone 871 C metallic foil stamped onto uncoated 600 gsm Jet Black menu stock.',
    dish: 'Evening Tasting Book · Cover',
  },
  {
    id: 'brass-door',
    label: 'Brushed Door Brass',
    bg: '#0A0908',
    accent: '#E3C46A',
    rim: 'rgba(227, 196, 106, 0.38)',
    specNote: '3–5 mm architectural brass PVD cut-outs backlit by warm 3000K grazing LED along fluted timber.',
    dish: 'Entrance Wall · 3000K Grazing Halo',
  },
  {
    id: 'velvet-forest',
    label: 'Forest Velvet & Foil',
    bg: '#0B2E20',
    accent: '#E3C46A',
    rim: 'rgba(212, 175, 55, 0.32)',
    specNote: 'Flat matte Forest Green frame paired strictly with gilded rules and open-arc hardware.',
    dish: 'Bill Jacket & Sommelier Folder',
  },
  {
    id: 'cellar-burgundy',
    label: 'Reserve Burgundy Foil',
    bg: '#390517',
    accent: '#F5E1A4',
    rim: 'rgba(245, 225, 164, 0.3)',
    specNote: 'Deep matte Burgundy reserved for bar coasters, cellar seals, and private dining invitations.',
    dish: 'Bar & Private Dining Seal',
  },
]

export default function ColourSection({ onCopy }) {
  const [craftMode, setCraftMode] = useState(LUSTRE_CRAFT_MODES[0])
  const [lightAngle, setLightAngle] = useState(124)
  const [specimenPos, setSpecimenPos] = useState({ x: 50, y: 50 })

  const handleSpecimenMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = Math.round(((e.clientX - r.left) / Math.max(1, r.width)) * 100)
    const y = Math.round(((e.clientY - r.top) / Math.max(1, r.height)) * 100)
    setSpecimenPos({ x, y })
  }

  const primaryBlack = COLOUR_PROPORTIONS[0] // 50% Jet Black (#000000)
  const secondaryColours = COLOUR_PROPORTIONS.slice(1) // 20% Forest, 15% Champagne, 10% Burgundy, 5% Antique

  const copyHex = (label, hex) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(hex).catch(() => {})
    }
    onCopy(`${label} · ${hex} copied`)
  }

  return (
    <section id="colour" className="chapter-section" style={{ paddingTop: 0 }}>
      <PatternFrieze pattern="p02" className="pattern-frieze-bleed" />
      <ScrubbedMarquee
        baseVelocity={36}
        items={[
          '50% Jet Black #000000',
          '20% Forest Green #0B2E20',
          '15% Champagne Gold Lustre',
          '10% Burgundy #390517',
          '5% Antique Gold #3E3A1D',
          'Warm White Type Only #ECE5D8',
        ]}
      />
      <div className="chapter-bleed" aria-hidden="true">
        <img src="./img/r-pdr.jpg" alt="" loading="lazy" />
      </div>

      <div className="chapter-inner" style={{ paddingTop: 'clamp(72px, 9vh, 110px)' }}>
        {/* Header Row */}
        <div className="section-header-grid">
          <div>
            <Cue delay={0.04} y={14}>
              <ChapterCrest label="Colour Management System" />
            </Cue>
            <SplitLineReveal as="h2" className="display-h1" style={{ fontSize: 'clamp(40px, 5vw, 72px)' }} delay={0.12}>
              Black leads. <em className="gold-word">Every ratio follows.</em>
            </SplitLineReveal>
          </div>
          <Cue delay={0.22} y={16}>
            <p className="lead-copy" style={{ marginTop: 0 }}>
              A clear governance ladder for every designer who builds on Svanya — ordered strictly from highest surface
              use (<b>50%</b>) down to quiet accent depth (<b>5%</b>). Click any swatch to copy its exact code.
            </p>
          </Cue>
        </div>

        {/* Clean 50 / 20 / 15 / 10 / 5 Architectural Ratio Index Bar */}
        <Cue delay={0.14} y={14} className="colour-ratio-strip" aria-label="Colour allocation ratios sorted by highest usage">
          {COLOUR_PROPORTIONS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`ratio-seg ${c.cls}`}
              style={{ flex: c.pct }}
              onClick={() => copyHex(c.name, c.hex)}
              data-cursor="Copy Hex"
              title={`${c.name} (${c.pct}%) — Click to copy ${c.hex}`}
            >
              <span className="ratio-seg-pct">{c.pct}%</span>
              {c.pct >= 10 && <span className="ratio-seg-name">{c.short}</span>}
            </button>
          ))}
        </Cue>

        {/* Rank 01 · 50% Jet Black Anchor Stage — Travelling Emblem Lands Directly on #000000 */}
        <Cue delay={0.16} y={22} className="colour-black-hero">
          <div className="colour-black-stage-dock">
            <div id="colour-stage-dock" className="mark-dock" style={{ width: 204, height: 204 }}>
              <div className="mark-dock-vitrine" />
              <DockedMark id="colour-docked-mark" mode="full" caption="Emblem lands cleanly on Jet Black" />
            </div>
          </div>

          <div className="colour-black-meta">
            <div className="colour-rank-row">
              <span className="eyebrow">{primaryBlack.rank}</span>
              <button
                type="button"
                className="pill-btn"
                onClick={() => copyHex(primaryBlack.name, primaryBlack.hex)}
                data-cursor="Copy #000000"
              >
                Copy {primaryBlack.hex}
              </button>
            </div>

            <div className="colour-hero-pct-row">
              <span className="colour-hero-pct">
                <AnimatedCounter to={primaryBlack.pct} suffix="%" />
              </span>
              <div>
                <h3 className="colour-hero-name">{primaryBlack.name}</h3>
                <div className="colour-spec-meta">
                  {primaryBlack.hex} · RGB {primaryBlack.rgb} · Matte Primary Surface
                </div>
              </div>
            </div>

            <p className="colour-hero-desc">{primaryBlack.desc}</p>

            <div className="colour-governance-pill">
              <strong>Designer Rule:</strong> {primaryBlack.rule}
            </div>
          </div>
        </Cue>

        {/* Ranks 02 -> 05 · Unified Multi-Colour Logo Matrix (Ordered Highest Usage First: 20% -> 15% -> 10% -> 5%) */}
        <div className="colour-matrix-head">
          <span className="eyebrow">Multi-Colour Emblem Display · Ordered Highest Usage First</span>
          <span className="colour-matrix-sub">True flat matte grounds showing approved emblem contrast</span>
        </div>

        <div className="colour-matrix-grid">
          {secondaryColours.map((c, idx) => {
            const isFoilOnly = c.id === 'champagne'
            return (
              <TiltCard
                key={c.id}
                className="colour-system-card"
                cursor="Copy Hex"
                jaliGlare
                onClick={() => copyHex(c.name, c.hex)}
                style={{ transitionDelay: `${idx * 40}ms` }}
              >
                {/* Allocation Bar Header */}
                <div className="cs-alloc-bar-wrap">
                  <span className="cs-rank-label">{c.rank}</span>
                  <span className="cs-pct-badge">{c.pct}%</span>
                </div>
                <div className="cs-meter-track" aria-hidden="true">
                  <motion.div
                    className="cs-meter-fill"
                    style={{ background: c.id === 'antique' || c.id === 'champagne' ? '#D4AF37' : '#ECE5D8' }}
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: c.pct / 50 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.85, delay: 0.1 + idx * 0.08, ease: LUX_EASE }}
                  />
                </div>

                {/* Live Logo-on-Colour Specimen Stage — Logo is Always Metal */}
                <div
                  className={`cs-logo-stage ${isFoilOnly ? 'is-foil-only' : ''}`}
                  style={{ background: isFoilOnly ? '#000000' : c.hex }}
                >
                  {isFoilOnly && <span className="cs-foil-badge">Foil Hardware Only</span>}
                  <div className="cs-logo-box">
                    <div
                      className="mask-el m-mark lus-surface"
                      role="img"
                      aria-label={isFoilOnly ? `Svanya metallic foil emblem in ${c.name} on Jet Black` : `Svanya emblem on ${c.name}`}
                    />
                  </div>
                  <span className="cs-hex-chip">{c.hex}</span>
                </div>

                {/* Designer Management Spec Body */}
                <div className="cs-card-body">
                  <div className="cs-card-title-row">
                    <h4>{c.name}</h4>
                    <span className="cs-rgb-tag">RGB {c.rgb}</span>
                  </div>
                  <div className="cs-role-tag">{c.role}</div>
                  <p className="cs-card-desc">{c.desc}</p>
                  <div className="cs-rule-foot">{c.rule}</div>
                </div>
              </TiltCard>
            )
          })}
        </div>

        {/* Typography Ink Only Guardrail Banner */}
        <Cue delay={0.14} y={14} className="colour-ink-guardrail">
          <div className="ink-swatch-pill" onClick={() => copyHex(TYPE_ON_DARK.name, TYPE_ON_DARK.hex)} data-cursor="Copy #ECE5D8">
            <span className="ink-aa">Aa</span>
            <div>
              <strong>{TYPE_ON_DARK.name} · {TYPE_ON_DARK.hex}</strong>
              <span>RGB 236 · 229 · 216 — Strictly Typography Ink On Dark Grounds (0% Card Fill)</span>
            </div>
          </div>
          <span className="ink-hint">Click to copy Warm White text token</span>
        </Cue>

        <GoldHairline ornament delay={0.18} style={{ margin: '48px 0 42px' }} />

        {/* Creative Lustre Atelier — Interactive Light Angle & Physical Foil Craft Studio */}
        <Cue delay={0.14} y={20} className="lustre-atelier">
          <div>
            <span className="eyebrow">Creative Lustre Direction · Light Behaviour Studio</span>
            <h3 className="display-h2" style={{ fontSize: 'clamp(28px, 3.2vw, 44px)', marginTop: 10 }}>
              Lustre is light on metal — never a flat background yellow.
            </h3>
            <p className="lead-copy" style={{ fontSize: 14.5, maxWidth: '42em' }}>
              Keep background surfaces pure flat matte (<b>#000000</b>, <b>#0B2E20</b>, <b>#390517</b>) so only
              physical brass, hot foil stamping, and hairline borders wake up when light sweeps the room. Choose a craft
              medium and scrub the grazing angle below.
            </p>

            <div className="chip-tabs" style={{ marginTop: 22 }}>
              {LUSTRE_CRAFT_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`chip-tab ${craftMode.id === m.id ? 'on' : ''}`}
                  onClick={() => setCraftMode(m)}
                >
                  {craftMode.id === m.id && <motion.span layoutId="lustre-craft-pill" className="chip-tab-bg" />}
                  {m.label}
                </button>
              ))}
            </div>

            <div className="atelier-angle-control">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, letterSpacing: '0.03em', textTransform: 'none', color: 'var(--label-stone)', marginBottom: 8 }}>
                <span>3000K Light Grazing Angle</span>
                <span>{lightAngle}°</span>
              </div>
              <input
                className="range-gold"
                type="range"
                min={15}
                max={165}
                value={lightAngle}
                onChange={(e) => setLightAngle(Number(e.target.value))}
                aria-label="Foil light grazing angle"
              />
            </div>

            <p className="atelier-spec-note">{craftMode.specNote}</p>
          </div>

          <motion.div
            className="lustre-specimen-canvas"
            animate={{ backgroundColor: craftMode.bg }}
            transition={{ duration: 0.5, ease: LUX_EASE }}
            onPointerMove={handleSpecimenMove}
            style={{
              borderColor: craftMode.rim,
              '--sweep-deg': `${lightAngle}deg`,
              '--mx': `${specimenPos.x}%`,
              '--my': `${specimenPos.y}%`,
            }}
          >
            {/* Dynamic Grazing Light Sheen Controlled by Slider Angle */}
            <div
              className="atelier-light-sweep"
              style={{
                background: `linear-gradient(${lightAngle}deg, transparent 22%, rgba(255, 246, 210, 0.24) 48%, rgba(212, 175, 55, 0.12) 54%, transparent 74%)`,
              }}
              aria-hidden="true"
            />
            <JaliGlareOverlay />

            <div className="atelier-top-hud">
              <span>{craftMode.dish}</span>
              <span>Matte Ground · Foil Hardware Only</span>
            </div>

            <div className="atelier-centerpiece">
              <div className="atelier-emblem-frame">
                <div
                  className="mask-el m-lockup atelier-foil-emblem"
                  style={{
                    background: `linear-gradient(${lightAngle}deg, #8F681B 0%, #D4AF37 32%, #FFF6D2 50%, #D4AF37 68%, #6D5015 100%)`,
                  }}
                  role="img"
                  aria-label="Live metallic foil shimmer preview"
                />
              </div>
              <div className="atelier-foil-caption">
                <div>Char-roasted malai broccoli · Smoked ghee kulcha</div>
                <span>Warm White #ECE5D8 Type on {craftMode.label}</span>
              </div>
            </div>

            <div
              className="atelier-foil-border"
              style={{
                background: `linear-gradient(${lightAngle}deg, rgba(212,175,55,0.2), #FFF3C4, rgba(212,175,55,0.2))`,
              }}
              aria-hidden="true"
            />
          </motion.div>
        </Cue>
      </div>
    </section>
  )
}
