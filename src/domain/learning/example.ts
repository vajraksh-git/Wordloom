import { orderedOptions, unaided } from './activity'
import { curriculum } from './curriculum'
import { insights } from './insights'
import { initialLearning, reduceAttempt } from './support'
import { recordLesson, type LessonEvent } from './instruction'

// A single illustrative session. Only the derived report leaves this module.
function exampleReport() {
  const sessionId = 'example'
  let state = initialLearning
  function answer(itemId: string, choice?: string, hintUsed = false) {
    const item = curriculum.find(entry => entry.id === itemId)!
    state = reduceAttempt(state, {
      ...unaided, hintUsed, sessionId, id: 'example-' + state.events.length,
      itemId, itemVersion: item.version, mode: 'check', firstAttempt: true,
      timestamp: 0, promptSupport: 3, optionOrder: orderedOptions(item, sessionId).map(option => option.id),
      ...(choice === undefined ? {} : { chosenOptionId: choice }),
    })
  }
  answer('cat-1', 'cat')
  answer('cat-2', 'cat')
  answer('cat-3', 'cat')
  answer('dog-1', 'cat')
  answer('dog-1', 'dog')
  answer('dog-2', 'dog', true)
  answer('ball-under', 'on')
  answer('ball-on', 'under')
  answer('ball-above', 'above')
  answer('ball-beside')
  answer('quantity-cat-1', '1')
  answer('quantity-cat-3', '3')
  answer('frog-follows-duck', 'frog')
  answer('duck-follows-frog', 'frog')
  answer('cat-follows-dog', 'cat')
  let lessons: readonly LessonEvent[] = []
  for (const letter of ['m', 'a', 't']) {
    const id = 'sound-check-' + letter
    lessons = recordLesson(lessons, sessionId, id, { kind: 'visit' })
    lessons = recordLesson(lessons, sessionId, id, { kind: 'delivered' })
    lessons = recordLesson(lessons, sessionId, id, { kind: 'response', choice: letter === 't' ? 's' : letter })
  }
  return insights(state, ['cat', 'dog', 'ball', 'table'], undefined, lessons)
}

export const example = exampleReport()
