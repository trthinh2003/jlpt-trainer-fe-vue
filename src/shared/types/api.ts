export { CardType, JlptLevel, ReviewGrade } from '@/shared/api/schema'
export type {
  DueCardDto as DueCard, GrammarPointDto as GrammarPoint, KanjiDto as Kanji, SubmitReviewResult,
} from '@/shared/api/schema'

export interface PagedResult<T> {
  items: T[]
  totalCount: number
  pageNumber: number
  pageSize: number
  totalPages: number
}

/** Replaces the type of some fields. A field the API no longer has is an error. */
export type Narrow<T, K extends { [P in keyof K]: P extends keyof T ? T[P] : never }> = Omit<T, keyof K> & K
