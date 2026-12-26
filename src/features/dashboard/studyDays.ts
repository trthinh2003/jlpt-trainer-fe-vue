const day = 86_400_000
const vietnamOffset = 7 * 3_600_000

/** Study days start at midnight in Vietnam, the same as on the server. Returns `yyyy-mm-dd` keys, oldest first. */
export function lastStudyDays(now: Date, count: number): string[] {
  const today = now.getTime() + vietnamOffset
  return Array.from({ length: count }, (_, index) => new Date(today - (count - 1 - index) * day).toISOString().slice(0, 10))
}

/**
 * Longest and current run of days with a review. `days` lists every day up to today, oldest first.
 * Today stays open until midnight, so a run that reached yesterday is still alive.
 */
export function studyStreak(days: readonly string[], studied: ReadonlySet<string>) {
  let run = 0
  let best = 0
  let beforeToday = 0
  for (const [index, day] of days.entries()) {
    if (index === days.length - 1) beforeToday = run
    run = studied.has(day) ? run + 1 : 0
    best = Math.max(best, run)
  }
  return { current: run || beforeToday, best, studiedToday: run > 0 }
}
