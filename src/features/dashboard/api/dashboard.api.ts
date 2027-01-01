import { request } from '@/shared/api/http'
import type { OfferStudyRecommendationsRequest } from '@/shared/api/schema'
import type { CardType, JlptLevel } from '@/shared/types/api'
import type { HeatmapEntry, ProgressStats, StudyRecommendation } from '../types'

export const dashboardApi = {
  getHeatmap(days: number, signal: AbortSignal): Promise<HeatmapEntry[]> {
    return request(`/dashboard/heatmap?days=${days}`, { signal })
  },
  getProgress(signal: AbortSignal): Promise<ProgressStats> {
    return request('/dashboard/progress', { signal })
  },
  /** Counts today as a study day. Sending the same bed again changes nothing. */
  recordGarden(id: string): Promise<void> {
    return request(`/dashboard/garden-plays/${id}`, { method: 'PUT' })
  },
  /** The same for a night at the food stall. */
  recordStall(id: string): Promise<void> {
    return request(`/dashboard/stall-plays/${id}`, { method: 'PUT' })
  },
  /** The same for a finished conversation, on the day it ended. */
  recordTalk(id: string, secondsAgo: number): Promise<void> {
    return request(`/dashboard/talk-plays/${id}?secondsAgo=${secondsAgo}`, { method: 'PUT' })
  },
  offerRecommendations(cardType: CardType, level: JlptLevel, signal: AbortSignal): Promise<StudyRecommendation[]> {
    return request('/dashboard/study-recommendations', {
      method: 'POST', body: JSON.stringify({ cardType, level } satisfies OfferStudyRecommendationsRequest), signal,
    })
  },
}
