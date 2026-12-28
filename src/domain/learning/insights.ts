import type { CheckEvent, Skill, PicturePreferences } from '../contracts'
import { describeScene } from './activity'
import { curriculum } from './curriculum'
import { isIndependent } from './evidence'
import { studyLevel, supportFor, supportLabels, type LearningState } from './support'
import { recommend, type LessonEvent } from './instruction'
import { stepById, type Skill as LessonSkill } from './lessons'

export const skillNames: Record<Skill, string> = {
  wordRecognition: 'Vocabulary',
  spatialRelation: 'Spatial relationships',
  grammar: 'Grammar',
  agentOrder: 'Sentence comprehension',
}

export const skills = Object.keys(skillNames) as Skill[]
export const minimumResponses = 3

export const lessonNames: Record<LessonSkill, string> = {
  letterSound: 'Letter-sound matching', spelling: 'Letter construction', blending: 'Blending practice',
  wordRecognition: 'Written word recognition', story: 'Story comprehension',
}

function lessonEvidence(events: readonly LessonEvent[]) {
  const responses = events.filter(event => event.kind === 'response' || event.kind === 'skip')
  const groups = new Map<string, {
    skill: LessonSkill, format: string, stage: string, total: number, correct: number
  }>()
  const entries = responses.map(event => {
    const step = stepById(event.itemId)!
    const format = event.skill === 'spelling'
      ? 'Picture to spelling · ' + event.choiceCount + ' letter tiles'
      : event.modality + ' · ' + event.choiceCount + ' choices'
    const stage = event.stage === 'transfer' ? 'Transfer' : 'Check'
    if (event.independent) {
      const key = [event.skill, stage, format].join('/')
      const group = groups.get(key) ?? { skill: event.skill, stage, format, total: 0, correct: 0 }
      group.total++
      if (event.outcome === 'correct') group.correct++
      groups.set(key, group)
    }
    return {
      item: event.itemId, version: event.version, target: step.context ?? event.target,
      skill: event.skill, stage: event.stage, format, modality: event.modality,
      response: event.kind === 'response' ? event.choice : null, outcome: event.outcome,
      assistance: event.assistance, retry: event.retry, independent: event.independent,
      novelty: event.novelty ?? null,
    }
  })
  const visits = events.filter(event => event.kind === 'visit')
  return {
    explored: [...new Set(visits.map(event => event.itemId))],
    words: [...new Set(events.flatMap(event => event.kind === 'explore' ? [event.word]
      : event.kind === 'visit' && event.skill !== 'letterSound' && event.stage === 'model' ? [event.target] : []))],
    supported: responses.filter(event => event.kind === 'response' && !event.independent && !event.retry).length,
    skipped: responses.filter(event => event.kind === 'skip').length,
    retries: responses.filter(event => event.retry && event.kind === 'response').length,
    replays: events.filter(event => event.replay).length,
    groups: [...groups.values()], entries,
  }
}

function accuracy(events: readonly CheckEvent[]) {
  return [4, 2].map(choices => {
    const group = events.filter(event => event.choiceCount === choices && isIndependent(event))
    const correct = group.filter(event => event.outcome === 'correct').length
    const total = group.length
    return { choices, correct, total, percent: total >= minimumResponses ? Math.round(100 * correct / total) : null }
  })
}

function activity(event: CheckEvent) {
  const item = curriculum.find(entry => entry.id === event.itemId && entry.version === event.itemVersion)!
  const choice = item.options.find(option => option.id === event.chosenOptionId)
  const support = []
  if (event.wordHelp) support.push('Word model')
  if (event.audioUsed) support.push('Audio')
  if (event.hintUsed) support.push('Hint')
  if (event.answerRevealed) support.push('Picture shown')
  if (event.promptSupport !== 3 && !event.answerRevealed) support.push(supportLabels[event.promptSupport])
  const kind = event.outcome === 'skip' ? 'Skipped'
    : !event.firstAttempt ? 'Retry' : isIndependent(event) ? 'Independent'
      : event.mode === 'practice' ? 'Practice' : 'Supported'
  return {
    contrast: item.contrast, prompt: item.prompt, selected: choice ? describeScene(choice.scene) : null,
    skill: event.skill, choices: event.choiceCount, mode: event.mode, kind,
    outcome: event.outcome, retry: !event.firstAttempt, support,
  }
}

const practice: Record<Skill, string> = {
  wordRecognition: 'Pair each printed word with its picture, then try a different set of animals.',
  spatialRelation: 'Move a ball around a table and read each position aloud together. Try a new scene.',
  grammar: 'Match number words to groups of objects. Compare one object with several.',
  agentOrder: 'Act out who follows whom, then swap the roles and read the new sentence.',
}

function skillEvidence(skill: Skill, events: readonly CheckEvent[]) {
  const groups = accuracy(events)
  const independent = events.filter(isIndependent)
  const errors = independent.filter(event => event.outcome === 'incorrect').map(activity)
  const comparable = groups.find(group => errors.filter(entry => entry.choices === group.choices).length >= 2)
  const suggestion = comparable
    ? practice[skill]
    : groups.some(group => group.total >= minimumResponses)
      ? 'Try a new example with different pictures to check whether the skill transfers.'
      : null
  const contrasts = errors.map(entry => ({
    ...entry, denominator: independent.filter(event => event.choiceCount === entry.choices).length,
  }))
  const pair = errors.find(entry => entry.choices === comparable?.choices)
  const coaching = pair ? [
    practice[skill],
    'Show the printed words for “' + pair.prompt + '” and “' + pair.selected +
      '”. Invite a choice by pointing or using a symbol.',
    'Offer a different written example. Record any help and review the choice together.',
  ] : []
  return { skill, groups, errors, contrasts, suggestion, coaching }
}

function wordEvidence(state: LearningState, skill: Skill, word: string, pictures: PicturePreferences) {
  const events = state.events.filter(event => event.skill === skill && event.targetWordIds.includes(word))
  const support = supportFor(state, word, skill)
  const groups = accuracy(events)
  const last = events.filter(event => event.mode === 'check').at(-1)
  return {
    skill, word, groups, support: supportLabels[studyLevel(support, word, pictures)],
    reason: pictures.showPictures || pictures.keepPictures.includes(word) ? 'Pictures kept on by choice.'
      : pictures.practiceLevels[word] !== undefined ? 'Selected in Learning Studio.' : support.explanation ?? 'Full picture is the starting level.',
    last: last ? activity(last) : null,
    recognition: skill !== 'wordRecognition' ? null : groups.some(group => group.correct > 0),
    next: support.offerMoreSupport ? 'Try full pictures for practice.'
      : !events.some(isIndependent) ? 'Offer a written check when ready.'
        : events.some(event => isIndependent(event) && event.outcome === 'incorrect')
          ? practice[skill] : 'Try a new example with the same word.',
  }
}

// The reducer supplies validated, unique events. Study visits are exposure only.
export function insights(state: LearningState, explored: readonly string[], pictures: PicturePreferences = {
  showPictures: false, keepPictures: [], practiceLevels: {},
},
  instruction: readonly LessonEvent[] = []) {
  const { events } = state
  const checks = events.filter(event => event.mode === 'check')
  const answered = new Set(checks.filter(event => event.outcome !== 'skip').map(event => event.itemId))
  const visited = new Set(checks.map(event => event.itemId))
  const words = new Set([...explored, ...events.flatMap(event => event.targetWordIds)])
  const matrix = skills.flatMap(skill => {
    const targets = new Set(curriculum.filter(item => item.skill === skill).flatMap(item => item.targetWordIds))
    return [...targets].map(word => wordEvidence(state, skill, word, pictures))
  })
  return {
    distribution: supportLabels.map(label => ({
      label, count: matrix.filter(row => row.support === label).length,
    })),
    supported: events.filter(event => event.outcome !== 'skip' && event.firstAttempt && !isIndependent(event)).length,
    lessons: lessonEvidence(instruction), next: recommend(instruction, events),
    completed: answered.size, skipped: visited.size - answered.size, available: curriculum.length,
    explored: words.size, independent: events.filter(isIndependent).length, groups: accuracy(events),
    matrix, skills: skills.map(skill => skillEvidence(skill, events.filter(event => event.skill === skill))),
    history: events.map(activity).reverse(),
  }
}

export type Insights = ReturnType<typeof insights>
