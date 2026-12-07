import { useReducedMotion } from 'framer-motion'
import { useFoilSync } from './foilSync.js'

// The open arc painted as one brush stroke — the same technique as Scene 01 on the
// design canvas: a single conic mask that sweeps counter-clockwise from the top-right
// tip on ONE easing curve, driven entirely by CSS (see .pa-paint in main.css).
// No brush-head sprite riding a perfect circle (the stroke isn't one, so it drifted
// off the paint and read as crooked), and no JavaScript redrawing the mask each frame.
export const STROKE_DURATION = 2.4

export default function PaintArc({ delay = 0.25, replayKey = 0, still = false, foilStatic = false }) {
  const reduced = useReducedMotion()
  const isStill = Boolean(still || reduced)
  const foilSync = useFoilSync()

  return (
    <div
      key={replayKey}
      className={`pa-layer pa-paint${isStill ? ' is-still' : ''}`}
      style={{ '--paint-delay': `${delay}s`, '--paint-duration': `${STROKE_DURATION}s` }}
    >
      <div
        className={`mask-el m-mark lus-surface ${foilStatic ? 'foil-static' : 'foil-sync'}`}
        style={foilStatic ? undefined : foilSync}
        role="img"
        aria-label="Svanya open arc mark"
      />
    </div>
  )
}
