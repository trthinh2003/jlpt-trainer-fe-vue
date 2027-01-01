import { ref, watch } from 'vue'
import { currentLevel } from '@/features/path/progress'
import { talkLevels, type TalkLevel } from './talks'

export type TalkChoice = TalkLevel | 'mix'
const key = (userId: string) => `jlpt.kaiwa.level:${userId}`
const choices: readonly TalkChoice[] = [...talkLevels, 'mix']
/** Carries the choice to the next page when the browser stores nothing. */
const picked = new Map<string, TalkChoice>()

/** Starts at the level of the learning path. Higher levels begin with the hardest conversations. */
function read(userId: string): TalkChoice {
  const current = picked.get(userId)
  if (current) return current
  let saved: string | null = null
  try { saved = localStorage.getItem(key(userId)) } catch { /* Follow the path. */ }
  return choices.find(choice => String(choice) === saved) ?? (currentLevel(userId) === 'n5' ? 5 : 4)
}

export function useTalkLevel(userId: string) {
  const level = ref(read(userId))
  watch(level, (next) => {
    picked.set(userId, next)
    try { localStorage.setItem(key(userId), String(next)) } catch { /* Session only */ }
  })
  return level
}
