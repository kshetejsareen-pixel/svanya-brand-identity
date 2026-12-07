import { motion, useReducedMotion } from 'framer-motion'
import { LUX_EASE } from './MotionPrimitives.jsx'

/**
 * Minimal flush-left section label + animated gold hairline underline
 * placed at the threshold of each segment.
 */
export default function ChapterCrest({ label = '' }) {
  const reduce = useReducedMotion()

  return (
    <div className="chapter-crest">
      <div className="chapter-crest-label-wrap">
        <span className="eyebrow">{label}</span>
        <motion.span
          className="chapter-crest-underline"
          initial={reduce ? false : { scaleX: 0, opacity: 0.25 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.9, delay: 0.16, ease: LUX_EASE }}
          aria-hidden="true"
        />
      </div>
    </div>
  )
}
