import { useOutletContext, useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import { buildWord, oneLetterChanges } from '@/domain/learning/instruction'
import { examples, letters, wordPictures, type Step } from '@/domain/learning/lessons'
import { useLearnerStore } from '@/state/learnerStore'
import { Button } from '@/shared/ui/Control'
import { DecodingPlayer } from '../learning/DecodingPlayer'
import { PictureButton } from '../learning/WordCard'

export const tile = 'grid min-h-(--tile-size) min-w-(--tile-size) place-items-center rounded-panel border border-line bg-surface text-3xl font-semibold shadow-raised transition-colors duration-(--tap-duration) hover:bg-sage aria-pressed:bg-sage'

export function WordPicture({ word }: { word: string }) {
  return <img className="h-28 w-full object-contain" alt={wordPictures[word]} src={'/learning/' + word + '.svg'} />
}

export function WordBuilder({ step, explore, submit }: {
  step: Step
  explore: (word: string) => void
  submit: (word: string) => void
}) {
  const free = step.stage === 'model'
  const [params] = useSearchParams()
  const initial = examples.find(value => value === params.get('word')) ?? step.target
  const [word, setWord] = useState(free ? initial : '')
  const [history, setHistory] = useState<string[]>([])
  const [selected, setSelected] = useState<number>()
  const { pictures, setPictures } = useOutletContext<{ pictures: boolean, setPictures: (show: boolean) => void }>()
  const [message, setMessage] = useState('')
  const known = Object.hasOwn(wordPictures, word)
  const changes = oneLetterChanges(word)
  const preferences = useLearnerStore(state => state.preferences)
  const target = free ? word : step.target
  const forced = preferences.showPictures || preferences.keepPictures.includes(target)
  const swapping = free && changes.length > 0
  const position = selected ?? word.length
  function change(value: string) {
    if (value === word) return
    setHistory([...history, word])
    setWord(value)
    setSelected(undefined)
    if (known && Object.hasOwn(wordPictures, value)) {
      setMessage(word + ' → ' + value + ' · A new word and a new meaning.')
    } else setMessage('')
    if (Object.hasOwn(wordPictures, value)) explore(value)
  }

  return (
    <div className="grid items-start gap-4 select-none lg:grid-cols-2">
      <div className="grid justify-items-center gap-3 rounded-panel bg-ochre p-4">
        <div className="grid h-28 place-items-center">
          {(pictures || forced) && (!free || known) && <WordPicture word={target} />}
        </div>
        <div role="group" aria-label="Word canvas" className="flex flex-wrap justify-center gap-2">
          {[0, 1, 2].map(index => (
            <button key={index} className={tile + ' disabled:opacity-60'} aria-pressed={selected === index}
              disabled={swapping && !changes.some(value => value[index] !== word[index])}
              aria-label={'Position ' + (index + 1) + ', ' + (word[index] ?? 'empty')}
              onClick={() => setSelected(index)}>{word[index] ?? '·'}</button>
          ))}
        </div>
        {message && <p role="status">{message}</p>}
        <div className="flex flex-wrap justify-center gap-2">
          {(!free || known) && <PictureButton shown={pictures} forced={forced} onClick={() => setPictures(!pictures)} />}
          <Button variant="secondary" disabled={!history.length} onClick={() => {
            setWord(history.at(-1)!)
            setHistory(history.slice(0, -1))
            setSelected(undefined)
            setMessage('')
          }}>Undo</Button>
          <details>
            <summary className="min-h-(--target-size) cursor-pointer py-2">Edit word</summary>
            <Button variant="secondary" disabled={!word} onClick={() => {
              const index = selected ?? word.length - 1
              change(word.slice(0, index) + word.slice(index + 1))
            }}>Remove letter</Button>
            <Button variant="secondary" onClick={() => change('')}>Reset</Button>
          </details>
        </div>
      </div>
      <div className="grid gap-3">
        {free && <>
          {!swapping && <p>Choose a starting word.</p>}
          <div className="flex flex-wrap gap-2">
            {(swapping ? changes : examples).map(example => (
              <Button key={example} variant="secondary" disabled={example === word} onClick={() => change(example)}>{example}</Button>
            ))}
          </div>
        </>}
        {(!swapping || selected !== undefined) && <div className="grid grid-cols-3 gap-2" role="group" aria-label="Letters">
          {letters.map(letter => (
            <button key={letter} className={tile + ' disabled:opacity-50'}
              disabled={swapping && !changes.some(value => value[position] === letter)}
              onClick={() => {
                const next = buildWord(word, letter, position)
                if (next === word) setMessage('Choose a position and a different letter.')
                else change(next)
              }}>{letter}</button>
          ))}
        </div>}
        {free ? known && <DecodingPlayer key={word} word={word} />
          : <Button disabled={word.length !== 3} onClick={() => submit(word)}>Check word</Button>}
      </div>
    </div>
  )
}
