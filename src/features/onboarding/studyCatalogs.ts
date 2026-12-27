import { tr } from '@/shared/i18n'
import type { JlptLevel } from '@/shared/types/api'
import type { PlacementCatalogRoute, PlacementStudySkill } from './types'

export const placementCatalogs = {
  vocabs: { get title() { return tr('Từ vựng') }, get label() { return tr('từ vựng') } },
  kanjis: { title: 'Kanji', label: 'Kanji' },
  grammar: { get title() { return tr('Ngữ pháp') }, get label() { return tr('ngữ pháp') } },
} as const satisfies Record<PlacementCatalogRoute, { title: string; label: string }>

export const catalogRouteBySkill = {
  word: 'vocabs',
  kanji: 'kanjis',
  sentence: 'grammar',
} as const satisfies Record<PlacementStudySkill, PlacementCatalogRoute>

export function placementCatalogLocation(route: PlacementCatalogRoute, level?: JlptLevel) {
  return { name: route, query: level ? { level: String(level) } : undefined }
}
