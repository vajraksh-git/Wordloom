import { useLayoutEffect, useRef, useState } from 'react'
import { useOutletContext, useSearchParams } from 'react-router-dom'
import { exampleFor, examples, sounds, type Step } from '@/domain/learning/lessons'
import { recommend, transferReason } from '@/domain/learning/instruction'
import { useLearnerStore } from '@/state/learnerStore'
import { ActionLink, Button } from '@/shared/ui/Control'
import { DecodingPlayer } from '../learning/DecodingPlayer'
import { PictureButton, Playback } from '../learning/WordCard'
import { tile, WordBuilder, WordPicture } from './WordBuilder'
import { StoryScene } from './StoryStudio'
import { stories, storySteps } from '@/domain/learning/stories'

const stages = {
  model: 'Learn', guided: 'Practise', check: 'Try on your own', transfer: 'Try something different',
}

function SoundModel({ step }: { step: Step }) {
  const preferences = useLearnerStore(state => state.preferences)
  const [shown, setShown] = useState(true)
  const letter = step.target as keyof typeof sounds
  const { example, ipa, cue } = sounds[letter]
  const forced = preferences.showPictures || preferences.keepPictures.includes(example)
  return (
    <div className="grid justify-items-center gap-2 rounded-panel bg-sage p-4">
      <strong className="text-5xl">{letter}</strong>
      <div className="h-28">{(shown || forced) && <WordPicture word={example} />}</div>
      <PictureButton shown={shown} forced={forced} onClick={() => setShown(!shown)} />
      <DecodingPlayer word={example} primary={step.stage === 'model'} />
      <details className="text-center">
        <summary className="min-h-(--target-size) py-2">Teaching tip</summary>
        /{ipa}/ · {cue}
      </details>
    </div>
  )
}

function SoundPrompt({ step }: { step: Step }) {
  const { instruct } = useLearnerStore()
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState(false)
  const sound = sounds[step.target as keyof typeof sounds]
  return (
    <div className="grid gap-3">
      {failed && <p role="status">Use Help or skip this sound.</p>}
      <details open={open} onToggle={event => setOpen(event.currentTarget.open)}>
        <summary className="min-h-(--target-size) cursor-pointer py-2 font-semibold">Educator controls</summary>
        <p>Keep this cue private. Say the sound, then confirm delivery.</p>
        <p className="rounded-control bg-ochre p-3">
          {step.context ? 'Say “' + step.context + '”, then isolate the first sound. ' : ''}
          /{sound.ipa}/ · {sound.cue} Avoid adding a vowel.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => {
            instruct(step.id, { kind: 'delivered' })
            setReady(true)
            setOpen(false)
            setFailed(false)
          }}>{ready ? 'Sound repeated' : 'Sound given'}</Button>
          <Button variant="secondary" onClick={() => {
            instruct(step.id, { kind: 'unavailable' })
            setReady(false)
            setFailed(true)
            setOpen(false)
          }}>No sound available</Button>
        </div>
      </details>
      <div role="group" aria-label="Letter choices" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {step.options.map(letter => (
          <button key={letter} className={tile} disabled={!ready || open}
            onClick={() => instruct(step.id, { kind: 'response', choice: letter })}>{letter}</button>
        ))}
      </div>
    </div>
  )
}

function Exercise({ step, next, retry, previous }: {
  step: Step, next: (direct?: boolean) => void, retry: () => void, previous?: () => void
}) {
  const { instruction, instruct, preferences } = useLearnerStore()
  const { pictures, setPictures } = useOutletContext<{ pictures: boolean, setPictures: (show: boolean) => void }>()
  const [params] = useSearchParams()
  const [show, setShow] = useState(false)
  const [hint, setHint] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const started = useRef(false)
  const history = instruction.filter(event => event.itemId === step.id)
  const visit = history.filter(event => event.kind === 'visit').at(-1)
  const result = history.filter(event => event.kind === 'response' || event.kind === 'skip').at(-1)
  const answered = !!result && !!visit && instruction.indexOf(result) > instruction.indexOf(visit)
  const sound = step.skill === 'letterSound'
  const story = step.skill === 'story'
  const model = step.stage === 'model'
  const build = step.skill === 'spelling' || step.skill === 'blending'
  const word = exampleFor(step)
  const forced = preferences.showPictures || preferences.keepPictures.includes(word)

  useLayoutEffect(() => {
    if (started.current) return
    started.current = true
    instruct(step.id, { kind: 'visit' })
    if (model && sound) instruct(step.id, { kind: 'explore', word })
    const example = examples.find(value => value === params.get('word'))
    if (model && build && example) instruct(step.id, { kind: 'explore', word: example })
  }, [instruct, step.id, model, sound, word, build, params])

  useLayoutEffect(() => { title.current?.focus() }, [answered])

  function submit(choice: string) {
    instruct(step.id, { kind: 'response', choice })
  }

  return (
    <section className="grid gap-4">
      <h2 ref={title} tabIndex={-1} className="text-2xl font-semibold">
        {answered ? result.outcome === 'skip' ? 'Skipped for now.' : result.outcome === 'correct' ? 'That matches.'
          : 'Let’s look together.' : story ? step.scene ? 'Read the page' : step.prompt
          : model ? sound ? 'Find ' + step.target + ' in the word.' : 'Change one letter. Choose a word or tap a letter.'
          : sound ? 'Choose the letter for the sound your educator says.' : build ? step.explanation ?? 'Build the word for the picture.' : 'Choose the matching picture.'}
      </h2>
      {answered && result ? <>
        {result.outcome !== 'skip' && (story ? <p>{step.explanation}</p> : sound ? <SoundModel step={step} /> : <>
          {(forced || pictures) && <WordPicture word={word} />}
          <PictureButton shown={pictures} forced={forced} onClick={() => setPictures(!pictures)} />
          <DecodingPlayer word={word} primary={false} />
        </>)}
        {!preferences.guided && result.outcome !== 'skip' && <details>
          <summary className="min-h-(--target-size) cursor-pointer py-2">Response details</summary>
          <p>{result.independent ? 'Independent response' : result.retry ? 'Retry · practice' : 'Supported practice'}</p>
        </details>}
      </> : <>
        {model && sound && <SoundModel step={step} />}
        {build && <WordBuilder step={step} submit={submit} explore={value => instruct(step.id, { kind: 'explore', word: value })} />}
        {!model && sound && <SoundPrompt step={step} />}
        {step.scene && <StoryScene scene={step.scene} id={step.id} />}
        {story && !model && <div className="grid gap-3 sm:grid-cols-2" role="group" aria-label="Story answers">
          {step.options.map(option => <button key={option} className={tile + ' p-3 text-xl'}
            onClick={() => submit(option)}>{option}</button>)}
        </div>}
        {!build && !sound && !story && <>
          <strong className="rounded-panel bg-sky p-4 text-center text-4xl">{step.target}</strong>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="group" aria-label="Picture choices">
            {step.options.map(option => <button key={option} className={tile + ' p-2'} onClick={() => submit(option)}>
              <WordPicture word={option} />
            </button>)}
          </div>
        </>}
        {!model && <details onToggle={event => {
          if (!event.currentTarget.open) {
            setHint(false)
            setShow(false)
          }
        }}>
          <summary className="min-h-(--target-size) cursor-pointer py-2 font-semibold">Help</summary>
          <div className="flex flex-wrap gap-2">
            {!build && !story && <PictureButton answer shown={show} onClick={() => {
              if (!show) instruct(step.id, { kind: 'picture' })
              setShow(!show)
            }} />}
            <Button variant="secondary" aria-pressed={hint} onClick={() => {
              if (!hint) instruct(step.id, { kind: 'hint' })
              setHint(!hint)
            }}>{hint ? 'Hide model' : 'Show model'}</Button>
            {!sound && <Playback text={step.prompt ?? word} label={story ? 'Hear question' : 'Hear whole word'}
              onPlay={() => instruct(step.id, { kind: 'narrate' })} />}
          </div>
          {show && <WordPicture word={word} />}
          {hint && (story ? <p>{step.explanation}</p> : sound ? <SoundModel step={step} /> : <DecodingPlayer word={word} primary={false} />)}
        </details>}
      </>}
      <div className="flex flex-wrap gap-2">
        {previous && <Button variant="secondary" onClick={previous}>Previous</Button>}
        {(model || answered) && <Button variant={model && !story ? 'secondary' : 'primary'} onClick={() => next()}>Next</Button>}
        {answered && <Button variant="secondary" onClick={retry}>Try again</Button>}
        {!answered && <Button variant="secondary" onClick={() => {
          instruct(step.id, { kind: 'skip' })
          next()
        }}>Skip</Button>}
        {model && !story && <details>
          <summary className="min-h-(--target-size) cursor-pointer py-2">Lesson options</summary>
          <Button variant="secondary" onClick={() => next(true)}>Go to check</Button>
        </details>}
      </div>
    </section>
  )
}

export function StoryStudio({ topic }: { topic: string }) {
  const story = stories.find(entry => entry.id === topic)!
  const steps = storySteps(story)
  const instruction = useLearnerStore(state => state.instruction)
  const last = instruction.filter(event => event.kind === 'visit' && steps.some(step => step.id === event.itemId)).at(-1)
  const index = steps.findIndex(step => step.id === last?.itemId)
  return <LessonPlayer steps={steps} start={Math.max(0, index)} title={story.title} />
}

export function LessonPlayer({ steps, start = 0, title }: { steps: Step[], start?: number, title?: string }) {
  const [params] = useSearchParams()
  const [index, setIndex] = useState(() => {
    if (params.get('step') === 'transfer') return steps.length - 1
    const match = steps.findIndex(entry => entry.stage === 'model' && (
      entry.skill === 'letterSound' && entry.target === params.get('letter')
      || entry.scene?.text.toLowerCase().match(/[a-z]+/g)?.includes(params.get('word') ?? '')
    ))
    return match < 0 ? start : match
  })
  const [retry, setRetry] = useState(0)
  const { instruction, learning, preferences } = useLearnerStore()
  const step = steps[index]
  const current = instruction.filter(event => steps.some(entry => entry.id === event.itemId))
  const independent = current.filter(event => event.independent)
  const suggestion = recommend(instruction, learning.events)
  const unavailable = step?.stage === 'transfer' && !transferReason(instruction, step)
  const [active, setActive] = useState(false)

  function next(direct = false) {
    setIndex(direct ? steps.findIndex(entry => entry.stage === 'check') : index + 1)
    setActive(false)
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-4">
      <div className="flex flex-wrap justify-between gap-2 border-b border-line pb-3">
        <p className="font-semibold">{title && title + ' · '}{step?.scene ? 'Page ' + (index + 1) + ' of 3'
          : step ? stages[step.stage] + ' · ' + (index + 1) + ' of ' + steps.length : 'Reflect'}</p>
      </div>
      {!step ? <section className="grid gap-3">
        <h2 className="text-2xl font-semibold">This session</h2>
        <p>Explored {new Set(current.filter(event => event.kind === 'visit').map(event => event.itemId)).size} activities.</p>
        {!preferences.guided && <p>Independent matches · {independent.filter(event => event.outcome === 'correct' && event.stage === 'check').map(event => event.target).join(', ') || 'None yet'}</p>}
        {!preferences.guided && <p>New examples · {independent.filter(event => event.stage === 'transfer' && event.outcome === 'correct').length} correct of {independent.filter(event => event.stage === 'transfer').length} independent responses</p>}
        {!preferences.guided && <p>{suggestion.why}</p>}
        <div className="flex flex-wrap gap-2">
          <ActionLink to={suggestion.to}>{suggestion.label}</ActionLink>
          <Button variant="secondary" onClick={() => setIndex(0)}>Review lesson</Button>
        </div>
      </section> : step.stage === 'transfer' && !active ? <section className="grid gap-3">
        <h2 className="text-2xl font-semibold">{unavailable ? 'No new item available this session.' : 'Try a new example.'}</h2>
        {unavailable && <p>Review a familiar item or finish. {title ? 'New questions need all three pages and a fresh sentence.' : 'New examples need modelled letters and a word you haven’t seen here.'}</p>}
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setActive(true)}>{unavailable ? 'Practise again' : 'Start transfer'}</Button>
          {title && <Button variant="secondary" onClick={() => setIndex(index - 1)}>Previous</Button>}
          <Button variant="secondary" onClick={() => next()}>Finish lesson</Button>
        </div>
      </section> : <Exercise key={step.id + retry} step={step} next={next} retry={() => setRetry(retry + 1)}
        {...(title && index > 0 && { previous: () => {
          setActive(false)
          setIndex(index - 1)
        } })} />}
    </div>
  )
}
