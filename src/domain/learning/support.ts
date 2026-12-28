import type { PicturePreferences, CheckEvent, Skill, SupportLevel, SupportState } from '../contracts'
import { isIndependent, recordAttempt, type Attempt } from './evidence'

export const pictureOpacity = [1, 0.55, 0.2, 0] as const
export const supportLabels = ['full picture', 'reduced picture', 'minimal picture', 'text practice'] as const

export function effectiveSupport(state: SupportState, showPicture: boolean, keepPictures: boolean): SupportLevel {
  if (showPicture || keepPictures) return 0
  return state.pinned ?? state.level
}

export function studyLevel(state: SupportState, word: string, preferences: PicturePreferences, show = false) {
  return cardLevel(state, show || preferences.showPictures || preferences.keepPictures.includes(word),
    preferences.practiceLevels[word])
}

export function cardLevel(state: SupportState, show: boolean, pinned: SupportLevel | undefined) {
  return effectiveSupport(pinned === undefined ? state : { ...state, pinned }, show, false)
}

export interface LearningState {
  readonly events: readonly CheckEvent[]
  readonly support: ReadonlyMap<string, SupportState>
}

export const initialLearning: LearningState = { events: [], support: new Map() }

function key(wordId: string, skill: Skill) {
  return skill + ':' + wordId
}

export function supportFor(state: LearningState, wordId: string, skill: Skill): SupportState {
  return state.support.get(key(wordId, skill)) ?? { level: 0, evidenceSinceChange: [] }
}

function transition(state: SupportState, event: CheckEvent, events: readonly CheckEvent[],
  adaptive: boolean): SupportState {
  const evidenceSinceChange = [...state.evidenceSinceChange, event.id]
  const recent = events.filter(entry => evidenceSinceChange.includes(entry.id))
  const correct = recent.filter(entry => entry.outcome === 'correct')
  const incorrect = recent.filter(entry => entry.outcome === 'incorrect')
  const distinct = (entries: CheckEvent[]) => new Set(entries.map(entry => entry.itemId)).size

  if (event.outcome === 'correct' && state.level < 3 && correct.length >= 3 && distinct(correct) >= 2) {
    return {
      ...state, level: (state.level + 1) as SupportLevel, evidenceSinceChange: [],
      explanation: correct.length + ' correct independent responses on ' + distinct(correct) + ' different activities.',
      offerMoreSupport: false,
    }
  }
  if (event.outcome === 'incorrect' && state.level > 0 && distinct(incorrect) >= 2) {
    if (!adaptive) return { ...state, evidenceSinceChange, offerMoreSupport: true }
    return {
      ...state, level: (state.level - 1) as SupportLevel, evidenceSinceChange: [],
      explanation: 'More picture support after two different activities with incorrect independent responses.',
      offerMoreSupport: false,
    }
  }
  return { ...state, evidenceSinceChange }
}

// Provisional demo heuristic. Only the newly accepted event can change a learning card.
export function reduceAttempt(state: LearningState, attempt: Attempt, adaptive = false): LearningState {
  const events = recordAttempt(state.events, attempt)
  const event = events.at(-1)
  if (events === state.events || !event) return state
  if (!isIndependent(event)) return { ...state, events }

  const support = new Map(state.support)
  for (const wordId of event.targetWordIds) {
    const previous = supportFor(state, wordId, event.skill)
    support.set(key(wordId, event.skill), transition(previous, event, events, adaptive))
  }
  return { events, support }
}
