import { request } from '@/shared/api/http'
import type { BattleAnswer, Phase } from '../logic/battle'

export interface ServerBattle {
  id: string
  level: number
  dueOnly: boolean
  startedAt: string
  remainingMs: number
  phase: Exclude<Phase, 'ready'>
  health: number[]
  combo: number
  question: { id: string; prompt: string; choices: string[] } | null
  answers: BattleAnswer[]
}

export function battleApi(signal: AbortSignal) {
  return {
    start: (level: number, dueOnly: boolean) => request<ServerBattle>('/battles', {
      method: 'POST', body: JSON.stringify({ level, dueOnly }), signal,
    }),
    get: (id: string) => request<ServerBattle>('/battles/' + id, { signal }),
    history: (page: number) => request<ServerBattle[]>('/battles?page=' + page, { signal }),
    answer: (id: string, questionId: string, choiceId: number, requestId: string) =>
      request<ServerBattle>('/battles/' + id + '/answers', {
        method: 'POST', body: JSON.stringify({ questionId, choiceId, requestId }), signal,
      }),
  }
}
