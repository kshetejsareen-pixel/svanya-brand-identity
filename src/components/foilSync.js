import { useLayoutEffect, useState } from 'react'

// Locks a foil surface to one shared clock (the page's time origin), so every copy of the
// mark shimmers in step. When the hero mark hands over to the travelling copy and back,
// the foil and sheen sit in exactly the same place: no jump.
// Pair with the .foil-sync class, which applies the delay to the element and its ::after sheen.
export function useFoilSync() {
  const [t] = useState(() => (typeof performance !== 'undefined' ? performance.now() : 0))
  return { '--foil-sync': `${-Math.round(t)}ms` }
}

/**
 * Phase-locks every orbital ring (.docked-dial-cw / .docked-dial-ccw) inside `ref`
 * directly to document.timeline (startTime = 0) so rotating rings hand off seamlessly.
 */
export function useOrbitSync(ref, enabled = true, dep = 0) {
  useLayoutEffect(() => {
    if (!enabled || !ref?.current) return
    const root = ref.current
    const targets = []
    if (
      root.classList?.contains('docked-dial-cw') ||
      root.classList?.contains('docked-dial-ccw')
    ) {
      targets.push(root)
    }
    root.querySelectorAll?.('.docked-dial-cw, .docked-dial-ccw').forEach((el) => {
      targets.push(el)
    })
    if (!targets.length) return

    const now = typeof performance !== 'undefined' ? performance.now() : 0
    targets.forEach((el) => {
      el.style.animationDelay = '0ms'
      const anims = typeof el.getAnimations === 'function' ? el.getAnimations() : []
      if (anims.length > 0) {
        anims.forEach((a) => {
          try {
            a.startTime = 0
          } catch {
            el.style.animationDelay = `${-Math.round(now)}ms`
          }
        })
      } else {
        el.style.animationDelay = `${-Math.round(now)}ms`
      }
    })
  }, [ref, enabled, dep])
}
