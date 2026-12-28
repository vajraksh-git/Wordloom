import { decoding } from './decoding'
import { examples, letters } from './lessons'
import { inflect } from './morphology'
import { stories } from './stories'

export function pathways(word: string) {
  const paths = []
  const model = decoding(word)
  const letter = model?.chunks.find(chunk => letters.some(value => value === chunk.print && value === chunk.sound))
  if (letter) paths.push({ label: 'Explore ' + letter.print, to: '/learn/letters?letter=' + letter.print })
  const example = examples.includes(word) ? word : word === 'cat' ? 'mat' : undefined
  if (example) paths.push({ label: 'Build ' + example, to: '/learn/words?word=' + example })
  if (inflect(word, 'past') || inflect(word, 'plural')) {
    paths.push({ label: 'Change ' + word, to: '/learn/grammar?word=' + word })
  }
  for (const story of stories) {
    if (story.scenes.some(scene => scene.text.toLowerCase().match(/[a-z]+/g)?.includes(word))) {
      paths.push({ label: story.title, to: '/learn/story/' + story.id + '?word=' + word })
    }
  }
  return paths
}
