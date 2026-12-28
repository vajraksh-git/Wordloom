import { useState } from 'react'
import { Image, Square, Volume2 } from 'lucide-react'
import type { SupportLevel } from '@/domain/contracts'
import { pictureOpacity, supportLabels } from '@/domain/learning/support'
import { vocabulary } from '@/domain/vocabulary'
import { Button } from '@/shared/ui/Control'
import { useSpeech } from '@/shared/ui/useSpeech'
import { SymbolImage } from './Scene'

export function WordCard({ word, level }: { word: string, level: SupportLevel }) {
  const label = vocabulary.find(entry => entry.id === word)?.label
  return (
    <div className="study-sheet relative grid h-56 place-items-center rounded-panel bg-ochre sm:h-72">
      <SymbolImage word={word}
        className={'absolute top-3 size-28 sm:size-40 ' + (level === 0 ? '' : 'transition-opacity duration-(--support-duration)')}
        opacity={pictureOpacity[level]} />
      <strong className="support-print absolute text-4xl font-semibold md:text-5xl"
        data-level={level}>{label}</strong>
      <span className="absolute bottom-2 text-muted">{supportLabels[level]}</span>
    </div>
  )
}

export function SupportSteps({ level, select }: { level: SupportLevel, select: (level: SupportLevel) => void }) {
  return (
    <div role="group" aria-label="Preview picture support" className="support-steps grid grid-cols-4 gap-1">
      {(['Full', 'Reduced', 'Minimal', 'Text'] as const).map((label, i) => (
        <button key={label} aria-label={supportLabels[i]} aria-pressed={level === i}
          onClick={() => select(i as SupportLevel)}>{label}</button>
      ))}
    </div>
  )
}

export function SupportPreview({ word }: { word: string }) {
  const [open, setOpen] = useState(false)
  const [level, setLevel] = useState<SupportLevel>(0)
  return (
    <details className="rounded-panel border border-line bg-surface p-3"
      onToggle={event => setOpen(event.currentTarget.open)}>
      <summary className="min-h-(--target-size) cursor-pointer py-2 font-semibold">Preview example progression</summary>
      {open && <div className="grid gap-3">
        <p>Example only. Your support settings and reading results stay the same.</p>
        <WordCard word={word} level={level} />
        <SupportSteps level={level} select={setLevel} />
      </div>}
    </details>
  )
}

export function PictureButton({ shown, onClick, forced, answer }: {
  shown: boolean, onClick: () => void, forced?: boolean, answer?: boolean
}) {
  if (forced) return <span className="inline-flex items-center gap-2"><Image aria-hidden size={20} />Pictures kept on</span>
  return (
    <Button variant="secondary" aria-pressed={shown} onClick={onClick}>
      <Image aria-hidden size={20} /> {shown ? 'Hide' : 'Show'} {answer ? 'answer' : 'picture'}
    </Button>
  )
}

export function Playback({ text, label, onPlay, primary }: {
  text: string, label: string, onPlay?: () => void, primary?: boolean
}) {
  const { speak, stop, speaking, unavailable } = useSpeech(text)
  if (unavailable) return <span className="text-muted">Speech unavailable</span>
  return (
    <Button variant={primary ? 'primary' : 'secondary'} disabled={!text} onClick={() => {
      if (speaking) return stop()
      onPlay?.()
      speak(text)
    }}>
      {speaking ? <Square aria-hidden size={18} /> : <Volume2 aria-hidden size={20} />}
      {speaking ? 'Stop speech' : label}
    </Button>
  )
}
