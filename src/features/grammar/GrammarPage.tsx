import { useLayoutEffect, useReducer, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Undo2 } from 'lucide-react'
import { formLabels, inflect, type Form } from '@/domain/learning/morphology'
import { editSentence, emptyWorkshop } from '@/domain/learning/sentence'
import { vocabulary } from '@/domain/vocabulary'
import { Button } from '@/shared/ui/Control'
import { SymbolImage } from '../learning/Scene'
import { Playback } from '../learning/WordCard'

const roots = vocabulary.filter(word => inflect(word.id, 'past') || inflect(word.id, 'plural'))
const forms = Object.keys(formLabels) as Form[]
const examples = { past: 'Yesterday', ongoing: 'Right now', present: 'Every day', plural: 'More than one' }

export function GrammarPage() {
  const [params] = useSearchParams()
  const [{ tokens, selected, history }, edit] = useReducer(editSentence, params.get('word'), word =>
    roots.some(entry => entry.id === word) && word
      ? editSentence(emptyWorkshop, { type: 'add', text: word }) : emptyWorkshop)
  const [text, setText] = useState('')
  const strip = useRef<HTMLDivElement>(null)
  const token = tokens[selected]
  const sentence = tokens.map(entry => entry.text).join(' ')
  const root = token && roots.find(word => word.id === token.root)
  const plural = root && inflect(root.id, 'plural')

  useLayoutEffect(() => {
    if (strip.current?.contains(document.activeElement)) {
      strip.current.querySelectorAll('button')[selected]?.focus()
    }
  }, [tokens, selected])

  function applyText(type: 'add' | 'replace') {
    edit({ type, text })
    setText('')
  }

  return (
    <section className="grid gap-6">
      <div className="workbench grid gap-4 rounded-panel bg-lavender p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="mr-auto text-2xl font-semibold">Your sentence</h2>
          <Playback label="Hear sentence" text={sentence} />
          <Button variant="secondary" disabled={!history.length} onClick={() => edit({ type: 'undo' })}>
            <Undo2 size={20} aria-hidden /> Undo
          </Button>
          <Button variant="secondary" disabled={!tokens.length} onClick={() => edit({ type: 'clear' })}>Clear</Button>
        </div>
        <div ref={strip} role="group" aria-label="Sentence tokens"
          className="flex min-h-20 flex-wrap items-center gap-2 rounded-control bg-surface p-3">
          {!tokens.length && <p className="text-muted">Pick a word to begin.</p>}
          {tokens.map((entry, index) => (
            <button type="button" key={index} aria-pressed={index === selected}
              className="min-h-(--target-size) min-w-(--target-size) max-w-full rounded-control border border-line bg-canvas px-3 font-semibold break-words transition-colors duration-(--tap-duration) hover:bg-sage aria-pressed:bg-primary aria-pressed:text-surface"
              onClick={() => edit({ type: 'select', index })}>{entry.text}</button>
          ))}
        </div>
        <span className="sr-only" role="status">{sentence}</span>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" aria-label="Move word left" disabled={selected <= 0}
            onClick={() => edit({ type: 'move', offset: -1 })}><ArrowLeft aria-hidden /></Button>
          <Button variant="secondary" aria-label="Move word right" disabled={!token || selected === tokens.length - 1}
            onClick={() => edit({ type: 'move', offset: 1 })}><ArrowRight aria-hidden /></Button>
          <Button variant="secondary" disabled={!token} onClick={() => edit({ type: 'remove' })}>Remove word</Button>
        </div>
      </div>
      <div className="grid items-start gap-8 md:grid-cols-2">
        <section className="grid gap-4">
          <h2 className="text-2xl font-semibold">Add a word</h2>
          <div className="flex flex-wrap gap-2">
            {['I', 'The', 'is', 'did', 'not', 'can'].map(word => (
              <Button variant="secondary" key={word} onClick={() => edit({ type: 'add', text: word })}>{word}</Button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {roots.map(word => (
              <button key={word.id} onClick={() => edit({ type: 'add', text: word.id })}
                className={'grid min-h-(--tile-size) min-w-(--tile-size) place-items-center rounded-control border border-line p-2 font-semibold hover:border-primary ' + (word.category === 'action' ? 'bg-sage' : 'bg-ochre')}>
                <SymbolImage word={word.id} className="size-14" />{word.label}
              </button>
            ))}
          </div>
          <form className="flex flex-wrap gap-2" onSubmit={event => {
            event.preventDefault()
            applyText('add')
          }}>
            <input aria-label="Type a word" placeholder="Type a word" value={text} maxLength={40}
              className="min-h-(--target-size) min-w-0 flex-1 rounded-control border border-muted bg-surface px-3"
              onChange={event => setText(event.target.value)} />
            <Button type="submit" disabled={!text.trim()}>Add</Button>
            <Button variant="secondary" disabled={!token || !text.trim()} onClick={() => applyText('replace')}>Replace</Button>
          </form>
        </section>
        <section className="grid gap-4">
          <h2 className="text-2xl font-semibold">Change the word</h2>
          <p>{root ? plural ? 'Nouns can change to show more than one.' : 'Action words can change to show when something happens.'
            : 'Choose an action, cat or child to explore word forms.'}</p>
          {root && token && (
            <div className="flex items-center justify-around gap-2 rounded-panel bg-surface p-4 text-center font-semibold">
              <div className="grid justify-items-center gap-2">
                <SymbolImage word={root.id} className="size-16" />{root.label}
              </div>
              <ArrowRight aria-hidden />
              <div className="grid justify-items-center gap-2">
                <div className="flex">
                  <SymbolImage word={root.id} className="size-16" />
                  {token.form === 'plural' && <SymbolImage word={root.id} className="size-16" />}
                </div>
                {token.form && <span>{examples[token.form]}</span>}
                <span className="text-2xl">{token.text}</span>
              </div>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            {forms.map(form => (
              <Button key={form} variant="secondary" disabled={!root || !inflect(root.id, form)}
                aria-pressed={token?.form === form} onClick={() => edit({ type: 'inflect', form })}>
                <span className="grid">
                  <span>{form[0]!.toUpperCase() + form.slice(1)}</span>
                  <span className="font-normal">{formLabels[form]}</span>
                </span>
              </Button>
            ))}
          </div>
        </section>
      </div>
      <Link className="min-h-(--target-size) font-semibold underline" to="/learn/story/animals">Read a story</Link>
    </section>
  )
}
