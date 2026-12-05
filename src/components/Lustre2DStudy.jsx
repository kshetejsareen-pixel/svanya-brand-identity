import { useState } from 'react'
import { motion } from 'framer-motion'
import PaintArc from './PaintArc.jsx'

const VARIANTS = [
  { id: 'lockup', label: 'Primary Lockup' },
  { id: 'arc', label: 'Arc Mark' },
  { id: 'word', label: 'Wordmark' },
]

export default function Lustre2DStudy() {
  const [variant, setVariant] = useState('lockup')
  const [light, setLight] = useState('candle')
  const [replayKey, setReplayKey] = useState(0)
  const [sheen, setSheen] = useState({ x: 52, y: 38 })

  const handleMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = Math.round(((e.clientX - r.left) / Math.max(1, r.width)) * 100)
    const y = Math.round(((e.clientY - r.top) / Math.max(1, r.height)) * 100)
    setSheen({ x, y })
  }

  return (
    <div className="lustre-2d-shell" onPointerMove={handleMove} data-cursor="SHEEN 2D">
      {/* Flat 2D specularity sheen layer following cursor */}
      <div
        className="lustre-2d-raking-light"
        style={{
          background:
            light === 'candle'
              ? `radial-gradient(circle at ${sheen.x}% ${sheen.y}%, rgba(255,243,196,0.22), rgba(212, 175, 55,0.06) 36%, transparent 66%)`
              : `radial-gradient(circle at ${sheen.x}% ${sheen.y}%, rgba(236,229,216,0.16), rgba(227,196,106,0.05) 38%, transparent 64%)`,
        }}
        aria-hidden="true"
      />

      {/* Top HUD */}
      <div className="lustre-2d-hud">
        <div className="chip-tabs" role="tablist" aria-label="2D mark variant">
          {VARIANTS.map((v) => (
            <button
              key={v.id}
              type="button"
              className={`chip-tab ${variant === v.id ? 'on' : ''}`}
              onClick={() => setVariant(v.id)}
            >
              {variant === v.id && <motion.span layoutId="l2d-var-pill" className="chip-tab-bg" />}
              {v.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="pill-btn"
            onClick={() => setLight((m) => (m === 'candle' ? 'day' : 'candle'))}
          >
            {light === 'candle' ? '3000K Warm' : 'Natural Foil'}
          </button>
          <button
            type="button"
            className="pill-btn"
            onClick={() => setReplayKey((k) => k + 1)}
          >
            Replay Stroke
          </button>
        </div>
      </div>

      {/* Pure 2D Centered Mark Artwork — Dock target for Scene 05 -> Scene 06 merge */}
      <div className="lustre-2d-canvas">
        <div
          id="mark-stage-dock"
          className="lustre-2d-artwork"
          style={{
            filter:
              light === 'candle'
                ? 'drop-shadow(0 0 26px rgba(212, 175, 55, 0.2))'
                : 'brightness(1.06) contrast(1.04)',
          }}
        >
          <div id="mark-docked-mark" className="pa-layer" style={{ transition: 'opacity 0.2s ease' }}>
            {variant === 'lockup' && (
              <>
                <PaintArc delay={0.1} replayKey={replayKey} />
                <div className="pa-inner-fit">
                  <div className="mask-el m-wname lus-surface" />
                </div>
                <div className="pa-inner-fit">
                  <div className="mask-el m-desc lus-surface" />
                </div>
              </>
            )}

            {variant === 'arc' && <PaintArc delay={0.1} replayKey={replayKey} />}

            {variant === 'word' && (
              <div className="pa-layer" style={{ display: 'grid', placeItems: 'center' }}>
                <div className="mask-el m-word lus-surface" style={{ width: '92%', height: '92%' }} />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="lustre-2d-footer">
        <span>2D Foil &amp; Brushstroke Study</span>
        <span>Move cursor across plane to preview grazing light</span>
      </div>
    </div>
  )
}
