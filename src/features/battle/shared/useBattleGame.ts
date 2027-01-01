import { onUnmounted } from 'vue'
import type { World } from '@/shared/audio/cues'
import type { Voice } from '@/shared/audio/tunes'
import { useGameSound } from '@/shared/audio/useGameSound'
import type { BattleAnswer } from './battle'
import { enterOnTouch } from '@/shared/fullscreen'
import { useBattleSession } from './useBattleSession'

interface Hooks {
  world: World
  /** Instrument that plays the melody. */
  solo?: () => Voice
  turn: (answer: BattleAnswer) => void
  clear: () => void
}

export function useBattleGame({ world, solo, turn, clear }: Hooks) {
  const session = useBattleSession()
  const sound = useGameSound(world)
  const { state, busy, error } = session
  let timer: number | undefined

  function stop() {
    window.clearInterval(timer)
    clear()
    document.removeEventListener('visibilitychange', refresh)
    window.removeEventListener('keydown', keydown)
  }
  onUnmounted(stop)

  function keydown(event: KeyboardEvent) {
    const question = state.value.question
    if (!question || event.isComposing || event.altKey || event.ctrlKey || event.metaKey ||
      event.shiftKey || document.hidden || event.defaultPrevented) return
    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault()
    if (!/^[1-4]$/.test(event.key) || event.repeat) return
    event.preventDefault()
    void answer(question.id, question.choices[Number(event.key) - 1])
  }

  async function refresh() {
    const pending = session.tick()
    if (pending) await pending
    if (state.value.phase !== 'playing') {
      stop()
      sound.end()
      if (state.value.phase === 'timeout') sound.play('timeout')
    }
    if (document.hidden) clear()
  }

  async function start(existing?: string) {
    if (busy.value) return false
    sound.wake()
    if (!existing) enterOnTouch()
    if (!await session.start(existing)) return false
    stop()
    if (state.value.phase !== 'playing') return true
    sound.play('start')
    sound.begin(solo?.())
    window.addEventListener('keydown', keydown)
    timer = window.setInterval(refresh, 150)
    document.addEventListener('visibilitychange', refresh)
    return true
  }

  async function answer(id: number | string, choice: string) {
    if (busy.value || error.value) return
    if (!await session.submit(id, choice)) return refresh()
    const next = state.value
    if (next.phase === 'timeout') return refresh()
    if (next.phase === 'won' || next.phase === 'lost' || next.phase === 'completed') {
      window.clearInterval(timer)
      window.removeEventListener('keydown', keydown)
      sound.end()
      sound.play(next.phase === 'completed' ? 'won' : next.phase, .5)
    }
    sound.play(next.last?.special ? 'combo' : next.last?.right ? 'hit' : 'miss')
    if (next.last) turn(next.last)
  }

  const resync = () => session.reload().then(refresh)

  return { ...session, sound, start, answer, resync }
}
