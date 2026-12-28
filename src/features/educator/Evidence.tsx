import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { lessonNames, minimumResponses, skillNames, skills, type Insights } from '@/domain/learning/insights'
import { useLearnerStore } from '@/state/learnerStore'
import { Checkbox, ActionLink } from '@/shared/ui/Control'

const select = 'min-h-(--target-size) max-w-full rounded-control border border-muted bg-surface px-3'
const heading = 'text-2xl font-semibold'
const panel = 'grid gap-4 border-t-2 border-primary bg-surface p-4 sm:p-6'

function SkillFilter({ value, onChange }: { value: string, onChange: (value: string) => void }) {
  return (
    <label className="flex flex-wrap items-center gap-2">Skill
      <select className={select} value={value} onChange={event => onChange(event.target.value)}>
        <option value="">All skills</option>
        {skills.map(skill => <option key={skill} value={skill}>{skillNames[skill]}</option>)}
      </select>
    </label>
  )
}

function Accuracy({ groups }: { groups: Insights['groups'] }) {
  return (
    <div className="grid gap-3">
      {groups.map(({ choices, correct, total, percent }) => (
        <div key={choices}>
          <div className="flex flex-wrap justify-between gap-x-3">
            <span>{choices} choices · {correct} of {total} correct</span>
            <span className="font-semibold">{percent === null ? 'Insufficient evidence' : percent + '%'}</span>
          </div>
          {percent !== null && (
            <div className="mt-2 h-3 overflow-hidden rounded-full border border-line bg-sage" aria-hidden>
              <div className="h-full bg-primary" style={{ width: percent + '%' }} />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function Result({ entry }: { entry: Insights['history'][number] }) {
  return (
    <span>
      {entry.kind}{entry.kind !== 'Skipped' && ' · ' + entry.outcome}
      {entry.retry && entry.kind !== 'Retry' && ' · retry'}
      {entry.support.length > 0 && ' · ' + entry.support.join(', ')}
    </span>
  )
}

function Matrix({ data, sample }: { data: Insights, sample: boolean }) {
  const { keepPicture, preferences } = useLearnerStore()
  const [filter, setFilter] = useState('')
  return (
    <section className={panel}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={heading}>Word evidence</h2>
        <SkillFilter value={filter} onChange={setFilter} />
      </div>
      <p className="text-muted">Recognition means a correct independent word match on at least one item.
        Open a word for its last check and a practice idea.</p>
      <div className="overflow-x-auto">
        <table role="table" aria-label="Word evidence" className="w-full text-left text-base max-md:block">
          <thead role="rowgroup" className="bg-canvas max-md:sr-only">
            <tr role="row">{['Word and skill', 'Picture support', 'Independent', 'Recognition'].map(label =>
              <th key={label} role="columnheader" scope="col" className="p-3 font-semibold">{label}</th>)}</tr>
          </thead>
          <tbody role="rowgroup" className="max-md:block">
            {data.matrix.filter(row => !filter || row.skill === filter).map(row => (
              <tr key={row.skill + row.word} role="row"
                className="border-t border-line align-top max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:py-3">
                <th role="rowheader" scope="row" className="p-2 font-normal max-md:col-span-2 max-md:p-0">
                  <details>
                    <summary className="flex min-h-(--target-size) cursor-pointer items-center gap-2 rounded-control px-1 hover:bg-sage">
                      <ChevronDown aria-hidden size={18} className="shrink-0" />
                      <span><strong className="text-lg">{row.word}</strong><br />{skillNames[row.skill]}</span>
                    </summary>
                    <div className="grid gap-2 py-3">
                      <p>{row.reason}</p>
                      <p><strong>Last check</strong> {row.last ? <Result entry={row.last} /> : 'None yet'}</p>
                      {row.last && <p>{row.last.prompt} {row.last.selected && '· Chose ' + row.last.selected}</p>}
                      <p><strong>Practice idea</strong> {row.next}</p>
                      {!sample && <>
                        <Checkbox label={'Keep pictures for ' + row.word} checked={preferences.keepPictures.includes(row.word)}
                          onChange={keep => keepPicture(row.word, keep)} />
                        <ActionLink to={'/learn/study?word=' + row.word}>Choose practice support</ActionLink>
                      </>}
                    </div>
                  </details>
                </th>
                <td role="cell" className="md:p-3">
                  <span aria-hidden className="block font-semibold md:hidden">Picture support</span>
                  <span className="capitalize">{row.support}</span>
                </td>
                <td role="cell" className="md:p-3">
                  <span aria-hidden className="block font-semibold md:hidden">Independent</span>
                  {row.groups.filter(group => group.total > 0).map(group =>
                    <p key={group.choices}>{group.correct} of {group.total} correct<br />{group.choices} choices</p>)}
                  {row.groups.every(group => group.total === 0) && '0 attempts'}
                </td>
                <td role="cell" className="max-md:col-span-2 md:p-3">
                  <span aria-hidden className="block font-semibold md:hidden">Recognition</span>
                  {row.recognition === null ? '—' : row.recognition ? 'Demonstrated' : 'Not yet observed'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export function Overview({ data, sample }: { data: Insights, sample: boolean }) {
  return (
    <>
      <section className={panel}>
        <h2 className={heading}>This tab session</h2>
        <p>{data.lessons.explored.length} lesson activities explored · {data.lessons.supported} supported responses · {data.lessons.skipped} lesson skips</p>
        <div className="grid gap-2 rounded-control bg-sage p-4">
          <h3 className="font-semibold">Suggested next step · {data.next.label}</h3>
          <p>{data.next.why}</p>
          <div><ActionLink to={data.next.to}>Open activity</ActionLink></div>
        </div>
        <h3 className="text-xl font-semibold">Reading checks</h3>
        <p>{data.supported} supported or practice responses · {data.lessons.entries.filter(entry =>
          entry.independent && entry.stage === 'transfer').length} independent transfer responses</p>
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            ['Activities completed', data.completed + ' / ' + data.available],
            ['Words explored', data.explored], ['Independent checks', data.independent], ['Skipped only', data.skipped],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse justify-end gap-1">
              <dt className="text-base text-muted">{label}</dt>
              <dd className="font-serif text-4xl tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="border-t border-line pt-4">
          <h3 className="mb-3 text-xl font-semibold">Written scene choices by set size</h3>
          <Accuracy groups={data.groups} />
        </div>
        <p className="text-base text-muted">Each answered check counts once toward completion. Accuracy uses first
          responses without assistance. Percentages appear after {minimumResponses} independent answers per choice count.</p>
        {!data.history.length && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-control bg-sage p-4">
            <p>Start a written check to collect reading evidence.</p>
            <ActionLink to="/learn/check">Reading Lab</ActionLink>
          </div>
        )}
      </section>
      <section className={panel}>
        <h2 className={heading}>Study support by word and skill</h2>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {data.distribution.map(({ label, count }) => <div key={label}>
            <dt className="capitalize">{label}</dt><dd className="text-2xl font-semibold">{count}</dd>
          </div>)}
        </dl>
      </section>
      <Matrix data={data} sample={sample} />
    </>
  )
}

export function Skills({ data }: { data: Insights }) {
  return (
    <section className={panel}>
      <h2 className={heading}>Written checks by skill</h2>
      <p className="text-muted">Independent answers only. Each choice count needs {minimumResponses} responses for a percentage.</p>
      {data.skills.map(({ skill, groups, contrasts, suggestion, coaching }) => (
        <article key={skill} className="grid gap-4 border-t border-line pt-4">
          <h3 className="text-xl font-semibold">{skillNames[skill]}</h3>
          <Accuracy groups={groups} />
          {contrasts.length > 0 && (
            <ul className="grid gap-1 text-base">
              {contrasts.map((entry, index) => (
                <li key={index}>“{entry.prompt}” · Chose {entry.selected} ({entry.choices} choices · 1 of {entry.denominator} independent responses)</li>
              ))}
            </ul>
          )}
          {suggestion ? (
            <div className="rounded-control bg-sage p-4">
              <h4 className="font-semibold">Instructional suggestion</h4>
              {coaching.length ? <ol className="list-decimal space-y-2 pl-6">
                {coaching.map(step => <li key={step}>{step}</li>)}
              </ol> : <p>{suggestion}</p>}
            </div>
          ) : <p className="text-muted">More examples needed for an instructional suggestion.</p>}
        </article>
      ))}
    </section>
  )
}

export function History({ data }: { data: Insights }) {
  const [skill, setSkill] = useState('')
  const [kind, setKind] = useState('')
  const entries = data.history.filter(entry => (!skill || entry.skill === skill)
    && (!kind || (kind === 'Retry' ? entry.retry : entry.kind === kind)))
  return (
    <section className={panel}>
      <h2 className={heading}>Recent reading checks</h2>
      <div className="flex flex-wrap gap-4">
        <SkillFilter value={skill} onChange={setSkill} />
        <label className="flex items-center gap-2">Response
          <select className={select} value={kind} onChange={event => setKind(event.target.value)}>
            <option value="">All responses</option>
            {['Independent', 'Supported', 'Practice', 'Retry', 'Skipped'].map(value =>
              <option key={value}>{value}</option>)}
          </select>
        </label>
      </div>
      <p role="status" className="text-muted">
        {!data.history.length ? 'No recorded attempts yet.' : !entries.length ? 'No attempts match these filters.'
          : entries.length + ' recorded attempts · newest first'}
      </p>
      <ol>
        {entries.map((entry, index) => (
          <li key={index} className="grid gap-2 border-t border-line py-4 sm:grid-cols-2">
            <div>
              <p className="font-semibold">{entry.prompt}</p>
              <p className="text-base text-muted">{skillNames[entry.skill]} · {entry.choices} choices</p>
            </div>
            <div>
              <Result entry={entry} />
              {entry.selected && <p className="text-base text-muted">Chose {entry.selected}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function Lessons({ data }: { data: Insights }) {
  const { lessons } = data
  return (
    <section className={panel}>
      <h2 className={heading}>Lesson evidence</h2>
      <p>Current tab · {lessons.explored.length} activities explored. {lessons.supported} supported responses,
        {' '}{lessons.skipped} skips, {lessons.retries} {lessons.retries === 1 ? 'retry' : 'retries'} and {lessons.replays} sound replays.</p>
      {lessons.words.length > 0 && <p>Words explored · {lessons.words.join(', ')}</p>}
      {['Check', 'Transfer'].map(stage => {
        const groups = lessons.groups.filter(group => group.stage === stage)
        return (
          <section key={stage} className="grid gap-2 border-t border-line pt-3">
            <h3 className="text-xl font-semibold">{stage === 'Check' ? 'Independent checks' : 'Independent transfer'}</h3>
            {!groups.length && <p>Not yet observed</p>}
            {groups.map(group => (
              <div key={group.skill + group.format} className="grid gap-1 rounded-control bg-canvas p-3 sm:grid-cols-2">
                <div><strong>{lessonNames[group.skill]}</strong><p>{group.format}</p></div>
                <div>{group.correct} of {group.total} correct
                  {group.total < minimumResponses && <p className="text-muted">Too few examples for a pattern</p>}
                </div>
              </div>
            ))}
          </section>
        )
      })}
      <h3 className="text-xl font-semibold">Lesson responses</h3>
      {lessons.entries.map((entry, index) => (
        <article key={index} className="grid gap-1 border-t border-line pt-3">
          <p className="font-semibold">{lessonNames[entry.skill]} · {entry.target}</p>
          <p>{entry.stage} · {entry.format} · {entry.independent ? 'Independent' : entry.outcome === 'skip'
            ? 'Skipped' : entry.retry ? 'Retry' : 'Supported practice'}</p>
          {entry.response && <p>Chose {entry.response} · {entry.outcome}</p>}
          {entry.assistance.length > 0 && <p>Help · {entry.assistance.join(', ')}</p>}
          {entry.novelty && <p>{entry.novelty}</p>}
        </article>
      ))}
      <p className="text-muted">Discuss which supports helped and which activity the learner would like to revisit.</p>
    </section>
  )
}
