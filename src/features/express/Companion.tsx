import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { pathways } from '@/domain/learning/pathways'
import type { Word } from '@/domain/contracts'
import { formLabels, inflect, type Form } from '@/domain/learning/morphology'
import { useLearnerStore } from '@/state/learnerStore'
import { Button, Checkbox } from '@/shared/ui/Control'
import { DecodingPlayer } from '../learning/DecodingPlayer'
import { PictureButton, Playback } from '../learning/WordCard'

export function Guide({ step, advance }: { step: number, advance: (step?: number) => void }) {
  const prompt = ['Tap a picture to add a word.', 'Tap cat.',
    'Tap Help or Break anytime.', 'Watch the word.'][step]!
  return (
    <div className="grid gap-3 pb-3">
      <p role="status" className="text-xl font-semibold">{prompt}</p>
      {step === 0 && <div className="flex items-center justify-center gap-3">
        <span className="grid place-items-center rounded-control border-2 border-primary bg-surface p-2">
          <img src="/symbols/cat.svg" alt="" className="size-12" />cat
        </span>
        <span aria-hidden>→</span><strong className="rounded-control bg-surface p-3">cat</strong>
      </div>}
      <div className="flex flex-wrap gap-2">
        {step !== 1 && <Button onClick={() => advance(step === 3 ? undefined : step + 1)}>
          {step === 3 ? 'Finish' : 'Next'}
        </Button>}
        <Playback text={prompt} label="Hear tip" />
        <Button variant="secondary" onClick={() => advance(undefined)}>Skip guide</Button>
      </div>
    </div>
  )
}

export function Companion({ word, start, tip, children }: {
  word: Word, start: number, tip: ReactNode, children: ReactNode
}) {
  const { changeForm, preferences, keepPicture } = useLearnerStore()
  const [shown, setShown] = useState(true)
  const kept = preferences.keepPictures.includes(word.id)
  const forced = kept || preferences.showPictures
  const forms = (Object.keys(formLabels) as Form[]).filter(form => inflect(word.id, form))
  return (
    <div className="grid justify-items-center gap-3">
      <DecodingPlayer word={word.label} picture={shown || forced ? word.symbolPath : undefined} />
      {tip}
      {forms.length > 0 && <details className="w-full text-center">
        <summary className="min-h-(--target-size) cursor-pointer rounded-control bg-lavender p-3 font-semibold">Change form</summary>
        <div className="grid gap-2 pt-2">
          {forms.map(form => {
            const text = inflect(word.id, form)!
            const suffix = text.startsWith(word.id) ? text.slice(word.id.length) : ''
            return <Button variant="secondary" key={form} onClick={() => changeForm(start, word.id, form)}>
              <span className="grid">
                <span>{suffix ? <>{word.id}<b className="bg-lavender underline">{suffix}</b></> : text}</span>
                <span className="font-normal">{formLabels[form]}</span>
              </span>
            </Button>
          })}
        </div>
      </details>}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <PictureButton shown={shown} forced={forced} onClick={() => setShown(!shown)} />
        <Link className="min-h-(--target-size) py-2 font-semibold underline" to={'/learn/study?word=' + word.id}>Study {word.label}</Link>
      </div>
      <details className="w-full text-center" open={!!tip}>
        <summary className="min-h-(--target-size) cursor-pointer py-2 font-semibold">More word options</summary>
        <div className="grid justify-items-center gap-2">
          <Checkbox label="Keep pictures" checked={kept} onChange={keep => keepPicture(word.id, keep)} />
          {pathways(word.id).map(path => <Link key={path.to} to={path.to}
            className="min-h-(--target-size) rounded-control bg-surface p-3 font-semibold underline">{path.label}</Link>)}
          {children}
        </div>
      </details>
    </div>
  )
}
