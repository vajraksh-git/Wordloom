import { useLayoutEffect, useRef, useState } from 'react'
import type { CheckEvent, SupportLevel } from '@/domain/contracts'
import { compareScenes, describeScene, hintFor, orderedOptions, unaided } from '@/domain/learning/activity'
import type { Item } from '@/domain/learning/curriculum'
import { isIndependent } from '@/domain/learning/evidence'
import { studyLevel, supportFor } from '@/domain/learning/support'
import { useLearnerStore } from '@/state/learnerStore'
import { Button } from '@/shared/ui/Control'
import { decoding } from '@/domain/learning/decoding'
import { DecodingPlayer } from './DecodingPlayer'
import { SceneFrame } from './Scene'
import { PictureButton, Playback, WordCard } from './WordCard'

type ActivityProps = {
  item: Item
  mode: CheckEvent['mode']
  onNext: () => void
  nextLabel: string
  onRetry: () => void
  review?: CheckEvent
}

export function Activity({ item, mode, onNext, nextLabel, onRetry, review }: ActivityProps) {
  const { sessionId, learning, preferences, answer, assist } = useLearnerStore()
  const [result, setResult] = useState(review)
  const [aid, setAid] = useState(unaided)
  const [repair, setRepair] = useState<string>()
  const [model, setModel] = useState<string>()
  const [hint, setHint] = useState(false)
  const [show, setShow] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const practice = mode === 'practice'
  const retry = !practice && learning.events.some(event => event.itemId === item.id && event.mode === 'check')
  const word = item.targetWordIds[0]!
  const support = supportFor(learning, word, item.skill)
  const forced = preferences.showPictures || preferences.keepPictures.includes(word)
  const level: SupportLevel = practice ? studyLevel(support, word, preferences, show) : show ? 0 : 3
  const options = orderedOptions(item, sessionId)
  const correct = options.find(option => option.id === item.correctId)!
  const models = item.prompt.toLowerCase().match(/[a-z]+/g)?.filter(text => decoding(text)) ?? []
  const chosen = options.find(option => option.id === result?.chosenOptionId)

  useLayoutEffect(() => {
    heading.current?.focus()
  }, [result])

  function help(flag: keyof typeof aid) {
    setAid(previous => ({ ...previous, [flag]: true }))
    if (!practice) assist(item, flag)
  }

  function respond(choice?: string) {
    setResult(answer(item, mode, level, aid, choice))
  }

  if (result) {
    return (
      <section className="grid gap-4">
        <h2 ref={heading} tabIndex={-1} className="text-2xl font-semibold">
          {result.outcome === 'correct' ? 'That matches.' : result.outcome === 'skip' ? 'Skipped for now.' : 'Let’s look together.'}
        </h2>
        <div className={'grid gap-4 ' + (chosen && chosen !== correct ? 'sm:grid-cols-2' : '')}>
          <div className="grid gap-2 rounded-panel border border-primary bg-surface p-3">
            <p className="font-semibold">Match · {item.prompt}</p>
            <SceneFrame scene={correct.scene} />
          </div>
          {chosen && chosen !== correct && (
            <div className="grid gap-2 rounded-panel border border-line bg-surface p-3">
              <p>Your choice · {describeScene(chosen.scene)}</p>
              <SceneFrame scene={chosen.scene} />
            </div>
          )}
        </div>
        {chosen && chosen !== correct && <>
          <p>{compareScenes(correct.scene, chosen.scene)}</p>
          {models.length > 0 && <details>
            <summary className="cursor-pointer min-h-(--target-size) py-2 font-semibold">Explore words</summary>
            <div className="flex flex-wrap gap-2">
              {models.map(text => <Button key={text} variant="secondary" aria-expanded={repair === text}
                onClick={() => setRepair(repair === text ? undefined : text)}>
                {repair === text ? 'Close ' : 'Explore '}{text}
              </Button>)}
            </div>
            {repair && <DecodingPlayer key={repair} word={repair} />}
          </details>}
        </>}
        {!preferences.guided && <details>
          <summary className="cursor-pointer min-h-(--target-size) py-2">Response details</summary>
          <p>{result.outcome === 'skip' ? 'Skipped' : isIndependent(result) ? 'Independent written response'
            : result.firstAttempt ? 'Practice with support' : 'Retry · practice'}</p>
        </details>}
        <div className="flex flex-wrap gap-2">
          <Button onClick={onNext}>{nextLabel}</Button>
          <Button variant="secondary" onClick={onRetry}>Try again</Button>
          <Playback text={item.prompt} label="Hear answer" />
        </div>
      </section>
    )
  }

  return (
    <section className="grid items-start gap-4 md:grid-cols-2 lg:gap-8">
      <div className="grid gap-4">
        <h2 ref={heading} tabIndex={-1} className="text-2xl font-semibold">
          {retry ? 'Try again. Choose the matching picture.' : 'Choose the matching picture.'}
        </h2>
        {practice && <WordCard word={word} level={level} />}
        {(!practice || item.skill !== 'wordRecognition') && (
          <p className="rounded-panel border-y border-line bg-surface p-4 text-center text-3xl font-semibold">{item.prompt}</p>
        )}
        <details onToggle={event => {
          if (!event.currentTarget.open) {
            setModel(undefined)
            setHint(false)
            setShow(false)
          }
        }}>
          <summary className="cursor-pointer min-h-(--target-size) py-2 font-semibold">Help</summary>
          <div className="flex flex-wrap gap-2">
            {models.map(text => <Button variant="secondary" key={text} aria-expanded={model === text} onClick={() => {
              setModel(model === text ? undefined : text)
              if (model !== text) help('wordHelp')
            }}>{model === text ? 'Close ' : 'Explore '}{text}</Button>)}
            <PictureButton shown={show} forced={practice && forced} answer={!practice} onClick={() => {
              if (!show) help('answerRevealed')
              setShow(!show)
            }} />
            <Playback text={item.prompt} label={item.skill === 'wordRecognition' ? 'Hear word' : 'Hear sentence'}
              onPlay={() => help('audioUsed')} />
            <Button variant="secondary" aria-pressed={hint} onClick={() => {
              setHint(!hint)
              help('hintUsed')
            }}>Hint</Button>
          </div>
          {model && <DecodingPlayer key={model} word={model} />}
          <div aria-live="polite" className="grid gap-2">
            {hint && <p className="rounded-control bg-sage p-3">{hintFor(correct.scene)}</p>}
          </div>
        </details>
        {show && !practice && <SceneFrame scene={correct.scene} />}
        <div><Button variant="secondary" onClick={() => respond()}>Skip</Button></div>
      </div>
      <div role="group" aria-label="Picture choices" className="grid grid-cols-2 gap-3">
        {options.map((option, index) => (
          <button key={option.id} type="button" aria-label={'Picture ' + (index + 1)}
            className="min-h-(--tile-size) min-w-(--tile-size) rounded-panel border border-line bg-surface p-2 shadow-raised transition-colors duration-(--tap-duration) hover:border-primary hover:bg-sage"
            onClick={() => respond(option.id)}>
            <SceneFrame scene={option.scene} />
          </button>
        ))}
      </div>
    </section>
  )
}
