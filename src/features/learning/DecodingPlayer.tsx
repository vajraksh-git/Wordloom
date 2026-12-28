import { useContext, useLayoutEffect, useRef, useState } from 'react'
import { Play, RotateCcw, Square } from 'lucide-react'
import { cue, decoding, sequence, speeds } from '@/domain/learning/decoding'
import { Button } from '@/shared/ui/Control'
import { claimOutput, narrationFile, Paused } from '@/shared/ui/useSpeech'
import { useLearnerStore } from '@/state/learnerStore'
import { Playback } from './WordCard'

export function DecodingPlayer({ word, picture, primary = true }: {
  word: string, picture?: string | undefined, primary?: boolean
}) {
  const entry = decoding(word)
  const { preferences: { speed }, setPreference } = useLearnerStore()
  const paused = useContext(Paused)
  const [position, setPosition] = useState(-1)
  const [running, setRunning] = useState(false)
  const [failed, setFailed] = useState(false)
  const cancel = useRef<() => void>(undefined)
  const clips = entry ? sequence(entry) : []
  const whole = narrationFile(word)
  const audible = typeof Audio !== 'undefined' && clips.length > 0 && !!whole
  const direct = speed === 'Direct'
  const parts = direct ? [] : entry?.chunks ?? []
  const chunk = parts[position]
  const complete = position === parts.length && position >= 0
  const replay = complete && !running

  function play(single = false) {
    cancel.current?.()
    const start = single && position >= 0 && position < clips.length - 1 ? position + 1 : 0
    let audio: HTMLAudioElement | undefined
    let stopped = false
    let current = start
    const stop = (last = -1) => {
      stopped = true
      if (audio) {
        audio.onended = audio.onerror = audio.onplaying = audio.onwaiting = null
        audio.pause()
        audio.removeAttribute('src')
        audio.load()
      }
      release?.()
      cancel.current = undefined
      setRunning(false)
      setPosition(last)
    }
    const release = claimOutput(() => stop())
    if (!release) return
    cancel.current = () => stop()
    setFailed(false)
    setRunning(true)
    setPosition(-1)

    function advance(index: number) {
      const fail = () => {
        if (stopped || index !== current) return
        stop()
        setFailed(true)
      }
      current = index
      try {
        const wordPlaying = index === clips.length
        const player = new Audio(wordPlaying ? whole : clips[index]!.file)
        audio = player
        player.playbackRate = !wordPlaying && speed === 'Slow' ? 0.8 : 1
        player.onplaying = () => setPosition(index)
        player.onwaiting = () => setPosition(-1)
        player.onerror = fail
        player.onended = () => {
          player.onended = player.onerror = player.onplaying = player.onwaiting = null
          audio = undefined
          if (single) return stop(index)
          if (wordPlaying) return stop(parts.length)
          setPosition(-1)
          advance(index + 1)
        }
        player.play().catch(fail)
      } catch {
        fail()
      }
    }
    advance(start)
  }

  useLayoutEffect(() => {
    setPosition(-1)
    setFailed(false)
    return () => cancel.current?.()
  }, [word, speed, paused])

  return (
    <div className="grid min-w-0 justify-items-center gap-2">
      <div className="flex min-h-20 items-center justify-center gap-3" data-emergence={!!picture}>
        {picture && <img src={picture} alt="" className={'size-20 object-contain transition-transform duration-(--support-duration) ' +
          (position < 0 ? 'scale-100' : 'scale-75')} />}
        <div aria-label={word} data-complete={replay} className={'flex items-center rounded-control px-1 text-4xl font-semibold transition-[transform,background-color,color] duration-(--support-duration) sm:text-5xl ' +
          (complete ? 'bg-primary text-surface' : 'bg-surface') +
          (picture && position < 0 ? ' scale-90' : ' scale-100')}>
          {parts.map(({ print }, index) => (
            <span key={index} data-active={index === position} className={'rounded-control px-0.5 py-1 ' +
              (index === position ? 'bg-primary text-surface underline' : '')}>{print}</span>
          ))}
          {!parts.length && word}
        </div>
      </div>
      {audible && !direct ? (
        <Button variant={primary ? 'primary' : 'secondary'} onClick={() => {
          if (running) cancel.current?.()
          else play()
        }}>
          {running ? <Square aria-hidden /> : replay ? <RotateCcw aria-hidden /> : <Play aria-hidden />}
          {running ? 'Stop listening' : replay ? 'Replay' : 'Listen'}
        </Button>
      ) : <Playback text={word} label="Hear whole word" primary={primary} />}
      {entry && !direct && (failed || !audible) &&
        <p role="status">Sound recordings unavailable for this word</p>}
      {entry && direct && <Button variant="secondary" onClick={() => setPreference('speed', 'Normal')}>Show word parts</Button>}
      {entry && !direct && <details className="text-center">
        <summary className="min-h-(--target-size) cursor-pointer py-2">Sound options</summary>
        <div className="grid justify-items-center gap-2">
          {audible && <Button variant="secondary" disabled={running} onClick={() => play(true)}>Next sound</Button>}
          {audible && <Playback text={word} label="Hear whole word" />}
          {audible && <div className="flex flex-wrap justify-center gap-2">
            {speeds.map(rate => <Button key={rate} variant="secondary" aria-pressed={speed === rate}
              onClick={() => setPreference('speed', rate)}>{rate}</Button>)}
          </div>}
          <details>
            <summary className="min-h-(--target-size) cursor-pointer py-2">Educator cue</summary>
            {chunk ? chunk.print + ' · ' + cue(chunk.sound) : parts.map(part => part.print + ' ' + cue(part.sound)).join(' · ')}
          </details>
        </div>
      </details>}
    </div>
  )
}
