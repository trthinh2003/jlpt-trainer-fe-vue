import type { CardType, JlptLevel } from '@/shared/types/api'

export interface MockTestQuestion {
  word: string
  reading: string
  choices: string[]
}

export interface MockTestAttempt {
  id: string
  cardType: CardType
  level: JlptLevel
  expiresAt: string
  serverTime: string
  resultId: string | null
  questions: MockTestQuestion[]
}

export interface MockTestSummary {
  id: string
  cardType: CardType
  level: JlptLevel
  totalQuestions: number
  correctAnswers: number
  scorePercentage: number
  takenAt: string
}

export interface MockTestReview extends MockTestSummary {
  questions: (MockTestQuestion & {
    selectedChoiceIndex: number | null
    correctChoiceIndex: number
    reviewReferenceId: string | null
  })[] | null
}
