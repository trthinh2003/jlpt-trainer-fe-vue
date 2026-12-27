import { tr } from '@/shared/i18n'
import { CardType, type GrammarPoint, type JlptLevel, type Kanji } from '@/shared/types/api'

export type {
  CatalogImportPreviewResponse as CatalogImportPreview, CatalogImportResponse as CatalogImportResult,
} from '@/shared/api/schema'

export type CatalogKind = 'vocab' | 'kanji' | 'grammar'

export const catalog = {
  vocab: { path: '/vocabs', get label() { return tr('Từ vựng') }, route: 'vocabs', template: 'vocab_import_template.xlsx', cardType: CardType.Vocab },
  kanji: { path: '/kanjis', label: 'Kanji', route: 'kanjis', template: 'kanji_import_template.xlsx', cardType: CardType.Kanji },
  grammar: { path: '/grammarpoints', get label() { return tr('Ngữ pháp') }, route: 'grammar', template: 'grammar_point_import_template.xlsx', cardType: CardType.Grammar },
} as const

export interface CatalogBrowseItem {
  id: string
  title: string
  level: JlptLevel
  content: CatalogContent
  detail?: string
}

export type CatalogContent =
  | ({ kind: 'kanji' } & Pick<Kanji, 'meaning' | 'onYomi' | 'kunYomi'>)
  | ({ kind: 'grammar' } & Pick<GrammarPoint, 'meaning' | 'exampleSentence' | 'exampleSentenceMeaning'>)
