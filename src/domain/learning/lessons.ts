import { stories, storySteps, type Scene } from './stories'

export const letters = ['m', 'a', 't', 's', 'p', 'n'] as const
export const sounds = {
  m: { ipa: 'm', example: 'man', cue: 'Close your lips and hum.' },
  a: { ipa: 'æ', example: 'ant', cue: 'Open your mouth for the short vowel.' },
  t: { ipa: 't', example: 'tan', cue: 'Release the tip of your tongue behind your teeth.' },
  s: { ipa: 's', example: 'sat', cue: 'Let air hiss between your teeth.' },
  p: { ipa: 'p', example: 'pan', cue: 'Release a puff of air from closed lips.' },
  n: { ipa: 'n', example: 'man', cue: 'Hum with your tongue behind your upper teeth.' },
}

export const examples = ['mat', 'sat', 'man', 'pan', 'ant', 'map', 'pat', 'tan']
export const heldOut = ['nap', 'tap']
export const wordPictures: Record<string, string> = {
  mat: 'A woven floor mat', sat: 'A person sitting on a bench', man: 'A man',
  pan: 'A frying pan', ant: 'An ant', map: 'A folded map', pat: 'A hand patting a dog',
  tan: 'A tan colour swatch', tap: 'A water tap',
}

export type Stage = 'model' | 'guided' | 'check' | 'transfer'
export type Skill = 'letterSound' | 'wordRecognition' | 'spelling' | 'blending' | 'story'
export interface Step {
  id: string
  stage: Stage
  skill: Skill
  target: string
  options: readonly string[]
  context?: string
  prompt?: string
  scene?: Scene
  explanation?: string
  prerequisites?: readonly string[]
}

function sound(stage: Stage, target: string, options: string[], context?: string): Step {
  return {
    id: 'sound-' + stage + '-' + target, stage, skill: 'letterSound', target, options,
    ...(context && { context, prerequisites: [...context] }),
  }
}

export const soundLesson: Step[] = [
  ...letters.map(letter => sound('model', letter, [])),
  sound('guided', 's', ['m', 's']),
  sound('check', 'm', ['s', 'a', 'm', 't']),
  sound('check', 'a', ['a', 'n', 'm', 'p']),
  sound('check', 't', ['m', 's', 'p', 't']),
  sound('check', 'p', ['p', 'm', 't', 'n']),
  sound('check', 'n', ['a', 'n', 's', 't']),
  sound('transfer', 'n', ['m', 's', 'n', 'p'], 'nap'),
]

export const wordLesson: Step[] = [
  { id: 'blend-mat', stage: 'model', skill: 'blending', target: 'mat', options: [] },
  { id: 'build-sat', stage: 'guided', skill: 'spelling', target: 'sat', options: letters,
    explanation: 'Start with s. Find the short a sound, then finish with t.' },
  { id: 'read-map', stage: 'check', skill: 'wordRecognition', target: 'map', options: ['mat', 'map', 'pan', 'ant'] },
  { id: 'build-pan', stage: 'check', skill: 'spelling', target: 'pan', options: letters },
  { id: 'read-man', stage: 'check', skill: 'wordRecognition', target: 'man', options: ['sat', 'ant', 'man', 'map'] },
  { id: 'read-tap', stage: 'transfer', skill: 'wordRecognition', target: 'tap', options: ['map', 'pan', 'tap', 'mat'], prerequisites: ['t', 'a', 'p'] },
]

export const lessons = [...soundLesson, ...wordLesson, ...stories.flatMap(storySteps)]
export function stepById(id: string) {
  return lessons.find(step => step.id === id)
}

export function exampleFor(step: Step) {
  return step.skill === 'letterSound' ? sounds[step.target as keyof typeof sounds].example : step.target
}
