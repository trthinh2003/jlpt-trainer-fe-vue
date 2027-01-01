import { request } from '@/shared/api/http'
import type { LessonVisibility, VideoLessonItem, VideoLessonPage, VideoLessonPlayback } from '@/shared/api/schema'
import type { JlptLevel } from '@/shared/types/api'

export type VideoLesson = VideoLessonItem

const path = '/video-lessons'

export const videoLessonsApi = {
  list(level: JlptLevel | '', pageNumber: number, signal: AbortSignal): Promise<VideoLessonPage> {
    const query = new URLSearchParams({ pageNumber: String(pageNumber) })
    if (level !== '') query.set('level', String(level))
    return request(`${path}?${query}`, { signal })
  },
  playback(id: string, signal: AbortSignal): Promise<VideoLessonPlayback> {
    return request(`${path}/${encodeURIComponent(id)}/playback`, { signal, cache: 'no-store' })
  },
  publish(
    input: Omit<VideoLesson, 'id' | 'isHidden'>, file: File, signal: AbortSignal, onProgress: (share: number) => void,
  ): Promise<string> {
    const body = new FormData()
    body.set('title', input.title)
    body.set('description', input.description ?? '')
    body.set('level', String(input.level))
    body.set('file', file)
    return request(path, { method: 'POST', body, signal, onProgress, timeoutMs: 240_000 })
  },
  setVisibility(id: string, isHidden: boolean, signal: AbortSignal): Promise<void> {
    return request(`${path}/${encodeURIComponent(id)}/visibility`, { method: 'PUT', body: JSON.stringify({ isHidden } satisfies LessonVisibility), signal })
  },
  unpublish(id: string, signal: AbortSignal): Promise<void> {
    return request(`${path}/${encodeURIComponent(id)}`, { method: 'DELETE', signal })
  },
}
