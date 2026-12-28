import { useLayoutEffect, useRef, useState } from 'react'
import { BookOpen, X } from 'lucide-react'
import { messageWords } from '@/domain/message'
import { decoding, sequence } from '@/domain/learning/decoding'
import { board, essentials, vocabulary } from '@/domain/vocabulary'
import { useLearnerStore } from '@/state/learnerStore'
import { Button } from '@/shared/ui/Control'
import { MessageStrip } from './MessageStrip'
import { SymbolBoard } from './SymbolBoard'
import { Companion, Guide } from './Companion'

const soundWords = [...board, ...essentials].filter(word => {
  const model = decoding(word.label)
  return model && sequence(model).length > 0
})

export function ExpressPage() {
  const { draft, addWord, preferences } = useLearnerStore()
  const [replay, setReplay] = useState(0)
  const [open, setOpen] = useState(preferences.guided)
  const [selection, select] = useState<number>()
  const [guide, setGuide] = useState<number>()
  const panel = useRef<HTMLElement>(null)
  const token = messageWords(draft).find(word => word.start === selection)
  const selected = vocabulary.find(word => word.label === token?.text)
  useLayoutEffect(() => {
    if (!open || !panel.current) return
    panel.current.scrollTop = 0
    if (selected && panel.current.getBoundingClientRect().top > window.innerHeight - 200) {
      panel.current.scrollIntoView({ block: 'nearest' })
    }
  }, [open, selected, guide, replay, selection])
  function choose(text: string) {
    addWord(text)
    select(messageWords(useLearnerStore.getState().draft).at(-1)?.start)
    if (guide === 0 || guide === 1) setGuide(2)
  }
  const choices = <div className="grid w-full gap-2 py-2">
    <p className="text-center font-semibold">Add a word to explore its sounds</p>
    <div role="group" aria-label="Words with recorded sounds" className="grid grid-cols-3 gap-3 sm:max-lg:grid-cols-6">
      {soundWords.map(word => <button key={word.id} aria-label={'Add ' + word.label}
        className="grid min-h-(--tile-size) min-w-(--tile-size) place-items-center rounded-control border border-line bg-surface p-1 font-semibold hover:bg-sage"
        onClick={() => choose(word.label)}>
        <img className="size-10 object-contain" src={word.symbolPath} alt="" />
        {word.label}
      </button>)}
    </div>
  </div>
  const tip = guide !== undefined && <Guide step={guide} advance={setGuide} />
  return (
    <section className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2 sm:gap-3 lg:h-full lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_auto_minmax(9rem,1fr)]">
      <MessageStrip selected={open ? selection : undefined} learn={start => {
        setReplay(replay + 1)
        select(start)
        setOpen(true)
        setGuide(undefined)
      }}>
        <div className="flex flex-wrap gap-2 max-sm:w-full">
          <Button variant="secondary" aria-expanded={open} onClick={() => {
            setOpen(!open)
            setGuide(undefined)
          }}>
            {open ? <X aria-hidden className="max-sm:hidden" /> : <BookOpen aria-hidden className="max-sm:hidden" />}
            {open ? 'Close learning' : 'Learn this word'}
          </Button>
          {guide === undefined && <Button variant="secondary" onClick={() => {
            setOpen(true)
            setGuide(0)
          }}>Show me how</Button>}
        </div>
      </MessageStrip>
      <SymbolBoard choose={choose} demo={guide === 0 || guide === 1} />
      {open && <aside ref={panel} aria-label="Word learning" className="min-h-0 rounded-panel bg-ochre p-3 max-lg:row-start-3 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:overflow-y-auto">
        {selected && token
          ? <Companion key={token.start + ':' + replay} word={selected} start={token.start} tip={tip}>
            {choices}
          </Companion>
          : <>{tip}{choices}</>}
      </aside>}
    </section>
  )
}
