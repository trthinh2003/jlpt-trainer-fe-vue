import { request } from '@/shared/api/http'
import type { PagedMockTestHistoryResult, StartMockTestAttemptCommand, SubmitAttemptRequest } from '@/shared/api/schema'
import type { CardType, JlptLevel } from '@/shared/types/api'
import type { MockTestAttempt, MockTestReview } from '../types'

const path = '/mocktests'

export const mockTestApi = {
  start(cardType: CardType, level: JlptLevel, questionCount: number, signal: AbortSignal): Promise<MockTestAttempt> {
    return request(`${path}/attempts`, {
      method: 'POST', body: JSON.stringify({ cardType, level, questionCount } satisfies StartMockTestAttemptCommand), signal,
    })
  },
  getAttempt(id: string, signal: AbortSignal): Promise<MockTestAttempt> {
    return request(`${path}/attempts/${encodeURIComponent(id)}`, { signal })
  },
  submit(id: string, selectedChoices: (number | null)[], signal: AbortSignal): Promise<string> {
    return request(`${path}/attempts/${encodeURIComponent(id)}/submit`, {
      method: 'POST', body: JSON.stringify({ selectedChoices } satisfies SubmitAttemptRequest), signal,
    })
  },
  getHistory(page: number, signal: AbortSignal): Promise<PagedMockTestHistoryResult> {
    return request(`${path}/history?pageNumber=${page}&pageSize=10`, { signal })
  },
  getReview(id: string, signal: AbortSignal): Promise<MockTestReview> {
    return request(`${path}/${encodeURIComponent(id)}`, { signal })
  },
  getPdf(id: string, signal: AbortSignal): Promise<Blob> {
    return request(`${path}/${encodeURIComponent(id)}/pdf`, { signal }, (response) => response.blob())
  },
}
