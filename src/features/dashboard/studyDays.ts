const day = 86_400_000
const vietnamOffset = 7 * 3_600_000

/** Study days start at midnight in Vietnam, the same as on the server. Returns `yyyy-mm-dd` keys, oldest first. */
export function lastStudyDays(now: Date, count: number): string[] {
  const today = now.getTime() + vietnamOffset
  return Array.from({ length: count }, (_, index) => new Date(today - (count - 1 - index) * day).toISOString().slice(0, 10))
}
