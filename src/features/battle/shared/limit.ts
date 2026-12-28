import { ref, watch } from 'vue'

const key = 'kotoba.limit.v1'
export const limits = [60, 120, 180, 300]

function saved() {
  try {
    const value = Number(localStorage.getItem(key))
    return limits.includes(value) ? value : null
  } catch { return null }
}

/** Seconds per round. Null plays until someone falls. */
const limit = ref<number | null>(saved())
watch(limit, value => {
  try { localStorage.setItem(key, String(value ?? '')) } catch { /* Session only */ }
})

export const useLimit = () => limit

export function clock(seconds: number) {
  if (seconds < 60) return `${seconds}s`
  const pad = (value: number) => String(Math.floor(value)).padStart(2, '0')
  const rest = `${pad(seconds / 60 % 60)}:${pad(seconds % 60)}`
  return seconds < 3600 ? rest.replace(/^0/, '') : `${Math.floor(seconds / 3600)}:${rest}`
}
