/**
 * A quiet, CSS-only living layer for the pinned scenes whose own backdrops hide the site's diamond field.
 * Three voices, one per scene character:
 *   dust     warm gold motes rising slowly           (Ideology)
 *   scan     soft bands of light crossing the room   (Design Thinking)
 *   twinkle  small sparks that kindle and fade       (The Mark)
 * Only transform and opacity move. Motion pauses with the scene when it is off screen.
 */
const rnd = (i, n) => {
  const v = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453
  return v - Math.floor(v)
}

const COUNTS = { dust: 16, twinkle: 22, scan: 3 }

export default function SceneAmbient({ variant = 'dust' }) {
  const n = COUNTS[variant] ?? 12
  return (
    <div className={`scene-ambient is-${variant}`} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const style = {
          '--x': `${Math.round(rnd(i, 1) * 100)}%`,
          '--y': `${Math.round(8 + rnd(i, 2) * 84)}%`,
          '--s': `${(1.6 + rnd(i, 3) * 2.4).toFixed(1)}px`,
          '--d': `${(variant === 'twinkle' ? 3.2 + rnd(i, 4) * 4.6 : 18 + rnd(i, 4) * 20).toFixed(1)}s`,
          '--dl': `${(-rnd(i, 5) * 24).toFixed(1)}s`,
          '--dx': `${Math.round((rnd(i, 6) - 0.5) * 90)}px`,
          '--g': (0.35 + rnd(i, 7) * 0.5).toFixed(2),
        }
        return <i key={i} className="sa-el" style={style} />
      })}
    </div>
  )
}
