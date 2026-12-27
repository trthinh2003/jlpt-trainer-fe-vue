import { tr } from '@/shared/i18n'
import { CardType, type JlptLevel } from '@/shared/types/api'

export type CatalogKind = 'vocab' | 'kanji' | 'grammar'

export const catalog = {
  vocab: { path: '/vocabs', get label() { return tr('Từ vựng') }, route: 'vocabs', template: 'vocab_import_template.xlsx', cardType: CardType.Vocab },
  kanji: { path: '/kanjis', label: 'Kanji', route: 'kanjis', template: 'kanji_import_template.xlsx', cardType: CardType.Kanji },
  grammar: { path: '/grammarpoints', get label() { return tr('Ngữ pháp') }, route: 'grammar', template: 'grammar_point_import_template.xlsx', cardType: CardType.Grammar },
} as const

interface CatalogImportSummary {
  totalRows: number
  skippedDuplicateCount: number
  errors: { rowNumber: number; message: string }[]
}

export interface CatalogImportPreview extends CatalogImportSummary {
  readyCount: number
}

export interface CatalogImportResult extends CatalogImportSummary {
  successCount: number
}

export interface CatalogBrowseItem {
  id: string
  title: string
  level: JlptLevel
  content: CatalogContent
  detail?: string
}

export type CatalogContent =
  | { kind: 'kanji'; meaning: string; onYomi: string; kunYomi: string }
  | { kind: 'grammar'; meaning: string; exampleSentence: string | null; exampleSentenceMeaning: string | null }
