/** Painted mode is the default; `?3d=1` restores the WebGL museum. Dev camera routes stay in 3D. */
export const painted = () => {
  if (typeof location === 'undefined') return true
  if (location.pathname.startsWith('/dev')) return false
  return !new URLSearchParams(location.search).has('3d')
}
