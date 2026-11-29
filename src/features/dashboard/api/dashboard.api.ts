import { request } from '@/shared/api/http'
import type { CardType, JlptLevel } from '@/shared/types/api'
import type { HeatmapEntry, ProgressStats, StudyRecommendation } from '../types'

export const dashboardApi = {
  getHeatmap(days: number, signal: AbortSignal): Promise<HeatmapEntry[]> {
    return request(`/dashboard/heatmap?days=${days}`, { signal })
  },
  getProgress(signal: AbortSignal): Promise<ProgressStats> {
    return request('/dashboard/progress', { signal })
  },
  offerRecommendations(cardType: CardType, level: JlptLevel, signal: AbortSignal): Promise<StudyRecommendation[]> {
    return request('/dashboard/study-recommendations', {
      method: 'POST', body: JSON.stringify({ cardType, level }), signal,
    })
  },
}
