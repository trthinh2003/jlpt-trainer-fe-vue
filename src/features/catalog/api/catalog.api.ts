import { tr } from '@/shared/i18n'
import { request } from '@/shared/api/http'
import type {
  PagedGrammarPointResult, PagedKanjiResult, UpdateGrammarPointContentRequest, UpdateKanjiContentRequest,
} from '@/shared/api/schema'
import type { JlptLevel, PagedResult } from '@/shared/types/api'
import {
  catalog, type CatalogBrowseItem, type CatalogContent, type CatalogImportPreview, type CatalogImportResult, type CatalogKind,
} from '../types'

function uploadWorkbook<T>(path: string, file: File, signal: AbortSignal): Promise<T> {
  const body = new FormData()
  body.append('file', file)
  return request(path, { method: 'POST', body, signal, timeoutMs: 90_000 })
}

export const catalogApi = {
  async getList(
    kind: 'kanji' | 'grammar', filters: { level: JlptLevel | ''; page: number; pageSize: number; search: string },
    signal?: AbortSignal,
  ): Promise<PagedResult<CatalogBrowseItem>> {
    const query = new URLSearchParams({ pageNumber: String(filters.page), pageSize: String(filters.pageSize) })
    if (filters.level !== '') query.set('level', String(filters.level))
    if (filters.search) query.set('search', filters.search)
    const path = `${catalog[kind].path}?${query}`
    if (kind === 'kanji') {
      const result = await request<PagedKanjiResult>(path, { signal })
      const items = result.items.map<CatalogBrowseItem>(({ id, character, onYomi, kunYomi, meaning, strokeCount, level }) => ({
        id, title: character, level, content: { kind, meaning, onYomi, kunYomi },
        detail: tr('{0} nét', [strokeCount]),
      }))
      return { ...result, items }
    }
    const result = await request<PagedGrammarPointResult>(path, { signal })
    const items = result.items.map<CatalogBrowseItem>(({ id, pattern, meaning, level, exampleSentence, exampleSentenceMeaning }) => ({
      id, title: pattern, level,
      content: { kind, meaning, exampleSentence, exampleSentenceMeaning },
    }))
    return { ...result, items }
  },
  updateContent(id: string, { kind, ...content }: CatalogContent, signal: AbortSignal): Promise<void> {
    return request(`${catalog[kind].path}/${encodeURIComponent(id)}/content`, {
      method: 'PUT',
      body: JSON.stringify(content satisfies UpdateKanjiContentRequest | UpdateGrammarPointContentRequest),
      signal,
    })
  },
  getTemplate(kind: CatalogKind, signal: AbortSignal): Promise<Blob> {
    return request(`${catalog[kind].path}/import/template`, { signal }, (response) => response.blob())
  },
  previewImport(kind: CatalogKind, file: File, signal: AbortSignal): Promise<CatalogImportPreview> {
    return uploadWorkbook(`${catalog[kind].path}/import/preview`, file, signal)
  },
  import(kind: CatalogKind, file: File, signal: AbortSignal): Promise<CatalogImportResult> {
    return uploadWorkbook(`${catalog[kind].path}/import`, file, signal)
  },
}
