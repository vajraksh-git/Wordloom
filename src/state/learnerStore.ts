import { create } from 'zustand'
import type { CheckEvent, Preferences, SupportLevel } from '@/domain/contracts'
import { orderedOptions, unaided, type Assistance } from '@/domain/learning/activity'
import type { Item } from '@/domain/learning/curriculum'
import { reduceAttempt } from '@/domain/learning/support'
import { loadSession, newSession, saveSession, type LearningSession } from '@/shared/storage/learning'
import type { Form } from '@/domain/learning/morphology'
import { appendWord, removeWord, replaceForm } from '@/domain/message'
import { loadPreferences, savePreferences } from '@/shared/storage/persist'
import { recordLesson, type Action } from '@/domain/learning/instruction'

interface LearnerStore extends LearningSession {
  instruct: (itemId: string, action: Action) => void
  explore: (word: string) => void
  resetProgress: () => void
  pinSupport: (word: string, level: SupportLevel | undefined) => void
  keepPicture: (word: string, keep: boolean) => void
  assist: (item: Item, flag: keyof Assistance) => void
  answer: (item: Item, mode: CheckEvent['mode'], support: SupportLevel, aid: Assistance,
    choice?: string) => CheckEvent | undefined
  draft: string
  history: readonly string[]
  setDraft: (draft: string) => void
  addWord: (word: string) => void
  changeForm: (start: number, root: string, form: Form) => void
  deleteWord: (start: number) => void
  undo: () => void
  preferences: Preferences
  setPreference: <K extends keyof Preferences>(key: K, enabled: Preferences[K]) => void
}

function edit(state: LearnerStore, draft: string) {
  if (draft === state.draft) return state
  return { draft, history: [...state.history.slice(-49), state.draft] }
}

export const useLearnerStore = create<LearnerStore>()((set, get) => ({
  ...loadSession(),
  instruct: (itemId, action) => set(({ instruction, sessionId }) => ({
    instruction: recordLesson(instruction, sessionId, itemId, action),
  })),
  explore: word => set(state => state.explored.includes(word) ? state : { explored: [...state.explored, word] }),
  resetProgress: () => set(newSession()),
  pinSupport: (word, level) => set(({ preferences }) => ({
    preferences: { ...preferences, practiceLevels: { ...preferences.practiceLevels, [word]: level } },
  })),
  keepPicture: (word, keep) => set(({ preferences }) => ({
    preferences: { ...preferences, keepPictures: keep
      ? [...new Set([...preferences.keepPictures, word])]
      : preferences.keepPictures.filter(id => id !== word) },
  })),
  assist: (item, flag) => set(({ assistance }) => ({
    assistance: {
      ...assistance,
      [item.id]: { ...unaided, ...assistance[item.id], [flag]: true },
    },
  })),
  answer: (item, mode, promptSupport, aid, choice) => {
    const { sessionId, learning, assistance } = get()
    const next = reduceAttempt(learning, {
      id: sessionId + ':' + learning.events.length,
      sessionId, itemId: item.id, itemVersion: item.version, mode, promptSupport,
      ...aid, ...(mode === 'check' && assistance[item.id]),
      firstAttempt: true, timestamp: Date.now(),
      optionOrder: orderedOptions(item, sessionId).map(option => option.id),
      ...(choice === undefined ? {} : { chosenOptionId: choice }),
    })
    if (next === learning) return
    set({ learning: next })
    return next.events.at(-1)
  },
  draft: '',
  history: [],
  setDraft: draft => set(state => edit(state, draft)),
  addWord: word => set(state => edit(state, appendWord(state.draft, word))),
  changeForm: (start, root, form) => set(state => edit(state, replaceForm(state.draft, start, root, form))),
  deleteWord: start => set(state => edit(state, removeWord(state.draft, start))),
  undo: () => set(state => {
    const previous = state.history.at(-1)
    return previous === undefined ? state : { draft: previous, history: state.history.slice(0, -1) }
  }),
  preferences: loadPreferences(),
  setPreference: (key, enabled) => set(({ preferences }) => ({
    preferences: { ...preferences, [key]: enabled },
  })),
}))

useLearnerStore.subscribe((state, previous) => {
  if (state.preferences !== previous.preferences) savePreferences(state.preferences)
  if (state.learning !== previous.learning || state.assistance !== previous.assistance
    || state.explored !== previous.explored || state.instruction !== previous.instruction) saveSession(state)
})
