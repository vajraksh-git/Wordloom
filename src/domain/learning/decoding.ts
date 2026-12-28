import { sounds } from './lessons'

export type Speed = 'Slow' | 'Normal' | 'Direct'
export const speeds: Speed[] = ['Slow', 'Normal', 'Direct']

export interface Clip {
  file: string
  source: string
  license: string
  dialect: string
  reviewed: boolean
  reviewer: string
  durationMs: number
}

export interface Model {
  id: string
  text: string
  chunks: readonly { print: string, sound: string }[]
  dialect: string
  wholeWord?: Clip
}

// General American English. A sound ID identifies a recording, not a letter name.
const ipa = {
  ...sounds, k: { ipa: 'k' }, f: { ipa: 'f' }, i: { ipa: 'ɪ' }, sh: { ipa: 'ʃ' },
  d: { ipa: 'd' }, u: { ipa: 'ʌ' }, r: { ipa: 'ɹ' }, o: { ipa: 'ɑ' },
  g: { ipa: 'ɡ' }, b: { ipa: 'b' }, ee: { ipa: 'i' },
}
type Sound = keyof typeof ipa
const durations = {
  a: 440, b: 240, d: 180, f: 550, g: 160, k: 230, m: 700,
  n: 700, o: 360, p: 180, r: 700, s: 550, t: 230, u: 340,
} satisfies Partial<Record<Sound, number>>

export const recordings: Partial<Record<Sound, Clip>> = Object.fromEntries(
  Object.entries(durations).map(([sound, durationMs]) => [sound, {
    file: '/audio/' + (sound === 'g' ? 'g-release' : sound) + '.wav',
    source: 'https://github.com/purplecomputerorg/openlettersounds/blob/main/sounds/en-us/marin/' + sound + '.wav',
    license: 'CC0-1.0',
    dialect: 'en-US',
    reviewed: true,
    reviewer: 'Purple Computer · Open Letter Sounds selection',
    durationMs,
  }]),
)

export function model(text: string, parts: [string, Sound][]): Model {
  const chunks = parts.map(([print, sound]) => ({ print, sound }))
  if (!chunks.length || chunks.some(chunk => !chunk.print) || chunks.map(chunk => chunk.print).join('') !== text) {
    throw new Error('Invalid graphemes for ' + text)
  }
  return { id: text, text, chunks, dialect: 'en-US' }
}

const models = [
  model('cat', [['c', 'k'], ['a', 'a'], ['t', 't']]),
  model('dog', [['d', 'd'], ['o', 'o'], ['g', 'g']]),
  model('sad', [['s', 's'], ['a', 'a'], ['d', 'd']]),
  model('fish', [['f', 'f'], ['i', 'i'], ['sh', 'sh']]),
  model('duck', [['d', 'd'], ['u', 'u'], ['ck', 'k']]),
  model('frog', [['f', 'f'], ['r', 'r'], ['o', 'o'], ['g', 'g']]),
  model('stop', [['s', 's'], ['t', 't'], ['o', 'o'], ['p', 'p']]),
  model('beat', [['b', 'b'], ['ea', 'ee'], ['t', 't']]),
  model('seat', [['s', 's'], ['ea', 'ee'], ['t', 't']]),
  // Word Builder's existing short-a set, including its post-response transfer model.
  model('mat', [['m', 'm'], ['a', 'a'], ['t', 't']]),
  model('sat', [['s', 's'], ['a', 'a'], ['t', 't']]),
  model('man', [['m', 'm'], ['a', 'a'], ['n', 'n']]),
  model('pan', [['p', 'p'], ['a', 'a'], ['n', 'n']]),
  model('ant', [['a', 'a'], ['n', 'n'], ['t', 't']]),
  model('map', [['m', 'm'], ['a', 'a'], ['p', 'p']]),
  model('pat', [['p', 'p'], ['a', 'a'], ['t', 't']]),
  model('tan', [['t', 't'], ['a', 'a'], ['n', 'n']]),
  model('tap', [['t', 't'], ['a', 'a'], ['p', 'p']]),
]

export function decoding(text: string) {
  return models.find(entry => entry.text === text)
}

export function cue(sound: string) {
  const entry = ipa[sound as Sound]
  return '/' + entry.ipa + '/' + ('cue' in entry ? ' · ' + entry.cue : '')
}

export function approved(clip: Clip | undefined, dialect: string) {
  return clip?.reviewed && clip.dialect === dialect && clip.license.trim() && clip.source.trim()
    && clip.reviewer.trim() && Number.isFinite(clip.durationMs) && clip.durationMs > 0
    && /^\/audio\/[a-z0-9_-]+\.(wav|mp3|ogg)$/i.test(clip.file) ? clip : undefined
}

export function sequence(entry: Model) {
  const clips = entry.chunks.map(({ sound }) => approved(recordings[sound as Sound], entry.dialect))
  return clips.every((clip): clip is Clip => clip !== undefined) ? clips : []
}
