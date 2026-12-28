export type SupportLevel = 0 | 1 | 2 | 3
export type Skill = 'wordRecognition' | 'spatialRelation' | 'grammar' | 'agentOrder'

export interface Word {
  readonly id: string
  readonly label: string
  readonly symbolPath: string
  readonly category: 'agency' | 'noun' | 'action' | 'spatial' | 'grammar'
}

export interface CheckEvent {
  readonly id: string
  readonly sessionId: string
  readonly itemId: string
  readonly itemVersion: number
  readonly skill: Skill
  readonly targetWordIds: readonly string[]
  readonly mode: 'practice' | 'check'
  readonly outcome: 'correct' | 'incorrect' | 'skip'
  readonly chosenOptionId?: string
  readonly contrast?: string
  readonly choiceCount: number
  readonly optionOrder: readonly string[]
  readonly promptSupport: SupportLevel
  readonly wordHelp?: boolean
  readonly audioUsed: boolean
  readonly hintUsed: boolean
  readonly answerRevealed: boolean
  readonly firstAttempt: boolean
  readonly timestamp: number
}

export interface SupportState {
  readonly level: SupportLevel
  readonly evidenceSinceChange: readonly string[]
  readonly pinned?: SupportLevel
  readonly explanation?: string
  readonly offerMoreSupport?: boolean
}

export interface PicturePreferences {
  showPictures: boolean
  keepPictures: readonly string[]
  practiceLevels: Partial<Record<string, SupportLevel>>
}

export interface Preferences extends PicturePreferences {
  speed: import('./learning/decoding').Speed
  guided: boolean
  highContrast: boolean
  reducedMotion: boolean
  largeText: boolean
}
