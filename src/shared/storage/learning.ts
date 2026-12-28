import { curriculum } from '@/domain/learning/curriculum'
import { vocabulary } from '@/domain/vocabulary'
import { orderedOptions, type Assistance } from '@/domain/learning/activity'
import { initialLearning, reduceAttempt, type LearningState } from '@/domain/learning/support'
import { readLessons, type LessonEvent } from '@/domain/learning/instruction'

const key = 'wordloom.learning'
const version = 1

export interface LearningSession {
  sessionId: string
  learning: LearningState
  assistance: Record<string, Assistance>
  explored: readonly string[]
  instruction: readonly LessonEvent[]
}

export function newSession(): LearningSession {
  return {
    sessionId: crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join('-'),
    learning: initialLearning,
    assistance: {},
    explored: [],
    instruction: [],
  }
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readAid(value: unknown): Assistance | undefined {
  if (!record(value)) return
  const { audioUsed, hintUsed, answerRevealed } = value
  if (typeof audioUsed === 'boolean' && typeof hintUsed === 'boolean' && typeof answerRevealed === 'boolean') {
    if (value.wordHelp !== undefined && typeof value.wordHelp !== 'boolean') return
    return { audioUsed, hintUsed, answerRevealed, ...(value.wordHelp && { wordHelp: true }) }
  }
}

// Regrade from the curriculum. Never trust saved scores, support levels or derived fields.
export function readSession(raw: unknown): LearningSession | undefined {
  if (!record(raw) || raw.version !== version || typeof raw.sessionId !== 'string'
    || !raw.sessionId || !Array.isArray(raw.events) || !record(raw.assistance)) return
  const { sessionId } = raw
  let learning = initialLearning
  for (const saved of raw.events) {
    if (!record(saved)) return
    const { id, itemId, itemVersion, mode, chosenOptionId, firstAttempt, timestamp, promptSupport, optionOrder: order } = saved
    const item = curriculum.find(entry => entry.id === itemId && entry.version === itemVersion)
    const aid = readAid(saved)
    if (!item || !aid || saved.sessionId !== sessionId || typeof id !== 'string'
      || (mode !== 'check' && mode !== 'practice') || typeof firstAttempt !== 'boolean'
      || typeof timestamp !== 'number' || !Number.isSafeInteger(timestamp) || timestamp < 0
      || (chosenOptionId !== undefined && typeof chosenOptionId !== 'string')
      || (promptSupport !== 0 && promptSupport !== 1 && promptSupport !== 2 && promptSupport !== 3)) return
    const optionOrder = orderedOptions(item, sessionId).map(option => option.id)
    if (!Array.isArray(order) || order.length !== optionOrder.length
      || !optionOrder.every((option, index) => option === order[index])) return
    const next = reduceAttempt(learning, {
      id, sessionId, itemId: item.id, itemVersion: item.version, mode, firstAttempt, timestamp,
      promptSupport, optionOrder, ...aid, ...(chosenOptionId === undefined ? {} : { chosenOptionId }),
    })
    if (next === learning) return
    learning = next
  }
  const assistance: LearningSession['assistance'] = {}
  for (const [itemId, value] of Object.entries(raw.assistance)) {
    const aid = readAid(value)
    if (!aid || !curriculum.some(item => item.id === itemId)) return
    assistance[itemId] = aid
  }
  // Earlier version 1 sessions recorded attempts only.
  const explored = raw.explored === undefined ? [] : raw.explored
  if (!Array.isArray(explored) || !explored.every(id => vocabulary.some(word => word.id === id))) return
  const instruction = raw.instruction === undefined ? [] : readLessons(raw.instruction, sessionId)
  if (!instruction) return
  return { sessionId, learning, assistance, instruction, explored: [...new Set<string>(explored)] }
}

export function loadSession() {
  try {
    const raw = sessionStorage.getItem(key)
    if (raw) return readSession(JSON.parse(raw)) ?? newSession()
  } catch {
    // Storage can be unavailable in private browsing.
  }
  return newSession()
}

export function saveSession({ sessionId, learning, assistance, explored, instruction }: LearningSession) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ version, sessionId, events: learning.events, assistance, explored, instruction }))
  } catch {
    // The live session continues in memory.
  }
}
