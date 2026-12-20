import type { Duel } from '../api/duel.api'

// HTTP and SignalR can deliver snapshots in either order.
export function duelDeadline(previous: Duel, next: Duel, deadline: number, now: number) {
  if (previous.code !== next.code || next.sequence < previous.sequence) return null
  const estimate = now + next.remainingMs
  return deadline && previous.phase === next.phase ? Math.min(deadline, estimate) : estimate
}
