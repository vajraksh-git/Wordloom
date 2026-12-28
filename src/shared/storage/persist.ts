import type { Preferences } from '@/domain/contracts'
import { defaultPreferences, readPreferences, schemaVersion } from './schema'

const key = 'wordloom'

export function loadPreferences(): Preferences {
  try {
    const raw = localStorage.getItem(key)
    return raw ? readPreferences(JSON.parse(raw)) : defaultPreferences
  } catch {
    return defaultPreferences
  }
}

export function savePreferences(preferences: Preferences) {
  try {
    localStorage.setItem(key, JSON.stringify({ schemaVersion, preferences }))
  } catch {
    // Storage may be disabled. Session preferences still work in memory.
  }
}
