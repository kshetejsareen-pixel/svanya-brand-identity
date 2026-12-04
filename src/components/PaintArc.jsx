import { useEffect } from 'react'
import { motion, animate, useMotionValue, useTransform, useReducedMotion } from 'framer-motion'

// Claude-resolved stroke reveal matching "11. Motion Lab/src/components/PaintArc.jsx":
// starts smoothly at top-right tip (~46deg), accelerates across apex, holds briefly
// on the left shoulder, sweeps round bottom and lifts cleanly off the dry tail.
const TIP = 46
const F = 14
const SWEEP = [-F, 10, 124, 178, 298, 330, 360]
const TIMES = [0, 0.14, 0.4, 0.55, 0.84, 0.985, 1]
const PACE = [
  [0.5, 0, 0.8, 0.6],
  [0.2, 0.5, 0.6, 1],
  [0.45, 0.1, 0.6, 0.9],
  [0.4, 0.3, 0.7, 1],
  [0.2, 0.6, 0.4, 1],
  'linear',
]
export const STROKE_DURATION = 2.4

export default function PaintArc({ delay = 0.25, replayKey = 0 }) {
  const still = useReducedMotion()
  const a = useMotionValue(still ? 360 : -F)

  const paintMask = useTransform(
    a,
    (v) => `conic-gradient(from ${TIP}deg, transparent ${360 - v - F}deg, #000 ${360 - v}deg)`
  )
  const wetMask = useTransform(
    a,
    (v) =>
      `conic-gradient(from ${TIP}deg, transparent ${360 - v - F}deg, #000 ${360 - v}deg, transparent ${360 - v + 56}deg)`
  )
  const rotate = useTransform(a, (v) => Math.min(TIP - 4, TIP - v - F / 2))

  useEffect(() => {
    if (still) {
      a.set(360)
      return
    }
    a.set(-F)
    const controls = animate(a, SWEEP, {
      duration: STROKE_DURATION,
      delay,
      times: TIMES,
      ease: PACE,
    })
    return () => controls.stop()
  }, [a, still, delay, replayKey])

  return (
    <>
      <motion.div
        className="pa-layer"
        style={{ WebkitMaskImage: paintMask, maskImage: paintMask }}
      >
        <div className="mask-el m-mark lus-surface" role="img" aria-label="Svanya open arc mark" />
      </motion.div>

      {!still && (
        <>
          <motion.div
            className="pa-layer pa-wet"
            aria-hidden="true"
            style={{ WebkitMaskImage: wetMask, maskImage: wetMask }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.75, 0.6, 0] }}
            transition={{ duration: STROKE_DURATION + 0.6, delay, times: [0, 0.1, 0.8, 1], ease: 'easeOut' }}
          >
            <div className="mask-el m-mark pa-fresh" />
          </motion.div>

          <motion.div className="pa-tip" aria-hidden="true" style={{ rotate }}>
            <div className="pa-hd">
              <motion.div
                className="pa-head"
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{
                  opacity: [0, 1, 1, 0.95, 0.85, 0.25, 0],
                  scale: [0.4, 1.3, 0.95, 0.88, 0.62, 0.3, 0.2],
                  y: [0, 0, -4, 3, 0, -6, -10],
                }}
                transition={{
                  duration: STROKE_DURATION,
                  delay,
                  times: [0, 0.07, 0.3, 0.55, 0.82, 0.96, 1],
                  ease: 'linear',
                }}
              >
                <i className="pa-glow" />
                <i className="pa-core" />
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </>
  )
}
