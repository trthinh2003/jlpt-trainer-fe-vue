import { request } from '@/shared/api/http'
import type { PathProgressDto, SavePathProgressRequest } from '@/shared/api/schema'
import type { JlptLevel } from '@/shared/types/api'

interface Options {
  handleUnauthorized: boolean
}

export const progressApi = {
  /** The level studied last comes first. */
  load(options: Options): Promise<PathProgressDto[]> {
    return request('/path-progress', options)
  },
  /** The server keeps the further copy of each lesson, so sending twice is safe. */
  save(level: JlptLevel, progress: SavePathProgressRequest, options: Options): Promise<void> {
    // Kept alive so the last answer still leaves with a closing page.
    return request(`/path-progress/${level}`, { method: 'PUT', body: JSON.stringify(progress), keepalive: true, ...options })
  },
}
