import { request } from '@/shared/api/http'
import type { SaveTalkResults, TalkResult } from '@/shared/api/schema'

interface Options {
  handleUnauthorized: boolean
}

export const talksApi = {
  load(options: Options): Promise<TalkResult[]> {
    return request('/talk-results', options)
  },
  /** The server keeps the fewest slips, so sending twice is safe. */
  save(results: TalkResult[], options: Options): Promise<void> {
    // Kept alive so the last conversation still leaves with a closing page.
    return request('/talk-results', { method: 'PUT', body: JSON.stringify({ results } satisfies SaveTalkResults), keepalive: true, ...options })
  },
}
