import { ref, watch } from 'vue'
import type { Seat } from './raceScene'
import { trackNames, type TrackName } from './trackNames'

function remembered<T extends string>(key: string, values: readonly T[]) {
  let saved: string | null = null
  try { saved = localStorage.getItem(key) } catch { /* Private browsing */ }
  const value = ref(values.find(item => item === saved) ?? values[0])
  watch(value, next => {
    try { localStorage.setItem(key, next as string) } catch { /* Session only */ }
  })
  return value
}

export const useTrack = () => ({
  track: remembered<TrackName>('kotoba.track.v1', trackNames),
  seat: remembered<Seat>('kotoba.seat.v1', ['chase', 'cockpit']),
})
