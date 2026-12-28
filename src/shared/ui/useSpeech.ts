import { createContext, useContext, useLayoutEffect, useRef, useState } from 'react'
import narration from './narration.json'

export function narrationFile(text: string) {
  return Object.hasOwn(narration, text) ? narration[text as keyof typeof narration] : undefined
}

export const Paused = createContext(false)

// The browser speech queue and local clips share one output channel.
let active: { cancel: () => void, priority: boolean } | undefined

export function claimOutput(cancel: () => void, priority = false) {
  if (active?.priority && !priority) return
  active?.cancel()
  const owner = { cancel, priority }
  active = owner
  return () => { if (active === owner) active = undefined }
}

export function useSpeech(fixedText?: string) {
  const paused = useContext(Paused)
  const current = useRef<SpeechSynthesisUtterance | HTMLAudioElement | null>(null)
  const [speaking, setSpeaking] = useState(false)
  const [boundary, setBoundary] = useState<number>()
  const [browserUnavailable, setBrowserUnavailable] = useState(
    () => !window.speechSynthesis || !window.SpeechSynthesisUtterance,
  )
  const [failed, setFailed] = useState<string>()
  const file = fixedText && typeof Audio !== 'undefined' ? narrationFile(fixedText) : undefined
  const unavailable = browserUnavailable && (!file || failed === file)

  useLayoutEffect(() => () => {
    if (current.current) active?.cancel()
  }, [paused, fixedText])

  function stop() {
    if (current.current) active?.cancel()
  }

  function speak(text: string, priority = false) {
    if (unavailable || !text.trim() || current.current || paused) return
    const finish = () => {
      current.current = null
      release?.()
      setSpeaking(false)
      setBoundary(undefined)
    }
    const release = claimOutput(() => {
      const output = current.current
      finish()
      if (output instanceof HTMLAudioElement) {
        output.pause()
        output.removeAttribute('src')
        output.load()
      } else window.speechSynthesis.cancel()
    }, priority)
    if (!release) return
    const fallback = () => {
      if (file) setFailed(file)
      if (browserUnavailable) return finish()
      try {
        const utterance = new SpeechSynthesisUtterance(text)
        utterance.lang = document.documentElement.lang
        const local = window.speechSynthesis.getVoices?.().find(voice =>
          voice.localService && voice.lang.split('-')[0] === utterance.lang.split('-')[0])
        if (local) utterance.voice = local
        current.current = utterance
        setSpeaking(true)
        utterance.onboundary = event => {
          if (current.current === utterance && event.name === 'word' && event.charIndex < text.length) {
            setBoundary(event.charIndex)
          }
        }
        utterance.onend = () => {
          if (current.current === utterance) finish()
        }
        utterance.onerror = () => {
          if (current.current !== utterance) return
          finish()
          setBrowserUnavailable(true)
        }
        window.speechSynthesis.speak(utterance)
      } catch {
        finish()
        setBrowserUnavailable(true)
      }
    }
    if (!file || text !== fixedText) return fallback()
    try {
      const player = new Audio(file)
      current.current = player
      setSpeaking(true)
      player.onended = () => {
        if (current.current === player) finish()
      }
      const onFailure = () => {
        if (current.current !== player) return
        player.pause()
        fallback()
      }
      player.onerror = onFailure
      player.play().catch(onFailure)
    } catch {
      fallback()
    }
  }

  return { speak, stop, speaking, unavailable, boundary }
}
