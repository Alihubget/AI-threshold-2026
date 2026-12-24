let ok: boolean | null = null
/** WebGL can be missing or blocked. Every 3D scene has a flat fallback. */
export function hasWebGL() {
  if (ok !== null) return ok
  try { const c = document.createElement('canvas'); ok = !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { ok = false }
  return ok
}
