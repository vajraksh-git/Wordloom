import { type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import { BookOpen, Keyboard, Square, Trash2, Undo2, Volume2, X } from 'lucide-react'
import { vocabulary } from '@/domain/vocabulary'
import { messageWords, suggestions } from '@/domain/message'
import { Button } from '@/shared/ui/Control'
import { useLearnerStore } from '@/state/learnerStore'
import { useSpeech } from '@/shared/ui/useSpeech'

export function MessageStrip({ selected, learn, children }: {
  selected: number | undefined, learn: (start: number) => void, children: ReactNode
}) {
  const { draft, setDraft, deleteWord, history, undo } = useLearnerStore()
  const [keyboard, setKeyboard] = useState(false)
  const [typing, setTyping] = useState(false)
  const strip = useRef<HTMLDivElement>(null)
  const focusAfterRemoval = useRef<number | null>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const textButton = useRef<HTMLButtonElement>(null)
  const { speak, stop, speaking, unavailable, boundary } = useSpeech()
  const words = messageWords(draft)
  const spoken = useRef('')

  useLayoutEffect(() => {
    const index = focusAfterRemoval.current
    if (index !== null) {
      focusAfterRemoval.current = null
      const buttons = strip.current?.querySelectorAll<HTMLButtonElement>('button[data-remove]')
      const next = buttons?.[index] ?? buttons?.[index - 1] ?? textButton.current
      next?.focus()
    } else if (strip.current) {
      strip.current.scrollLeft = strip.current.scrollWidth
      strip.current.scrollTop = strip.current.scrollHeight
    }
  }, [draft])

  useLayoutEffect(() => {
    if (typing) input.current?.focus()
  }, [typing])

  function remove(index: number, start: number) {
    focusAfterRemoval.current = index
    deleteWord(start)
  }

  return (
    <div className="grid min-w-0 lg:col-start-1 lg:max-h-[40dvh] lg:overflow-y-auto gap-2 rounded-panel border border-line border-t-4 border-t-primary bg-surface p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="sr-only">Express</h1>
        <Button onClick={() => {
          spoken.current = draft
          speak(draft, true)
        }} disabled={speaking || unavailable || !draft.trim()}>
          <Volume2 aria-hidden size={20} className="max-sm:hidden" /> Speak
        </Button>
        <Button variant="secondary" aria-label="Stop speech" onClick={stop} disabled={!speaking}>
          <Square aria-hidden size={18} className="max-sm:hidden" /> Stop
        </Button>
        <Button variant="secondary" aria-label="Undo" onClick={undo} disabled={!history.length}>
          <Undo2 aria-hidden size={20} /><span className="max-sm:sr-only">Undo</span>
        </Button>
        <Button variant="secondary" aria-label="Clear" onClick={() => setDraft('')} disabled={!draft}>
          <Trash2 aria-hidden size={20} /><span className="max-sm:sr-only">Clear</span>
        </Button>
        <Button variant="secondary" ref={textButton} aria-expanded={typing} onClick={() => setTyping(!typing)}>
          <Keyboard aria-hidden size={20} className="max-sm:hidden" /> Text
        </Button>
        {children}
      </div>
      {unavailable && <p role="status" className="text-muted">Speech is unavailable on this device.</p>}
      <div ref={strip} role="group" aria-label="Sentence"
        className="flex min-h-14 min-w-0 flex-wrap items-center gap-2 overflow-auto max-h-32 sm:flex-nowrap rounded-control bg-canvas p-1">
        {!words.length && <p className="px-3 text-muted">Choose a word or type a message.</p>}
        {words.map(({ text, start }, index) => (
          <div className="flex max-w-full shrink-0 gap-1" key={start}>
            <button type="button" data-remove aria-label={'Remove ' + text}
              aria-current={speaking && draft === spoken.current && (boundary === undefined || boundary >= start && boundary < start + text.length)}
              className="aria-current:bg-sage aria-current:underline flex min-h-(--target-size) min-w-0 break-all items-center gap-2 rounded-control border border-line bg-surface px-3 font-semibold transition-colors duration-(--tap-duration) hover:bg-clay"
              onClick={() => remove(index, start)}>
              {text} <X aria-hidden size={18} />
            </button>
            {vocabulary.some(word => word.label === text) && <Button variant="secondary" aria-label={'Learn ' + text}
              aria-pressed={selected === start} onClick={() => learn(start)}>
              <BookOpen aria-hidden size={18} />
            </Button>}
          </div>
        ))}
      </div>
      <span className="sr-only" role="status">{draft}</span>
      {typing && (
        <div className="grid gap-1">
          <label htmlFor="message">Your message</label>
          <textarea id="message" ref={input} rows={2} value={draft}
            onChange={event => setDraft(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Escape') {
                setTyping(false)
                textButton.current?.focus()
              }
            }} />
          <Button variant="secondary" aria-expanded={keyboard} onClick={() => setKeyboard(!keyboard)}>Letter keyboard</Button>
          {keyboard && <div className="grid gap-3">
            <div className="flex flex-wrap gap-2">
              {suggestions(draft).map(word => <Button key={word} variant="secondary"
                onClick={() => setDraft(draft.replace(/[a-z]+$/i, word))}>{word}</Button>)}
            </div>
            <div role="group" aria-label="Alphabet" className="grid grid-cols-3 gap-3 sm:grid-cols-6 lg:grid-cols-9">
              {Array.from('abcdefghijklmnopqrstuvwxyz', letter => <button key={letter}
                className="min-h-(--tile-size) rounded-control bg-sage text-2xl font-semibold"
                onClick={() => setDraft(draft + letter)}>{letter}</button>)}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => setDraft(draft + ' ')}>Space</Button>
              <Button variant="secondary" onClick={() => setDraft(Array.from(draft).slice(0, -1).join(''))}>Backspace</Button>
            </div>
          </div>}
        </div>
      )}
    </div>
  )
}
