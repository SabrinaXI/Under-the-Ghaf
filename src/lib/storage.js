/**
 * Small localStorage wrapper. Every call is wrapped in try/catch because
 * storage can be disabled, full, or blocked (private mode, some in-app
 * browsers). The app must keep working without it.
 */

const PREFIX = 'underTheGhaf:'

export function loadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function saveJson(key, value) {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
