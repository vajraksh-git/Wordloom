import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { nextItem } from '@/domain/learning/activity'
import { curriculum } from '@/domain/learning/curriculum'
import { isIndependent } from '@/domain/learning/evidence'
import { studyLevel, supportFor, supportLabels } from '@/domain/learning/support'
import type { SupportLevel } from '@/domain/contracts'
import { pathways } from '@/domain/learning/pathways'
import { vocabulary } from '@/domain/vocabulary'
import { useLearnerStore } from '@/state/learnerStore'
import { Button, Checkbox } from '@/shared/ui/Control'
import { Activity } from '../learning/Activity'
import { SymbolImage } from '../learning/Scene'
import { PictureButton, Playback, SupportPreview, WordCard } from '../learning/WordCard'

const words = vocabulary.filter(word => curriculum.some(item => item.targetWordIds[0] === word.id))
const library = [...words, ...vocabulary.filter(word => !words.includes(word))]
const selectStyle = 'min-h-(--target-size) rounded-control border border-muted bg-surface px-3 font-semibold'

function WordPractice({ word, onNext }: { word: string, onNext: () => void }) {
  const [choice, setChoice] = useState<string>()
  const [show, setShow] = useState(false)
  const preferences = useLearnerStore(state => state.preferences)
  const forced = preferences.showPictures || preferences.keepPictures.includes(word)
  const index = library.findIndex(entry => entry.id === word)
  const choices = Array.from({ length: 4 }, (_, offset) => library[(index + offset) % library.length]!)
  const label = library[index]!.label
  return (
    <section className="grid gap-4">
      <h2 className="text-2xl font-semibold">Practice · Find the picture for {label}</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {choices.sort((a, b) => a.id.localeCompare(b.id)).map(entry => (
          <button key={entry.id} aria-label={entry.label} aria-pressed={choice === entry.id}
            onClick={() => setChoice(entry.id)}
            className="grid min-h-(--tile-size) place-items-center rounded-panel border border-line bg-surface p-4 hover:bg-sage aria-pressed:bg-sage">
            <SymbolImage word={entry.id} className="size-24" />
          </button>
        ))}
      </div>
      <p role="status">{choice && (choice === word ? 'That matches.' : 'Try another picture or show the word card.')}</p>
      {(show || forced) && <WordCard word={word} level={0} />}
      <div className="flex flex-wrap gap-2">
        <Button onClick={onNext}>Next word</Button>
        <PictureButton shown={show} forced={forced} onClick={() => setShow(!show)} />
        <Playback text={label} label="Hear word" />
      </div>
    </section>
  )
}

export function StudyPage() {
  const { learning, preferences, pinSupport, explore, keepPicture, setPreference } = useLearnerStore()
  const [params] = useSearchParams()
  const [word, setWord] = useState(library.find(entry => entry.id === params.get('word'))?.id ?? 'cat')
  useEffect(() => explore(word), [word, explore])
  const [mode, setMode] = useState<'study' | 'practice' | 'check'>('study')
  const [show, setShow] = useState(false)
  const [retry, setRetry] = useState(0)
  const [item, setItem] = useState(() => nextItem(word, learning.events))
  const support = supportFor(learning, word, item?.skill ?? 'wordRecognition')
  const baseLevel = studyLevel(support, word, preferences)
  const level = show ? 0 : baseLevel
  const pinnedSupport = preferences.practiceLevels[word]
  const keep = preferences.keepPictures.includes(word)
  const forced = keep || preferences.showPictures
  const evidence = learning.events.filter(event => isIndependent(event) && event.skill === item?.skill
    && event.targetWordIds.includes(word) && event.choiceCount === item.options.length)
  const next = library[(library.findIndex(entry => entry.id === word) + 1) % library.length]!

  function study(id: string) {
    setWord(id)
    setItem(nextItem(id, learning.events))
    setMode('study')
    setShow(false)
  }

  const practiceItem = curriculum.find(entry => entry !== item && entry.targetWordIds[0] === word && entry.skill === item?.skill)
  const checkLabel = learning.events.some(event => event.itemId === item?.id && event.mode === 'check')
    ? 'Retry check' : 'Independent check'
  return (
    <section className="grid gap-6">
      {mode === 'study' ? (
        <div className="grid items-center gap-6 md:grid-cols-2 lg:gap-12">
          <WordCard word={word} level={level} />
          <div className="grid gap-4">
            <h2 className="text-2xl font-semibold">Look at the word.</h2>
            <div className="flex flex-wrap gap-2">
              <Playback key={word} text={library.find(entry => entry.id === word)!.label} label="Hear word" />
              {(baseLevel > 0 || forced) && <PictureButton shown={show} forced={forced} onClick={() => setShow(!show)} />}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setMode('practice')}>Practice</Button>
              {item && <Button variant="secondary" onClick={() => setMode('check')}>{checkLabel}</Button>}
              <Button variant="secondary" onClick={() => study(next.id)}>Next word</Button>
            </div>
            <details>
              <summary className="min-h-(--target-size) cursor-pointer py-2 font-semibold">Word and picture options</summary>
              <div className="grid gap-3">
                <label className="flex flex-wrap items-center gap-2">Word
                  <select className={selectStyle} value={word} onChange={event => study(event.target.value)}>
                    {library.map(entry => <option key={entry.id} value={entry.id}>{entry.label}</option>)}
                  </select>
                </label>
                <Checkbox label="Show pictures" checked={preferences.showPictures}
                  onChange={enabled => setPreference('showPictures', enabled)} />
                <Checkbox label={'Keep pictures for ' + word} checked={keep}
                  onChange={enabled => keepPicture(word, enabled)} />
                <label className="flex flex-wrap items-center gap-2">
                  Study and practice support
                  <select className={selectStyle} value={pinnedSupport ?? 'auto'} onChange={event => {
                    const value = event.target.value
                    pinSupport(word, value === 'auto' ? undefined : Number(value) as SupportLevel)
                    setShow(false)
                  }}>
                    <option value="auto">Automatic</option>
                    {supportLabels.map((label, index) => <option key={label} value={index}>{label}</option>)}
                  </select>
                </label>
                {item && !preferences.guided && (
                  <div className="grid gap-1 border-l-4 border-sage pl-4">
                    <p className="font-semibold">Independent checks · {item.options.length} choices</p>
                    <p>{evidence.length ? evidence.filter(event => event.outcome === 'correct').length + ' correct of ' + evidence.length : 'No independent responses yet'}</p>
                    {support.explanation && <p className="text-muted">{support.explanation}</p>}
                    {support.offerMoreSupport && <p>Try keeping pictures on for more support.</p>}
                  </div>
                )}
                <SupportPreview key={word} word={word} />
                <div className="flex flex-wrap gap-3">
                  {[...pathways(word), { to: '/learn/check', label: 'Reading Lab' }].map(path =>
                    <Link key={path.to} to={path.to} className="min-h-(--target-size) py-2 font-semibold underline">{path.label}</Link>)}
                </div>
              </div>
            </details>
          </div>
        </div>
      ) : item ? (
        <Activity key={mode + retry} item={mode === 'practice' && practiceItem ? practiceItem : item} mode={mode}
          onRetry={() => setRetry(retry + 1)}
          nextLabel={mode === 'practice' ? checkLabel : 'Back to study'}
          onNext={() => mode === 'practice' ? setMode('check') : study(word)} />
      ) : <WordPractice key={word} word={word} onNext={() => study(next.id)} />}
      {mode === 'practice' && <div><Button variant="secondary" onClick={() => study(word)}>Return to study</Button></div>}
    </section>
  )
}
