import { tr } from '@/shared/i18n'
import { CardType, JlptLevel } from '@/shared/types/api'

export type { StudyCardItem } from '@/shared/api/schema'

export const cardTypeLabels: Record<CardType, string> = {
  get [CardType.Vocab]() { return tr('Từ vựng') },
  [CardType.Kanji]: 'Kanji',
  get [CardType.Grammar]() { return tr('Ngữ pháp') },
}

export const reviewCardTypes = [CardType.Vocab, CardType.Kanji, CardType.Grammar]
export const reviewLevels = [JlptLevel.N5, JlptLevel.N4, JlptLevel.N3, JlptLevel.N2, JlptLevel.N1]

export interface StudyCardFilters {
  pageNumber: number
  pageSize: number
  cardType?: CardType
  level?: JlptLevel
  due?: boolean
  search?: string
}
