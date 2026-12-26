import { HubConnectionBuilder, HttpTransportType, LogLevel } from '@microsoft/signalr'
import { baseUrl, getSessionToken, request } from '@/shared/api/http'
import type { BattleAnswer } from '../../shared/battle'
import type { ServerBattle } from '../../shared/battle.api'

export interface Duel {
  code: string
  level: number
  phase: 'waiting' | 'countdown' | 'playing' | 'won' | 'lost' | 'draw' | 'cancelled'
  sequence: number
  remainingMs: number
  ready: boolean
  opponentJoined: boolean
  opponentReady: boolean
  health: number[]
  combo: number
  turns: number
  lastRight: boolean | null
  question: ServerBattle['question']
  /** Own answers, sent once the room has ended. */
  answers: BattleAnswer[] | null
}

export function connectDuel(receive: (value: Duel) => void) {
  const hub = new HubConnectionBuilder()
    .withUrl(baseUrl + '/duels/live', {
      transport: HttpTransportType.LongPolling, accessTokenFactory: getSessionToken, withCredentials: false,
    })
    .configureLogging(LogLevel.None)
    .withAutomaticReconnect([0, 1000, 2000, 3000])
    .build()
  hub.on('State', receive)
  return hub
}

export function command(action: string, fields: object, signal: AbortSignal) {
  return request<Duel>('/duels', {
    method: 'POST', body: JSON.stringify({ action, ...fields }), timeoutMs: 4000, signal,
  })
}
