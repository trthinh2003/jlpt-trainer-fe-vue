const seenInSession = new Set<string>()

function storageKey(userId: string): string {
  return `jlpt_placement_seen:${userId}`
}

export function hasSeenPlacement(userId: string): boolean {
  try {
    return localStorage.getItem(storageKey(userId)) === '1' || seenInSession.has(userId)
  } catch {
    return seenInSession.has(userId)
  }
}

export function markPlacementSeen(userId: string): void {
  try {
    localStorage.setItem(storageKey(userId), '1')
  } catch {
    seenInSession.add(userId)
  }
}
