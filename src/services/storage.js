/**
 * Thin, safe wrapper around localStorage. Every call is guarded because storage can be
 * unavailable (private mode, blocked cookies) or full (large profile photos).
 * Returns booleans / fallbacks instead of throwing.
 */
const NAMESPACE = 'kahani:v1:'

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = window.localStorage.getItem(NAMESPACE + key)
      return raw == null ? fallback : JSON.parse(raw)
    } catch {
      return fallback
    }
  },
  /** @returns {boolean} whether the value was persisted */
  set(key, value) {
    try {
      window.localStorage.setItem(NAMESPACE + key, JSON.stringify(value))
      return true
    } catch {
      return false
    }
  },
  remove(key) {
    try {
      window.localStorage.removeItem(NAMESPACE + key)
    } catch {
      /* ignore */
    }
  },
  keyFor: (key) => NAMESPACE + key,
}
