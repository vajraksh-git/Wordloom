import type { Step } from './lessons'

export interface Scene {
  text: string
  art: string
  description: string
  word: string
  meaning: string
}

export interface Story {
  id: string
  title: string
  topic: string
  scenes: Scene[]
  guided: Question
  check: Question
  transfer: Question
}

interface Question {
  prompt: string
  target: string
  options: string[]
  explanation: string
}

export const stories: Story[] = [
  {
    id: 'animals', title: 'The pond concert', topic: 'Animals',
    scenes: [
      { text: 'A frog waits on a lily pad. The pond is quiet.', art: 'pond', description: 'A frog on a lily pad in a still pond.', word: 'quiet', meaning: 'With very little sound.' },
      { text: 'A duck splashes by. The frog hears a beat.', art: 'splash', description: 'A duck sending ripples across the pond.', word: 'beat', meaning: 'A sound that repeats in a rhythm.' },
      { text: 'The frog croaks to the beat. The duck joins in!', art: 'concert', description: 'A frog and duck with music notes above them.', word: 'joins', meaning: 'Takes part with someone else.' },
    ],
    guided: {
      prompt: 'Which animal waits on the lily pad?', target: 'The frog', options: ['The duck', 'The frog'],
      explanation: 'The first page tells us that the frog waits there.',
    },
    check: {
      prompt: 'What happens just before the frog croaks?', target: 'The duck splashes', options: ['The pond freezes', 'The duck splashes', 'The frog leaves'],
      explanation: 'The splash makes a beat. Then the frog croaks.',
    },
    transfer: {
      prompt: 'A bird taps a branch. Then a fox drums on a log. Who makes the first sound?',
      target: 'The bird', options: ['The fox', 'The bird'], explanation: 'The bird taps before the fox starts drumming.',
    },
  },
  {
    id: 'transport', title: 'The last stop', topic: 'Transport',
    scenes: [
      { text: 'A bus rolls past the houses. A red bag sits on a seat.', art: 'bus', description: 'A bus passing houses with a red bag inside.', word: 'seat', meaning: 'A place to sit.' },
      { text: 'At the bridge, the driver spots the bag.', art: 'bridge', description: 'The bus on a bridge. The driver looks towards the bag.', word: 'spots', meaning: 'Notices something.' },
      { text: 'At the last stop, the driver hands the bag to a waiting rider.', art: 'stop', description: 'A rider receives the red bag outside the bus.', word: 'rider', meaning: 'Someone who travels on a vehicle.' },
    ],
    guided: {
      prompt: 'What is on the seat?', target: 'A bag', options: ['A bag', 'A hat'],
      explanation: 'The first page describes a red bag on a seat.',
    },
    check: {
      prompt: 'Where does the driver notice the bag?', target: 'At the bridge', options: ['At the last stop', 'At the park', 'At the bridge'],
      explanation: 'The driver notices the bag at the bridge and returns it at the last stop.',
    },
    transfer: {
      prompt: 'A train passes a tunnel. At the station, a rider finds a scarf. Where is the scarf found?',
      target: 'At the station', options: ['At the station', 'At the tunnel'], explanation: 'The train passes the tunnel before the rider finds the scarf at the station.',
    },
  },
]

export function storySteps(story: Story): Step[] {
  const pages = story.scenes.map((scene, index): Step => ({
    id: story.id + '-page-' + index, stage: 'model', skill: 'story', target: scene.word, options: [], scene,
  }))
  const questions = (['guided', 'check', 'transfer'] as const).map((stage): Step => ({
    id: story.id + '-' + stage, stage, skill: 'story', ...story[stage],
    prerequisites: pages.map(page => page.id),
  }))
  return [...pages, ...questions]
}
