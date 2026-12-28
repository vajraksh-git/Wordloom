import type { Skill } from '../contracts'

export type Scene =
  | { kind: 'word', word: string }
  | { kind: 'relation', object: string, relation: string, landmark: string }
  | { kind: 'quantity', word: string, count: number }
  | { kind: 'follow', leader: string, follower: string }

export interface Item {
  readonly id: string
  readonly version: number
  readonly skill: Skill
  readonly targetWordIds: readonly string[]
  readonly prompt: string
  readonly contrast: string
  readonly options: readonly { id: string, scene: Scene }[]
  readonly correctId: string
}

function recognition(target: string, variant: number, choices: string[]): Item {
  return {
    id: target + '-' + variant, version: 1, skill: 'wordRecognition',
    targetWordIds: [target], prompt: target, contrast: 'animal',
    options: choices.map(word => ({ id: word, scene: { kind: 'word', word } })),
    correctId: target,
  }
}

function spatial(relation: string): Item {
  return {
    id: 'ball-' + relation, version: 1, skill: 'spatialRelation',
    targetWordIds: [relation], prompt: 'The ball is ' + relation + ' the table.',
    contrast: 'position', correctId: relation,
    options: ['under', 'on', 'above', 'beside'].map(position => ({
      id: position,
      scene: { kind: 'relation', object: 'ball', relation: position, landmark: 'table' },
    })),
  }
}

function quantity(word: string, prompt: string, count: number): Item {
  return {
    id: 'quantity-' + word + '-' + count, version: 1, skill: 'grammar',
    targetWordIds: [word], prompt, contrast: 'quantity', correctId: String(count),
    options: [1, 2, 3, 4].map(number => ({
      id: String(number), scene: { kind: 'quantity', word, count: number },
    })),
  }
}

function order(follower: string, leader: string): Item {
  return {
    id: follower + '-follows-' + leader, version: 1, skill: 'agentOrder',
    targetWordIds: [follower, leader], prompt: 'The ' + follower + ' follows the ' + leader + '.',
    contrast: 'role reversal', correctId: follower,
    options: [
      { id: follower, scene: { kind: 'follow', follower, leader } },
      { id: leader, scene: { kind: 'follow', follower: leader, leader: follower } },
    ],
  }
}

export const curriculum: readonly Item[] = [
  recognition('cat', 1, ['cat', 'dog', 'fish', 'bird']),
  recognition('cat', 2, ['frog', 'cat', 'duck', 'dog']),
  recognition('cat', 3, ['bird', 'fish', 'cat', 'frog']),
  recognition('dog', 1, ['cat', 'dog', 'fish', 'bird']),
  recognition('dog', 2, ['duck', 'frog', 'cat', 'dog']),
  recognition('dog', 3, ['dog', 'bird', 'fish', 'duck']),
  spatial('under'), spatial('on'), spatial('above'), spatial('beside'),
  quantity('cat', 'One cat', 1),
  quantity('cat', 'Three cats', 3),
  quantity('child', 'Two children', 2),
  order('frog', 'duck'), order('duck', 'frog'), order('cat', 'dog'),
]
