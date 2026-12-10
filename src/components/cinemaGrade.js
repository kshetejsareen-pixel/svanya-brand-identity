const ANCHOR_IDS = ['purpose', 'mark', 'positioning', 'close']
const FALLBACK_STOPS = [0.32, 0.48, 0.62, 0.88]

export function smoothstep(edge0, edge1, x) {
  const denom = edge1 - edge0
  if (Math.abs(denom) < 1e-6) return x >= edge1 ? 1 : 0
  const t = Math.max(0, Math.min(1, (x - edge0) / denom))
  return t * t * (3 - 2 * t)
}

export function measureGradeAnchors() {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return [...FALLBACK_STOPS]
  }
  const vh = window.innerHeight || 900
  const maxDoc = Math.max(1, document.documentElement.scrollHeight - vh)
  const stops = new Array(ANCHOR_IDS.length)

  for (let i = 0; i < ANCHOR_IDS.length; i++) {
    const el = document.getElementById(ANCHOR_IDS[i])
    const raw = el
      ? Math.max(0, Math.min(1, (el.offsetTop - vh * 0.42) / maxDoc))
      : FALLBACK_STOPS[i]
    stops[i] = i === 0 ? raw : Math.max(stops[i - 1] + 0.02, raw)
  }

  return stops
}

export function computeMoodWeights(progress, stops, out = [0, 0, 0, 0, 0]) {
  const bw = 0.045
  const t1 = smoothstep(stops[0] - bw, stops[0] + bw, progress)
  const t2 = smoothstep(stops[1] - bw, stops[1] + bw, progress)
  const t3 = smoothstep(stops[2] - bw, stops[2] + bw, progress)
  const t4 = smoothstep(stops[3] - bw, stops[3] + bw, progress)

  out[0] = Math.max(0, 1 - t1)
  out[1] = Math.max(0, t1 * (1 - t2))
  out[2] = Math.max(0, t2 * (1 - t3))
  out[3] = Math.max(0, t3 * (1 - t4))
  out[4] = Math.max(0, t4)

  const sum = out[0] + out[1] + out[2] + out[3] + out[4]
  if (sum > 0) {
    out[0] /= sum
    out[1] /= sum
    out[2] /= sum
    out[3] /= sum
    out[4] /= sum
  }

  return out
}
