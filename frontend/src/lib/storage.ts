/** Namespaced, crash-safe localStorage helpers. All persistence in the app
 *  goes through here so keys stay consistent and JSON errors never bubble up. */

const NS = 'flowtist'

export const KEYS = {
  auth: `${NS}:auth`,
  users: `${NS}:users`,
  canvases: `${NS}:canvases`,
  settings: `${NS}:settings`,
  theme: `${NS}:theme`,
  lastCanvas: `${NS}:lastCanvas`,
  recent: `${NS}:recent`,
  notifications: `${NS}:notifications`,
} as const

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (raw == null) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full / disabled — degrade gracefully */
  }
}

export function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeRaw(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* ignore */
  }
}

export function remove(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    /* ignore */
  }
}
