import { useId } from 'react'
import { useFoilSync } from './foilSync.js'

/**
 * Architectural In-Dock Svanya Mark:
 * Renders the gold leaf emblem directly inside its section's vitrine (full crest, wordmark-only,
 * or pure open brushstroke arc), phase-locked with the global foil & dial clocks for seamless handoff.
 */
export default function DockedMark({
  id,
  mode = 'full',
  caption = '',
  theme = 'dark',
  opacity = 0.94,
}) {
  const orbitId = useId()
  const foilSync = useFoilSync()
  const showWord = mode === 'word' || mode === 'full'
  const showDesc = mode === 'full'

  return (
    <div className="docked-mark-inner" aria-hidden="true">
      <div id={id} className="docked-mark-art-wrap" style={{ opacity, ...foilSync }}>
        <div className="travelling-aura" />

        <svg viewBox="0 0 240 240" className="travelling-dial docked-dial-cw">
          <defs>
            <path
              id={orbitId}
              d="M 120,120 m -105,0 a 105,105 0 1,1 210,0 a 105,105 0 1,1 -210,0"
            />
          </defs>
          <circle
            cx="120"
            cy="120"
            r="117"
            fill="none"
            stroke="rgba(227, 196, 106, 0.28)"
            strokeWidth="0.7"
            strokeDasharray="1.5 6"
          />
          <text fill="rgba(227, 196, 106, 0.56)" fontSize="7.4" letterSpacing="2.4">
            <textPath href={`#${orbitId}`}>
              SVANYA · MODERN INDIAN KITCHEN · THE KITCHEN KEEPS ITS PROMISE ·
            </textPath>
          </text>
          <circle cx="120" cy="3" r="2.5" fill="#E5C773" />
        </svg>

        <svg viewBox="0 0 200 200" className="travelling-dial-inner docked-dial-ccw">
          <path
            d="M 100 24 A 76 76 0 0 1 176 100"
            fill="none"
            stroke="rgba(201, 162, 39, 0.42)"
            strokeWidth="0.8"
          />
          <path
            d="M 100 176 A 76 76 0 0 1 24 100"
            fill="none"
            stroke="rgba(201, 162, 39, 0.24)"
            strokeWidth="0.8"
          />
        </svg>

        <div className="travelling-mark-art">
          <div className="pa-layer">
            <div className="mask-el m-mark lus-surface foil-sync" style={foilSync} />
          </div>
          {showWord && (
            <div className="pa-inner-fit">
              <div className="mask-el m-wname lus-surface foil-sync" style={foilSync} />
            </div>
          )}
          {showDesc && (
            <div className="pa-inner-fit">
              <div className="mask-el m-desc lus-surface foil-sync" style={foilSync} />
            </div>
          )}
        </div>
      </div>

      {caption && (
        <div
          id={id ? `${id}-caption` : undefined}
          className={`docked-mark-caption ${theme === 'light' ? 'on-light' : ''}`}
        >
          {caption}
        </div>
      )}
    </div>
  )
}
