import type { CheckEvent } from '../contracts'
import type { Item, Scene } from './curriculum'
import { inflect } from './morphology'
import { curriculum } from './curriculum'

export type Assistance = Pick<CheckEvent, 'wordHelp' | 'audioUsed' | 'hintUsed' | 'answerRevealed'>
export const unaided: Assistance = { audioUsed: false, hintUsed: false, answerRevealed: false }

// Seeded Fisher–Yates keeps a scene in the same place across hints, retries and reloads.
export function orderedOptions(item: Item, sessionId: string) {
  let seed = 0
  for (const char of sessionId + ':' + item.id) {
    seed = (Math.imul(31, seed) + char.charCodeAt(0)) >>> 0
  }
  const options = [...item.options]
  for (let i = options.length - 1; i > 0; i--) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    const j = Math.floor(seed / 2 ** 32 * (i + 1))
    const picked = options[j]!
    options[j] = options[i]!
    options[i] = picked
  }
  return options
}

export function nextItem(word: string, events: readonly CheckEvent[]) {
  const skill = curriculum.find(item => item.targetWordIds[0] === word)?.skill
  const items = curriculum.filter(item => item.targetWordIds[0] === word && item.skill === skill)
  const tried = events.filter(event => event.mode === 'check' && event.targetWordIds[0] === word && event.skill === skill)
  return items.find(item => !tried.some(event => event.itemId === item.id))
    ?? items[tried.length % items.length]
}

export function describeScene(scene: Scene): string {
  switch (scene.kind) {
    case 'word': return scene.word
    case 'quantity': return scene.count + ' ' + (scene.count === 1 ? scene.word : inflect(scene.word, 'plural'))
    case 'relation': return 'The ' + scene.object + ' is ' + scene.relation + ' the ' + scene.landmark + '.'
    case 'follow': return 'The ' + scene.follower + ' follows the ' + scene.leader + '.'
  }
}

export function compareScenes(target: Scene, chosen: Scene) {
  switch (target.kind) {
    case 'relation':
      return 'Look at the ball in both pictures. Compare “' + target.relation + '” with “' +
        (chosen.kind === 'relation' ? chosen.relation : '') + '”.'
    case 'follow':
      return 'The ' + target.leader + ' is in front. The ' + target.follower + ' follows behind.'
    case 'quantity':
      return 'Count the figures in each picture. Look for ' + target.count + '.'
    case 'word':
      return 'Look for the ' + target.word + '. Compare the two animals.'
  }
}

export function hintFor(scene: Scene): string {
  switch (scene.kind) {
    case 'word': return scene.word === 'cat' ? 'Look for pointed ears and whiskers.' : 'Look for a long nose and a floppy ear.'
    case 'quantity': return 'Count the figures in each picture. Match the number word.'
    case 'relation': return 'Look at the ball. Is it touching the table, below it, higher up or next to it?'
    case 'follow': return 'Look for the animal behind the one in front.'
  }
}
