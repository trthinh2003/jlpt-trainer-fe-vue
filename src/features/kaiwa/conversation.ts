import type { Choice, Talk, Turn } from './talks'

export type Random = () => number
export interface Conversation {
  phase: 'asking' | 'judged' | 'done'
  turn: Turn
  /** In a new order each time. */
  choices: Choice[]
  /** Answers that were already tried in this turn. */
  tried: Choice[]
  picked?: Choice
  /** Answers that did not sound natural, in the whole conversation. */
  slips: number
}

const shuffled = <T>(items: readonly T[], random: Random) => {
  const rest = [...items]
  return items.map(() => rest.splice(Math.floor(random() * rest.length), 1)[0])
}

/** One walk through a conversation. Every step returns a new state, or null when it is not its turn. */
export function createConversation(talk: Talk, random: Random = Math.random) {
  let at = 0
  let state: Conversation
  const ask = (): Conversation => ({ phase: 'asking', turn: talk.turns[at], choices: shuffled(talk.turns[at].choices, random), tried: [], slips: state?.slips ?? 0 })
  state = ask()
  return {
    snapshot: () => state,
    pick(choice: Choice) {
      if (state.phase !== 'asking' || !state.choices.includes(choice) || state.tried.includes(choice)) return null
      return state = { ...state, phase: 'judged', picked: choice, tried: [...state.tried, choice], slips: state.slips + (choice.fit < 2 ? 1 : 0) }
    },
    /** Goes on after a natural answer, or back to the same question. */
    next() {
      if (state.phase !== 'judged') return null
      if (state.picked!.fit < 2) return state = { ...state, phase: 'asking', picked: undefined }
      if (++at < talk.turns.length) return state = ask()
      return state = { ...state, phase: 'done' }
    },
  }
}
