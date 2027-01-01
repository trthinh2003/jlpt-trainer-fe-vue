import { ref } from 'vue'
import { personIds, type PersonId } from './talks'

/** Fewest slips in a finished conversation, and whether the letter was posted. */
export interface Progress { slips: Partial<Record<PersonId, number>>; posted: boolean }

export function readProgress(raw: string | null): Progress {
  let saved
  try { saved = JSON.parse(raw ?? 'null') } catch { saved = null }
  const slips: Progress['slips'] = {}
  for (const id of personIds) {
    const value = saved?.slips?.[id]
    if (Number.isInteger(value) && value >= 0) slips[id] = value
  }
  return { slips, posted: saved?.posted === true }
}

/** Kept on this device for each account. */
export function useProgress(userId: string) {
  const key = `jlpt.kaiwa.v1.${userId}`
  let raw = null
  try { raw = localStorage.getItem(key) } catch { /* Private browsing */ }
  const progress = ref(readProgress(raw))
  function save(next: Progress) {
    progress.value = next
    try { localStorage.setItem(key, JSON.stringify(next)) } catch { /* Session only */ }
  }
  return {
    progress,
    finish(id: PersonId, slips: number) {
      save({ ...progress.value, slips: { ...progress.value.slips, [id]: Math.min(slips, progress.value.slips[id] ?? Infinity) } })
    },
    post() { save({ ...progress.value, posted: true }) },
  }
}
