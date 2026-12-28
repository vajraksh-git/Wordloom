import type { CheckEvent } from '../contracts'
import { curriculum } from './curriculum'

export type Attempt = Pick<CheckEvent,
  'id' | 'sessionId' | 'itemId' | 'itemVersion' | 'mode' | 'chosenOptionId' |
  'optionOrder' | 'promptSupport' | 'wordHelp' | 'audioUsed' | 'hintUsed' | 'answerRevealed' |
  'firstAttempt' | 'timestamp'>

export function isIndependent(event: CheckEvent): boolean {
  return event.mode === 'check' && event.firstAttempt && event.outcome !== 'skip'
    && event.chosenOptionId !== undefined && event.promptSupport === 3
    && !event.wordHelp && !event.audioUsed && !event.hintUsed && !event.answerRevealed
}

// An attempt ID is unique across sessions. A new ID cannot turn a retry into a first attempt.
export function recordAttempt(history: readonly CheckEvent[], attempt: Attempt): readonly CheckEvent[] {
  const item = curriculum.find(entry => entry.id === attempt.itemId && entry.version === attempt.itemVersion)
  if (!item || !attempt.id || !attempt.sessionId || history.some(event => event.id === attempt.id)) {
    return history
  }

  const { optionOrder, chosenOptionId } = attempt
  if ((optionOrder.length !== 2 && optionOrder.length !== 4)
    || new Set(optionOrder).size !== optionOrder.length
    || !optionOrder.every(id => item.options.some(option => option.id === id))
    || !optionOrder.includes(item.correctId)
    || (chosenOptionId !== undefined && !optionOrder.includes(chosenOptionId))) {
    return history
  }

  const firstAttempt = attempt.firstAttempt && !history.some(event =>
    event.sessionId === attempt.sessionId && event.itemId === attempt.itemId && event.mode === attempt.mode)
  const event: CheckEvent = {
    ...attempt,
    optionOrder: [...optionOrder],
    firstAttempt,
    choiceCount: optionOrder.length,
    targetWordIds: item.targetWordIds,
    skill: item.skill,
    contrast: item.contrast,
    outcome: chosenOptionId === undefined ? 'skip' : chosenOptionId === item.correctId ? 'correct' : 'incorrect',
  }
  return [...history, event]
}

export function readingAccuracy(events: readonly CheckEvent[], choiceCount: number): number | undefined {
  const eligible = events.filter(event => event.choiceCount === choiceCount && isIndependent(event))
  if (!eligible.length) return undefined
  return eligible.filter(event => event.outcome === 'correct').length / eligible.length
}
