import { computed, nextTick, ref, shallowRef } from 'vue'
import { findRecordings } from '@/shared/recordings'
import { plain } from '@/shared/ruby'
import { usePersonVoice } from '@/shared/usePersonVoice'
import { personIds, type PlayerId } from './cast'
import { createConversation, type Conversation } from './conversation'
import type { Choice, Manner, Talk } from './talks'

const pitch = { clerk: 1.2, florist: 1.05, student: 1.35, granny: .9, officer: .75, attendant: 1.1, dango: 1.3, masks: .85, chef: .7, friend: 1.25, patrol: .8, tanaka: .95, boss: 1, guard: .7, kiosk: 1.25, grandpa: .75, keeper: .75, tea: 1.05, kid: 1.5, camera: .95, monk: .7, boy: .9 }

interface Hooks {
  player: () => PlayerId
  /** What the other person does now, and whether the player is speaking. */
  act?: (manner: Manner, answering: boolean) => void
  judged?: (natural: boolean) => void
  finish: (talk: Talk, slips: number) => void
}

/** The conversation on screen: what is said aloud, what is shown and what comes next. */
export function useTalking({ player, act, judged, finish }: Hooks) {
  const { canSpeak, speaking, speak, hush } = usePersonVoice([...personIds, 'girl', 'boy'], { pitch })
  const talk = shallowRef<Talk | null>(null)
  const state = shallowRef<Conversation | null>(null)
  const written = ref(false)
  const explained = ref(false)
  /** Settled for each line, so text on screen does not disappear once the voices have loaded. */
  const aloud = ref(false)
  let conversation: ReturnType<typeof createConversation> | undefined

  const partner = computed(() => talk.value?.who ?? null)
  const line = computed(() => state.value?.phase === 'done' ? talk.value!.end : state.value?.turn.say)
  const shown = computed(() => written.value || !aloud.value || state.value?.phase !== 'asking')

  function say() {
    aloud.value = canSpeak(partner.value!)
    if (line.value && aloud.value) speak(partner.value!, plain(line.value.ja), problem => {
      written.value = true
      // A blocked sound can still play on the next tap. A missing voice cannot.
      if (problem !== 'failed') aloud.value = false
    })
  }
  function ask() {
    written.value = explained.value = false
    const { say: spoken, manner } = state.value!.turn
    act?.(manner ?? (spoken ? 'talk' : 'rest'), false)
    say()
  }

  return {
    partner, talk, state, line, written, shown, explained, aloud, speaking, say,
    async open(next: Talk) {
      talk.value = next
      const opened = conversation = createConversation(next)
      state.value = conversation.snapshot()
      aloud.value = true
      // A page opened at a conversation does not know the recordings yet.
      await findRecordings()
      // The stage first turns to this person.
      await nextTick()
      if (conversation === opened && state.value?.phase === 'asking') ask()
    },
    pick(choice: Choice) {
      const judgement = conversation?.pick(choice)
      if (!judgement) return
      state.value = judgement
      const natural = choice.fit === 2
      act?.(natural ? 'agree' : 'puzzled', true)
      judged?.(natural)
      if (canSpeak(player())) speak(player(), plain(choice.ja))
      else hush()
    },
    next() {
      const step = conversation?.next()
      if (!step) return
      const again = step.turn === state.value!.turn && step.phase === 'asking'
      state.value = step
      if (step.phase === 'done') {
        act?.('agree', false)
        say()
        finish(talk.value!, step.slips)
      } else if (again) {
        hush()
        act?.(step.turn.say ? 'serve' : 'rest', false)
      } else ask()
    },
    close() {
      hush()
      conversation = undefined
      talk.value = state.value = null
    },
  }
}
export type Talking = ReturnType<typeof useTalking>
