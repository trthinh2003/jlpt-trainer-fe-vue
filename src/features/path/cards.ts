import { catalogApi } from '@/features/catalog/api/catalog.api'
import { reviewSelectionLimit } from '@/features/catalog/composables/useCatalogReview'
import { reviewApi } from '@/features/review/api/review.api'
import { vocabApi } from '@/features/vocab/api/vocab.api'
import type { PagedResult } from '@/shared/types/api'
import { CardType, type JlptLevel } from '@/shared/types/api'
import type { Content, Point, Word } from './content/kit'

export interface StudyCard {
  type: CardType
  text: string
  reading?: string
  /** Words are unique across levels, so they are found without it. */
  level?: JlptLevel | ''
}

export const wordCard = ([text, reading]: Word): StudyCard => ({ type: CardType.Vocab, text, reading })
export const kanjiCard = (text: string, level: JlptLevel): StudyCard => ({ type: CardType.Kanji, text, level })
export const grammarCards = ({ card = [], cardLevel }: Point, level: JlptLevel): StudyCard[] =>
  [card].flat().map(text => ({ type: CardType.Grammar, text, level: cardLevel ?? level }))

export const lessonCards = ({ words = [], kanji = [], points = [] }: Content, level: JlptLevel): StudyCard[] => [
  ...words.map(wordCard),
  ...kanji.map(([character]) => kanjiCard(character, level)),
  ...points.flatMap(point => grammarCards(point, level)),
]

async function search<T extends { id: string }>(load: (page: number) => Promise<PagedResult<T>>, matches: (item: T) => boolean) {
  for (let page = 1; ; page++) {
    const { items, totalPages } = await load(page)
    const found = items.find(matches)
    if (found || !(page < totalPages)) return found?.id
  }
}

// Catalog IDs vary by environment, so each card is looked up and must match exactly.
function find({ type, text, reading, level = '' }: StudyCard) {
  if (type === CardType.Vocab) {
    return search(pageNumber => vocabApi.getList({ search: text, pageNumber, pageSize: 100 }),
      item => item.word === text && item.reading === reading)
  }
  return search(page => catalogApi.getList(type === CardType.Kanji ? 'kanji' : 'grammar', { level, page, pageSize: 100, search: text }),
    item => item.level === level && item.title === text)
}

export interface Addition {
  added: number
  existing: number
  missing: string[]
}

export async function addCards(cards: StudyCard[]): Promise<Addition> {
  const ids = new Map<CardType, string[]>()
  const missing: string[] = []
  const waiting = [...cards]
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let card = waiting.shift(); card; card = waiting.shift()) {
      const id = await find(card)
      if (id) ids.set(card.type, [...ids.get(card.type) ?? [], id])
      else missing.push(card.text)
    }
  }))
  const result: Addition = { added: 0, existing: 0, missing }
  for (const [type, references] of ids) {
    for (let start = 0; start < references.length; start += reviewSelectionLimit) {
      const { addedIds, alreadyAddedIds, missingIds } =
        await reviewApi.addBatch(type, references.slice(start, start + reviewSelectionLimit))
      result.added += addedIds.length
      result.existing += alreadyAddedIds.length
      // Removed from the catalog after the search.
      result.missing.push(...missingIds)
    }
  }
  return result
}
