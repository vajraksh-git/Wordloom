import { vocabulary } from '@/domain/vocabulary'
import type { Preferences } from '@/domain/contracts'

export const schemaVersion = 1

export const defaultPreferences: Preferences = {
  showPictures: false,
  keepPictures: [],
  practiceLevels: {},
  speed: 'Normal',
  guided: false,
  highContrast: false,
  reducedMotion: false,
  largeText: false,
}

export function readPreferences(snapshot: unknown): Preferences {
  if (!snapshot || typeof snapshot !== 'object' || !('schemaVersion' in snapshot)
    || snapshot.schemaVersion !== schemaVersion || !('preferences' in snapshot)) {
    return defaultPreferences
  }

  const prefs = snapshot.preferences
  if (!prefs || typeof prefs !== 'object'
    || !('highContrast' in prefs) || typeof prefs.highContrast !== 'boolean'
    || !('reducedMotion' in prefs) || typeof prefs.reducedMotion !== 'boolean'
    || !('largeText' in prefs) || typeof prefs.largeText !== 'boolean') {
    return defaultPreferences
  }
  const practiceLevels: Preferences['practiceLevels'] = {}
  const keepPictures: string[] = []
  for (const { id } of vocabulary) {
    if ('keepPictures' in prefs && Array.isArray(prefs.keepPictures) && prefs.keepPictures.includes(id)) {
      keepPictures.push(id)
    }
    if ('practiceLevels' in prefs && prefs.practiceLevels && typeof prefs.practiceLevels === 'object') {
      const level = (prefs.practiceLevels as Record<string, unknown>)[id]
      if (level === 0 || level === 1 || level === 2 || level === 3) practiceLevels[id] = level
    }
  }
  return {
    showPictures: 'showPictures' in prefs && prefs.showPictures === true,
    keepPictures, practiceLevels,
    speed: 'speed' in prefs && (prefs.speed === 'Slow' || prefs.speed === 'Direct') ? prefs.speed : 'Normal',
    guided: 'guided' in prefs && prefs.guided === true,
    highContrast: prefs.highContrast, reducedMotion: prefs.reducedMotion, largeText: prefs.largeText,
  }
}
