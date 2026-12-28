import { inflect, type Form } from './learning/morphology'
import { vocabulary } from './vocabulary'

export function replaceForm(draft: string, start: number, root: string, form: Form) {
  const text = inflect(root, form)
  if (!text || !messageWords(draft).some(token => token.start === start && token.text === root)) return draft
  return draft.slice(0, start) + text + draft.slice(start + root.length)
}

export function suggestions(draft: string) {
  const prefix = draft.match(/[a-z]+$/i)?.[0]?.toLowerCase()
  if (!prefix) return []
  return vocabulary.map(word => word.label).filter(label =>
    label.toLowerCase().startsWith(prefix) && label.length > prefix.length).slice(0, 3)
}

export function appendWord(draft: string, word: string): string {
  return draft + (draft && !/\s$/.test(draft) ? ' ' : '') + word
}

export function messageWords(draft: string) {
  return Array.from(draft.matchAll(/\S+/g), match => ({ text: match[0], start: match.index }))
}

export function removeWord(draft: string, start: number): string {
  const word = messageWords(draft).find(token => token.start === start)
  if (!word) return draft
  const before = draft.slice(0, start)
  const after = draft.slice(start + word.text.length)
  if (/^\s/.test(after)) return before + after.slice(1)
  return before.replace(/\s$/, '') + after
}
