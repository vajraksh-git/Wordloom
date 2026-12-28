import { examples, letters, stepById, wordPictures, type Step } from './lessons'
import { isIndependent } from './evidence'
import type { CheckEvent } from '../contracts'

export type Action =
  | { kind: 'visit' | 'hint' | 'picture' | 'narrate' | 'delivered' | 'unavailable' | 'skip' | 'wordHelp' }
  | { kind: 'explore', word: string }
  | { kind: 'response', choice: string }

export type LessonEvent = Action & {
  id: string
  sessionId: string
  itemId: string
  version: 1
  stage: Step['stage']
  skill: Step['skill']
  target: string
  options: readonly string[]
  choiceCount: number
  modality: 'educator sound' | 'print' | 'picture' | 'narrated'
  outcome: 'correct' | 'incorrect' | 'skip' | 'unscored'
  independent: boolean
  retry: boolean
  replay: boolean
  assistance: string[]
  novelty?: string
}

export function exposed(events: readonly LessonEvent[], word: string) {
  return events.some(event => event.kind === 'explore' && event.word === word
    || stepById(event.itemId)?.context === word
    || event.target === word && event.skill !== 'letterSound')
}

export function taught(events: readonly LessonEvent[], letter: string) {
  return events.some(event => event.kind === 'visit' && event.stage === 'model'
    && (event.skill === 'letterSound' && event.target === letter
      || event.skill === 'blending' && letters.some(value => value === letter)))
}

export function transferReason(events: readonly LessonEvent[], step: Step) {
  if (step.stage !== 'transfer') return
  if (step.skill === 'story') {
    if (events.some(event => event.itemId === step.id) || !step.prerequisites?.every(id =>
      events.some(event => event.itemId === id && event.kind === 'visit'))) return
    return 'First presentation of this sentence this session, after the three story scenes.'
  }
  const word = step.context ?? step.target
  if (exposed(events, word) || !step.prerequisites?.every(letter => taught(events, letter))) return
  return word + ' first presented here this session. Modelled letters: ' + [...new Set(step.prerequisites)].join(', ') + '.'
}

function validChoice(step: Step, choice: string) {
  return step.skill === 'spelling'
    ? choice.length === step.target.length && [...choice].every(letter => step.options.includes(letter))
    : step.options.includes(choice)
}

// Reconstruct eligibility from ordered actions, including supports used before a reload.
export function recordLesson(events: readonly LessonEvent[], sessionId: string, itemId: string,
  action: Action, id = sessionId + ':lesson:' + events.length): readonly LessonEvent[] {
  const step = stepById(itemId)
  if (!step || !id || events.some(event => event.id === id || event.sessionId !== sessionId)) return events
  const history = events.filter(event => event.itemId === itemId)
  const visit = history.filter(event => event.kind === 'visit').at(-1)
  const current = visit ? history.slice(history.lastIndexOf(visit)) : []
  const sound = step.skill === 'letterSound'
  const response = action.kind === 'response'
  if (action.kind !== 'visit' && !visit) return events
  if (action.kind === 'explore' && !Object.hasOwn(wordPictures, action.word)) return events
  if ((action.kind === 'delivered' || action.kind === 'unavailable') && !sound) return events
  if (response && !validChoice(step, action.choice)) return events
  if (response && current.some(event => event.kind === 'response' || event.kind === 'skip')) return events
  const retry = history.some(event => event.kind === 'response' || event.kind === 'skip')
  const delivered = current.filter(event => event.kind === 'delivered')
  const replay = action.kind === 'delivered' && delivered.length > 0
  const missingSound = sound && current.filter(event =>
    event.kind === 'delivered' || event.kind === 'unavailable').at(-1)?.kind !== 'delivered'
  const supports = step.skill === 'story' && step.stage !== 'transfer'
    ? events.filter(event => step.prerequisites?.includes(event.itemId)).concat(history) : history
  const assistance = [...new Set(supports.filter(event =>
    ['picture', 'hint', 'narrate', 'wordHelp'].includes(event.kind)).map(event => event.kind))]
  const novelty = action.kind === 'visit' ? transferReason(events, step) : visit?.novelty
  const independent = response && !missingSound && !retry && !assistance.length
    && (step.skill !== 'story' || !!step.prerequisites?.every(id => events.some(event => event.itemId === id)))
    && (step.stage === 'check' || step.stage === 'transfer' && !!novelty)
  const outcome = action.kind === 'skip' ? 'skip'
    : !response || missingSound ? 'unscored' : action.choice === step.target ? 'correct' : 'incorrect'
  const modality = sound ? 'educator sound' : assistance.includes('narrate') ? 'narrated'
    : step.skill === 'spelling' ? 'picture' : 'print'
  return [...events, {
    ...action, id, sessionId, itemId, version: 1, skill: step.skill, stage: step.stage,
    target: step.target, options: step.options, choiceCount: step.options.length,
    modality, outcome, independent, retry, replay, assistance,
    ...(novelty && { novelty }),
  }]
}

export function readLessons(raw: unknown, sessionId: string) {
  if (!Array.isArray(raw)) return
  let events: readonly LessonEvent[] = []
  for (const entry of raw) {
    if (!entry || entry.version !== 1 || entry.sessionId !== sessionId || typeof entry.itemId !== 'string'
      || entry.id !== sessionId + ':lesson:' + events.length) return
    const { kind, word, choice } = entry
    let action: Action
    switch (kind) {
      case 'explore':
        if (typeof word !== 'string') return
        action = { kind, word }
        break
      case 'response':
        if (typeof choice !== 'string') return
        action = { kind, choice }
        break
      case 'visit': case 'hint': case 'picture': case 'delivered': case 'unavailable': case 'skip': case 'narrate': case 'wordHelp':
        action = { kind }
        break
      default: return
    }
    const next = recordLesson(events, sessionId, entry.itemId, action)
    if (events === next) return
    events = next
  }
  return events
}

export function recommend(events: readonly LessonEvent[], reading: readonly CheckEvent[] = []) {
  const checks = events.filter(event => event.independent && event.stage === 'check')
  const spatial = reading.filter(event => isIndependent(event) && event.skill === 'spatialRelation'
    && event.outcome === 'incorrect')
  if (spatial.length >= 2) return {
    to: '/learn/study?word=under', label: 'Explore positions',
    why: spatial.length + ' independent position choices differed from the text. Try moving a ball around a table.',
  }
  const missed = checks.filter(event => event.skill === 'letterSound' && event.outcome === 'incorrect')
  if (missed.length >= 2) return {
    to: '/learn/letters', label: 'Explore letters',
    why: missed.length + ' different sounds were missed independently. Try modelling ' + missed.map(event => event.target).join(' and ') + '.',
  }
  const matched = checks.filter(event => event.skill === 'letterSound' && event.outcome === 'correct')
  const words = checks.filter(event => event.skill === 'wordRecognition')
  const difficult = words.filter(event => event.outcome === 'incorrect' &&
    [...event.target].every(letter => matched.some(sound => sound.target === letter)))
  if (difficult.length >= 2) return {
    to: '/learn/words', label: 'Practise blending',
    why: difficult.length + ' word matches were missed despite matching their individual sounds. Try joining the sounds from left to right.',
  }
  const correct = words.filter(event => event.outcome === 'correct')
  if (correct.length >= 2) {
    const transfer = stepById('read-tap')!
    return transferReason(events, transfer) ? {
      to: '/learn/words?step=transfer', label: 'Try a new word',
      why: correct.length + ' different words matched independently. A fresh word is available in Word Builder.',
    } : {
      to: '/learn/story/animals', label: 'Read a story',
      why: correct.length + ' different words matched independently. Try reading a short story or review a word.',
    }
  }
  if (words.length >= 2) return {
    to: '/learn/words', label: 'Review words',
    why: correct.length + ' of ' + words.length + ' independent word matches. Try swapping a letter and comparing the pictures.',
  }
  if (matched.length >= 2) return {
    to: '/learn/words', label: 'Build words',
    why: matched.length + ' different sounds matched independently. Try joining the sounds in a word.',
  }
  return { to: '/learn/letters', label: 'Explore letters', why: 'Start with a sound model or choose any activity.' }
}

export function oneLetterChanges(word: string) {
  return examples.filter(example => example.length === word.length &&
    [...example].filter((letter, index) => letter !== word[index]).length === 1)
}

export function buildWord(word: string, letter: string, position: number) {
  if (!letters.some(value => value === letter) || position < 0 || position > word.length || position >= 3) return word
  return word.slice(0, position) + letter + word.slice(position + 1)
}
