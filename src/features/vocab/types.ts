import type { JlptLevel } from '@/shared/types/api'

export type { CreateVocabCommand as CreateVocabRequest, UpdateVocabContentRequest, VocabDto as Vocab } from '@/shared/api/schema'

export interface GetVocabListParams {
  level?: JlptLevel | null
  search?: string
  pageNumber?: number
  pageSize?: number
}
