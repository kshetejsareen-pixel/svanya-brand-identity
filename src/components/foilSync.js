import { useState } from 'react'

// Locks a foil surface to one shared clock (the page's time origin), so every copy of the
// mark shimmers in step. When the hero mark hands over to the travelling copy and back,
// the foil and sheen sit in exactly the same place: no jump.
// Pair with the .foil-sync class, which applies the delay to the element and its ::after sheen.
export function useFoilSync() {
  const [t] = useState(() => (typeof performance !== 'undefined' ? performance.now() : 0))
  return { '--foil-sync': `${-Math.round(t)}ms` }
}
