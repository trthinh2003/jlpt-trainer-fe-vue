import { reviewApi } from '@/features/review/api/review.api'
import { vocabApi } from '@/features/vocab/api/vocab.api'
import { ApiError } from '@/shared/api/http'
import { CardType, type JlptLevel } from '@/shared/types/api'
import { shuffle } from '../../shared/battle'
import { bedSize, type Word } from './garden'

const pageSize = 20
const pages = 4

/** The catalog is sorted by word, so a few random pages mix better than one long page. */
export async function gather(level: JlptLevel, signal: AbortSignal): Promise<{ due: Word[]; others: Word[] }> {
  const [cards, { totalCount }] = await Promise.all([
    reviewApi.getDue({ cardType: CardType.Vocab, level, maxCards: bedSize }, signal),
    vocabApi.getList({ level, pageSize: 1 }, signal),
  ])
  const numbers = shuffle(Array.from({ length: Math.ceil(totalCount / pageSize) }, (_, i) => i + 1), Math.random).slice(0, pages)
  const [due, lists] = await Promise.all([
    Promise.all(cards.map(card => vocabApi.getById(card.referenceId, signal).catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 404) return null
      throw error
    }))),
    Promise.all(numbers.map(pageNumber => vocabApi.getList({ level, pageNumber, pageSize }, signal))),
  ])
  return { due: due.filter(word => word !== null), others: lists.flatMap(list => list.items) }
}
