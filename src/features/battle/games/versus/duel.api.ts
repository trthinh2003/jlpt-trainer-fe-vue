import { HubConnectionBuilder, HttpTransportType, LogLevel } from '@microsoft/signalr'
import { baseUrl, getSessionToken, request } from '@/shared/api/http'
import type { DuelCommand, DuelView } from '@/shared/api/schema'
import type { Narrow } from '@/shared/types/api'

/** `answers` are the player's own, sent once the room has ended. */
export type Duel = Narrow<DuelView, {
  phase: 'waiting' | 'countdown' | 'playing' | 'won' | 'lost' | 'draw' | 'cancelled'
}>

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

export function command(action: string, fields: Omit<DuelCommand, 'action'>, signal: AbortSignal) {
  return request<Duel>('/duels', {
    method: 'POST', body: JSON.stringify({ action, ...fields } satisfies DuelCommand), timeoutMs: 4000, signal,
  })
}
