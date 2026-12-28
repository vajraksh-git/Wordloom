import { inflect, type Form } from './morphology'

interface Token {
  root: string
  text: string
  form?: Form
}

interface Sentence {
  tokens: readonly Token[]
  selected: number
}

export interface Workshop extends Sentence {
  history: readonly Sentence[]
}

export const emptyWorkshop: Workshop = { tokens: [], selected: -1, history: [] }

export type Edit =
  | { type: 'select', index: number }
  | { type: 'add' | 'replace', text: string }
  | { type: 'inflect', form: Form }
  | { type: 'move', offset: -1 | 1 }
  | { type: 'remove' | 'undo' | 'clear' }

export function editSentence(state: Workshop, edit: Edit): Workshop {
  const { history, selected, tokens } = state
  const token = tokens[selected]
  const next = [...tokens]
  let index = selected
  switch (edit.type) {
    case 'select':
      return tokens[edit.index] ? { ...state, selected: edit.index } : state
    case 'undo':
      return history.length ? { ...history.at(-1)!, history: history.slice(0, -1) } : state
    case 'clear':
      next.length = 0
      index = -1
      break
    case 'add':
    case 'replace': {
      const text = edit.text.trim()
      if (!text || (edit.type === 'replace' && !token)) return state
      if (edit.type === 'add') index = tokens.length
      next[index] = { root: text, text }
      break
    }
    case 'inflect': {
      if (!token) return state
      const text = inflect(token.root, edit.form)
      if (!text || text === token.text) return state
      next[index] = { root: token.root, text, form: edit.form }
      break
    }
    case 'move':
      index += edit.offset
      if (!token || !tokens[index]) return state
      next.splice(selected, 1)
      next.splice(index, 0, token)
      break
    case 'remove':
      if (!token) return state
      next.splice(selected, 1)
      index = Math.min(selected, next.length - 1)
      break
  }
  return { tokens: next, selected: index, history: [...history.slice(-49), { tokens, selected }] }
}
