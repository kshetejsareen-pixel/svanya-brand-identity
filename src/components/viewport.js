// Safari on iOS slides its address bar in and out while you scroll. Every slide changes
// window.innerHeight and fires 'resize', although nothing about the layout has changed.
// The page lays itself out in svh and lvh, which stay put while the bar moves, so the
// scripts read those instead and skip resizes that only moved the bar.
// On desktop svh, lvh and innerHeight are the same number, so nothing changes there.
let probes = null

const getProbes = () => {
  if (probes || typeof document === 'undefined' || !document.body) return probes
  const make = (unit) => {
    const el = document.createElement('div')
    el.setAttribute('aria-hidden', 'true')
    el.style.cssText = `position:fixed;left:0;top:0;width:0;height:100${unit};visibility:hidden;pointer-events:none`
    document.body.appendChild(el)
    return el
  }
  probes = { small: make('svh'), large: make('lvh') }
  return probes
}

/** Height of the smallest viewport (address bar showing). Stable while the bar moves. */
export const svhPx = () => getProbes()?.small.offsetHeight || window.innerHeight

/** Height of the largest viewport (address bar hidden). Stable while the bar moves. */
export const lvhPx = () => getProbes()?.large.offsetHeight || window.innerHeight

/** Like a resize listener, but ignores resizes that only moved the address bar. Returns a cleanup. */
export function onStableResize(fn) {
  const read = () => `${window.innerWidth}|${svhPx()}|${lvhPx()}`
  let key = read()
  const handler = () => {
    const next = read()
    if (next === key) return
    key = next
    fn()
  }
  window.addEventListener('resize', handler)
  return () => window.removeEventListener('resize', handler)
}
