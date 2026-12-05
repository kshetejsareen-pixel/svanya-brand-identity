import { motion, useReducedMotion } from 'framer-motion'
import { LUX_EASE } from './MotionPrimitives.jsx'

/**
 * Animated Svanya Crest placed at the threshold of each segment:
 * draws the open gold brushstroke arc cleanly around a minimalist emblem dot
 * without numbered chapter prefixes.
 */
export default function ChapterCrest({ label = '' }) {
  const reduce = useReducedMotion()
  const safeId = label.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'crest'

  return (
    <div className="chapter-crest">
      <div className="chapter-crest-ring">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <linearGradient id={`crest-grad-${safeId}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#9C6F1C" />
              <stop offset="45%" stopColor="#FFF3C4" />
              <stop offset="100%" stopColor="#D4AF37" />
            </linearGradient>
          </defs>
          {/* Faint outer guide ring */}
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="rgba(212, 175, 55, 0.16)"
            strokeWidth="0.8"
          />
          {/* Open brushstroke arc (gap at 2 o'clock, matching the brand mark) */}
          <motion.path
            d="M 78 24 A 38 38 0 1 0 85 62"
            fill="none"
            stroke={`url(#crest-grad-${safeId})`}
            strokeWidth="2.4"
            strokeLinecap="round"
            initial={reduce ? false : { pathLength: 0, opacity: 0.2 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 1.5, ease: LUX_EASE }}
          />
          {/* Orbiting spark dot */}
          {!reduce && (
            <motion.circle
              cx="78"
              cy="24"
              r="2.2"
              fill="#FFF3C4"
              animate={{ opacity: [0.35, 1, 0.35], scale: [0.85, 1.3, 0.85] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
        </svg>
        <span className="chapter-crest-diamond" aria-hidden="true" />
      </div>
      <div className="chapter-crest-label-wrap">
        <span className="eyebrow" style={{ marginLeft: 4 }}>{label}</span>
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
