import { onUnmounted } from 'vue'
import type { BattleAnswer } from './battle'
import { useBattleSound } from './sound'
import { useBattleSession } from './useBattleSession'

interface Hooks {
  /** Runs after the rules have accepted an answer. */
  turn: (answer: BattleAnswer) => void
  /** Drops running animation when a round starts, ends early or the tab is hidden. */
  clear: () => void
}

/** Timer, keyboard and sound shared by the single-player games. */
export function useBattleGame({ turn, clear }: Hooks) {
  const session = useBattleSession()
  const sound = useBattleSound()
  const { state, busy, error } = session
  let timer: number | undefined

  function stop() {
    window.clearInterval(timer)
    clear()
    document.removeEventListener('visibilitychange', refresh)
    window.removeEventListener('keydown', keydown)
  }
  onUnmounted(() => {
    stop()
    sound.dispose()
  })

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
      if (state.value.phase === 'timeout') sound.play('timeout')
    }
    if (document.hidden) {
      sound.silence()
      clear()
    }
  }

  async function start(existing?: string) {
    if (busy.value || !await session.start(existing)) return false
    stop()
    if (state.value.phase !== 'playing') return true
    sound.play('start')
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
      sound.play(next.phase === 'completed' ? 'combo' : next.phase)
    } else {
      sound.play(next.last?.special ? 'combo' : next.last?.right ? 'hit' : 'miss')
    }
    if (next.last) turn(next.last)
  }

  const resync = () => session.reload().then(refresh)

  return { ...session, sound, start, answer, resync }
}
