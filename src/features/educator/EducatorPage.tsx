import { useRef, useState } from 'react'
import { ChartNoAxesColumn, Download, History as HistoryIcon, LayoutList, RotateCcw } from 'lucide-react'
import { example } from '@/domain/learning/example'
import { insights, type Insights } from '@/domain/learning/insights'
import { useLearnerStore } from '@/state/learnerStore'
import { Button } from '@/shared/ui/Control'
import { History, Overview, Skills, Lessons } from './Evidence'

const views = [
  { title: 'Overview', icon: LayoutList, content: Overview },
  { title: 'Skills', icon: ChartNoAxesColumn, content: Skills },
  { title: 'Activity', icon: HistoryIcon, content: History },
  { title: 'Lessons', icon: LayoutList, content: Lessons },
]

function exportSession(data: Insights) {
  const json = JSON.stringify({ version: 1, source: 'This session', ...data }, null, 2)
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
  const link = document.createElement('a')
  link.download = 'wordloom-progress.json'
  link.href = url
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function SessionTools({ data }: { data: Insights }) {
  const reset = useLearnerStore(state => state.resetProgress)
  const dialog = useRef<HTMLDialogElement>(null)
  const [message, setMessage] = useState('')
  return (
    <div className="grid gap-3">
      <Button variant="secondary" onClick={() => exportSession(data)}>
        <Download aria-hidden size={20} />Export JSON
      </Button>
      <Button variant="secondary" onClick={() => dialog.current?.showModal()}>
        <RotateCcw aria-hidden size={20} />Reset progress
      </Button>
      <p className="text-base text-muted">Anonymous export. Progress is stored in this tab. On a shared device,
        close the tab when finished.</p>
      <p role="status">{message}</p>
      <dialog ref={dialog} aria-labelledby="reset-title"
        className="m-auto w-[min(90%,30rem)] rounded-panel bg-surface p-6 text-ink backdrop:bg-ink/40">
        <h2 id="reset-title" className="text-2xl font-semibold">Reset this session?</h2>
        <p className="my-4">This permanently clears learning responses, explored words and picture support progress in this tab.</p>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => dialog.current?.close()}>Cancel</Button>
          <Button onClick={() => {
            reset()
            dialog.current?.close()
            setMessage('Progress reset.')
          }}>Confirm reset</Button>
        </div>
      </dialog>
    </div>
  )
}

export function EducatorPage() {
  const { learning, explored, preferences, instruction } = useLearnerStore()
  const [sample, setSample] = useState(false)
  const [view, setView] = useState(views[0]!)
  const data = sample ? example : insights(learning, explored, preferences, instruction)
  const Content = view.content
  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <h1 className="workspace-title">Wordloom Insights</h1>
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">Data source</legend>
          {['This session', 'Example learner'].map((label, index) => (
            <label key={label} className="flex min-h-(--target-size) cursor-pointer items-center gap-2 rounded-control border border-line bg-surface px-3 has-checked:border-primary has-checked:bg-sage">
              <input type="radio" name="source" className="size-5 accent-primary" checked={sample === Boolean(index)}
                onChange={() => setSample(Boolean(index))} />
              {label}
            </label>
          ))}
        </fieldset>
      </header>
      {sample && <p role="status" className="rounded-control bg-ochre p-4 font-semibold">
        Example learner · Illustrative data from a fictional session.
      </p>}
      <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-8">
        <nav aria-label="Insights" className="flex flex-wrap gap-2 lg:flex-col">
          {views.map(section => (
            <button key={section.title} aria-pressed={view === section} onClick={() => setView(section)}
              className="flex min-h-(--target-size) items-center gap-2 rounded-control px-3 font-semibold transition-colors duration-(--tap-duration) hover:bg-sage aria-pressed:bg-primary aria-pressed:text-surface">
              <section.icon size={20} aria-hidden />{section.title}
            </button>
          ))}
        </nav>
        <div className="grid min-w-0 content-start gap-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <Content key={String(sample)} data={data} sample={sample} />
        </div>
        {!sample && <aside aria-label="Session tools" className="self-start border-t border-line pt-6 lg:col-start-1">
          <SessionTools data={data} />
        </aside>}
      </div>
    </div>
  )
}
