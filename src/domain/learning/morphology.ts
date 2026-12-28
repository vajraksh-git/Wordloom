export const formLabels = {
  past: 'already happened',
  ongoing: 'happening now',
  present: 'what one person or thing does',
  plural: 'more than one',
} as const

export type Form = keyof typeof formLabels

const forms = new Map<string, Partial<Record<Form, string>>>([
  ['jump', { past: 'jumped', ongoing: 'jumping', present: 'jumps' }],
  ['walk', { past: 'walked', ongoing: 'walking', present: 'walks' }],
  ['play', { past: 'played', ongoing: 'playing', present: 'plays' }],
  ['go', { past: 'went', ongoing: 'going', present: 'goes' }],
  ['swim', { past: 'swam', ongoing: 'swimming', present: 'swims' }],
  ['cat', { plural: 'cats' }],
  ['child', { plural: 'children' }],
])

export function inflect(root: string, form: Form): string | undefined {
  return forms.get(root)?.[form]
}
