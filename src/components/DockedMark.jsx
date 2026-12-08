import { useId, useRef } from 'react'
import { useFoilSync, useOrbitSync } from './foilSync.js'
import { useMarkPresence } from './markPresence.js'

/**
 * Architectural In-Dock Svanya Mark:
 * Renders the gold leaf emblem directly inside its section's vitrine (full crest, wordmark-only,
 * or pure open brushstroke arc), phase-locked with the global foil & dial clocks.
 *
 * Each time its dock has room on screen the brush paints the mark afresh; as the dock leaves, the mark
 * lifts off and fades. `handoff` is for The Name, where the mark arrives by flight already painted.
 */
export default function DockedMark({
  id,
  mode = 'full',
  caption = '',
  handoff = false,
}) {
  const orbitId = useId()
  const wrapRef = useRef(null)
  const rootRef = useRef(null)
  const foilSync = useFoilSync()
  useOrbitSync(wrapRef)
  useMarkPresence(rootRef, { ripple: !handoff })
  const showWord = mode === 'word' || mode === 'full'
  const showDesc = mode === 'full'

  return (
    <div ref={rootRef} className={`docked-mark-inner ${handoff ? 'is-handoff' : ''}`} aria-hidden="true">
      <div ref={wrapRef} id={id} className="docked-mark-art-wrap" style={foilSync}>
        <div className="travelling-aura" />

        <div className="dm-dials">
        <svg viewBox="0 0 240 240" className="travelling-dial docked-dial-cw">
          <defs>
            <path
              id={orbitId}
              d="M 224.42 109.02 A 105 105 0 1 1 181.72 35.05"
            />
          </defs>
          <path
            d="M 236.36 107.77 A 117 117 0 1 1 188.77 25.35"
            fill="none"
            stroke="rgba(227, 196, 106, 0.28)"
            strokeWidth="0.7"
            strokeDasharray="1.5 6"
            strokeLinecap="round"
          />
          <text fill="rgba(227, 196, 106, 0.56)" fontSize="8.6" letterSpacing="2.4">
            <textPath href={`#${orbitId}`} startOffset="50%" textAnchor="middle">
              Svanya · Modern Indian Kitchen · The Kitchen Keeps Its Promise · Est. 2026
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
        </div>

        <div className="travelling-mark-art">
          <div className="pa-layer dm-stroke">
            <div className="mask-el m-mark lus-surface foil-sync" style={foilSync} />
          </div>
          {showWord && (
            <div className="pa-inner-fit dm-word">
              <div className="mask-el m-wname lus-surface foil-sync" style={foilSync} />
            </div>
          )}
          {showDesc && (
            <div className="pa-inner-fit dm-word">
              <div className="mask-el m-desc lus-surface foil-sync" style={foilSync} />
            </div>
          )}
        </div>
      </div>

      {caption && (
        <div id={id ? `${id}-caption` : undefined} className="docked-mark-caption">
          {caption}
        </div>
      )}
    </div>
  )
}
