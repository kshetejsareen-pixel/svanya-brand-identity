import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { LUX_EASE } from './MotionPrimitives.jsx'
import PaintArc from './PaintArc.jsx'

const VARIANTS = [
  { id: 'lockup', label: 'Primary Lockup' },
  { id: 'arc', label: 'Arc Mark' },
  { id: 'word', label: 'Wordmark' },
]

export default function Lustre2DStudy() {
  const reduce = useReducedMotion()
  const [variant, setVariant] = useState('lockup')
  const [light, setLight] = useState('candle')
  const [replayKey, setReplayKey] = useState(0)
  const [strokeArmed, setStrokeArmed] = useState(false)
  const [sheen, setSheen] = useState({ x: 52, y: 38 })

  useEffect(() => {
    setStrokeArmed(false)
  }, [variant])

  const handleMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = Math.round(((e.clientX - r.left) / Math.max(1, r.width)) * 100)
    const y = Math.round(((e.clientY - r.top) / Math.max(1, r.height)) * 100)
    setSheen({ x, y })
  }

  return (
    <div className="lustre-2d-shell" onPointerMove={handleMove} data-cursor="Sheen 2D">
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
              role="tab"
              aria-selected={variant === v.id}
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
            disabled={variant === 'word'}
            style={variant === 'word' ? { opacity: 0.42, cursor: 'not-allowed' } : undefined}
            onClick={() => {
              setStrokeArmed(true)
              setReplayKey((k) => k + 1)
            }}
          >
            Preview Stroke
          </button>
        </div>
      </div>

      {/* Pure 2D Centered Mark Artwork — Dock target for Scene 06 -> Scene 07 merge */}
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
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={variant}
                className="pa-layer"
                initial={reduce ? false : { opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, scale: 0.985 }}
                transition={{ duration: 0.34, ease: LUX_EASE }}
              >
                {variant === 'lockup' && (
                  <>
                    <PaintArc delay={0.1} replayKey={replayKey} still={!strokeArmed} foilStatic />
                    <div className="pa-inner-fit">
                      <div className="mask-el m-wname lus-surface foil-static" />
                    </div>
                    <div className="pa-inner-fit">
                      <div className="mask-el m-desc lus-surface foil-static" />
                    </div>
                  </>
                )}

                {variant === 'arc' && <PaintArc delay={0.1} replayKey={replayKey} still={!strokeArmed} foilStatic />}

                {variant === 'word' && (
                  <div className="pa-layer" style={{ display: 'grid', placeItems: 'center' }}>
                    <div className="mask-el m-word lus-surface foil-static" style={{ width: '92%', height: '92%' }} />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="lustre-2d-footer">
        <span>2D Foil &amp; Geometry Study</span>
        <span>Calm inspection · move cursor across plane to preview grazing light</span>
      </div>
    </div>
  )
}
