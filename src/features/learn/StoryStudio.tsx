import { useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import type { Scene } from '@/domain/learning/stories'
import { useLearnerStore } from '@/state/learnerStore'
import { DecodingPlayer } from '../learning/DecodingPlayer'
import { SymbolImage } from '../learning/Scene'
import { PictureButton, Playback } from '../learning/WordCard'

export function Illustration({ scene }: { scene: Scene }) {
  return (
    <div role="img" aria-label={scene.description} className="relative aspect-[24/11] overflow-hidden rounded-panel">
      <img className="w-full" alt="" src={'/learning/' + scene.art + '.svg'} />
      {['pond', 'concert'].includes(scene.art) &&
        <SymbolImage word="frog" className="absolute bottom-[25%] left-[21%] w-1/4" />}
      {['splash', 'concert'].includes(scene.art) &&
        <SymbolImage word="duck" className="absolute bottom-[28%] left-[57%] w-1/4 -scale-x-100" />}
    </div>
  )
}

export function StoryScene({ scene, id }: { scene: Scene, id: string }) {
  const { instruct, preferences } = useLearnerStore()
  const [shown, setShown] = useState(true)
  const restore = preferences.showPictures || preferences.keepPictures.includes(scene.word)
  const [help, setHelp] = useState<string>()
  const [params] = useSearchParams()
  const focus = params.get('word')
  function explore(word: string) {
    setHelp(help === word ? undefined : word)
    if (help !== word) instruct(id, { kind: 'wordHelp' })
  }
  function highlight(text: string) {
    return text.split(/([a-z]+)/i).map((part, index) => part.toLowerCase() === focus
      ? <button key={index} className="min-h-(--target-size) min-w-(--target-size) bg-ochre font-semibold underline"
        aria-expanded={help === focus} onClick={() => explore(focus)}>{part}</button> : part)
  }
  const [start, end] = scene.text.split(scene.word)
  const punctuation = end?.match(/^[.,!?]/)?.[0] ?? ''
  return (
    <div className="grid items-center gap-6 md:grid-cols-2">
      <div className="aspect-[24/11] rounded-panel bg-sage">{(shown || restore) && <Illustration scene={scene} />}</div>
      <div className="grid gap-4">
        <p className="text-2xl leading-relaxed sm:text-3xl">{highlight(start ?? '')}
          <span className="whitespace-nowrap"><button className="min-h-(--target-size) min-w-(--target-size) font-semibold underline decoration-primary underline-offset-4"
            aria-expanded={help === scene.word} onClick={() => explore(scene.word)}>{scene.word}</button>{punctuation}</span>{highlight(end?.slice(punctuation.length) ?? '')}
        </p>
        {help && <div className="grid gap-2 rounded-control bg-ochre p-3">
          {help === scene.word && <p>{scene.word} · {scene.meaning}</p>}
          <DecodingPlayer key={help} word={help} />
        </div>}
        <div className="flex flex-wrap gap-2">
          <Playback text={scene.text} label="Hear page" onPlay={() => instruct(id, { kind: 'narrate' })} />
          <PictureButton shown={shown} forced={restore} onClick={() => setShown(!shown)} />
        </div>
      </div>
    </div>
  )
}
