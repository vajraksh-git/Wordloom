import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import type { CheckEvent } from '@/domain/contracts'
import { curriculum } from '@/domain/learning/curriculum'
import { isIndependent } from '@/domain/learning/evidence'
import { useLearnerStore } from '@/state/learnerStore'
import { ActionLink, Button } from '@/shared/ui/Control'
import { Activity } from '../learning/Activity'

const skills = {
  wordRecognition: 'Words',
  spatialRelation: 'Position',
  grammar: 'Quantity',
  agentOrder: 'Who follows whom',
}

export function CheckPage() {
  const events = useLearnerStore(state => state.learning.events)
  const [index, setIndex] = useState(0)
  const [retry, setRetry] = useState(0)
  const [review, setReview] = useState<CheckEvent>()
  const [summary, setSummary] = useState(false)
  const item = curriculum[index]!
  const checks = events.filter(event => event.mode === 'check').reverse()
  const last = curriculum.map(entry => checks.find(event => event.itemId === entry.id))
  const independent = events.filter(isIndependent)

  function open(position: number, result?: CheckEvent) {
    setIndex(position)
    setReview(result)
    setRetry(retry + 1)
    setSummary(false)
  }

  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="secondary" onClick={() => setSummary(!summary)}>{summary ? 'Resume' : 'Review'}</Button>
        <details>
          <summary className="min-h-(--target-size) cursor-pointer py-2 font-semibold">More options</summary>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => open(0)}><RotateCcw aria-hidden size={18} />Restart</Button>
            <ActionLink to="/learn/words">Build words</ActionLink>
            <ActionLink to="/learn/grammar">Explore sentences</ActionLink>
          </div>
        </details>
      </div>
      {summary ? (
        <section className="grid gap-4">
          <h2 className="text-2xl font-semibold">Review this session</h2>
          <div><ActionLink to="/educator">View insights</ActionLink></div>
          <p>{last.filter(Boolean).length} of {curriculum.length} activities answered or skipped</p>
          <div className="flex flex-wrap gap-4">
            {[4, 2].map(count => {
              const group = independent.filter(event => event.choiceCount === count)
              return <p key={count}>{count} choices · {group.filter(event => event.outcome === 'correct').length} correct of {group.length} independent responses</p>
            })}
          </div>
          <ol className="grid gap-2 sm:grid-cols-2">
            {curriculum.map((entry, position) => (
              <li key={entry.id} className="flex items-center justify-between gap-2 border-t border-line py-2">
                <span>{entry.prompt}</span>
                <Button variant="secondary" onClick={() => open(position, last[position])}>
                  {last[position] ? 'Review' : 'Start'}
                </Button>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      <div hidden={summary}>
        <div className="grid gap-4">
          <div className="flex flex-wrap justify-between gap-2 bg-sky px-4 py-3">
            <p className="font-semibold">{skills[item.skill]} · Activity {index + 1} of {curriculum.length}</p>
          </div>
          <Activity key={retry} item={item} mode="check" {...(review && { review })}
            onRetry={() => open(index)}
            nextLabel={index + 1 === curriculum.length ? 'Review session' : 'Next activity'}
            onNext={() => index + 1 === curriculum.length ? setSummary(true) : open(index + 1)} />
        </div>
      </div>
    </section>
  )
}
