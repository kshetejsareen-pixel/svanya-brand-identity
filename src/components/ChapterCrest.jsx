import { useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { LUX_EASE, REVEAL_VIEWPORT } from './MotionPrimitives.jsx'
import { useKeptInView } from './sceneMemory.js'

/**
 * Minimal flush-left section label + animated gold hairline underline
 * placed at the threshold of each segment.
 */
export default function ChapterCrest({ label = '' }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const inView = useKeptInView(ref, REVEAL_VIEWPORT)
  const shown = reduce || inView

  return (
    <div ref={ref} className="chapter-crest">
      <div className="chapter-crest-label-wrap">
        <span className="eyebrow">{label}</span>
        <motion.span
          className="chapter-crest-underline"
          initial={false}
          animate={
            reduce
              ? undefined
              : {
                  scaleX: shown ? 1 : 0,
                  opacity: shown ? 1 : 0.25,
                }
          }
          transition={
            reduce
              ? undefined
              : {
                  duration: shown ? 0.9 : 0.16,
                  delay: shown ? 0.16 : 0,
                  ease: shown ? LUX_EASE : 'linear',
                }
          }
          aria-hidden="true"
        />
      </div>
    </div>
  )
}
