import { request } from '@/shared/api/http'
import type { BattleDto, Choice, StartBattle } from '@/shared/api/schema'
import type { Narrow } from '@/shared/types/api'
import type { Phase } from './battle'

export type ServerBattle = Narrow<BattleDto, { phase: Exclude<Phase, 'ready'> }>

export function battleApi(signal: AbortSignal) {
  return {
    start: (level: number, dueOnly: boolean, limitSeconds: number | null) => request<ServerBattle>('/battles', {
      method: 'POST', body: JSON.stringify({ level, dueOnly, limitSeconds } satisfies StartBattle), signal,
    }),
    get: (id: string) => request<ServerBattle>('/battles/' + id, { signal }),
    history: (page: number) => request<ServerBattle[]>('/battles?page=' + page, { signal }),
    answer: (id: string, questionId: string, choiceId: number, requestId: string) =>
      request<ServerBattle>('/battles/' + id + '/answers', {
        method: 'POST', body: JSON.stringify({ questionId, choiceId, requestId } satisfies Choice), signal,
      }),
  }
}
