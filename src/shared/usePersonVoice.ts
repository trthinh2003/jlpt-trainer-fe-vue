import { computed, onScopeDispose, ref } from 'vue'
import { recordedVoices } from './recordings'
import { japaneseVoices, type Problem, readAloud, watchVoices } from './speech'

/** People speak with their own recorded voice, or with a Japanese voice of the device. `pitch` tells them apart there. */
export function usePersonVoice<Name extends string>(names: readonly Name[], pitch: Partial<Record<Name, number>> = {}) {
  const device = ref(false)
  const speaking = ref(false)
  let hush = () => {}
  const canSpeak = (name: Name) => device.value || recordedVoices.value.has(name)

  onScopeDispose(watchVoices(() => { device.value = japaneseVoices().length > 0 }))
  onScopeDispose(() => hush())
  return {
    voiced: computed(() => names.some(canSpeak)),
    canSpeak,
    speaking,
    speak(name: Name, text: string, failed?: (problem: Problem) => void) {
      hush()
      speaking.value = true
      hush = readAloud({ text, guest: name, pitch: pitch[name] }, (problem) => {
        speaking.value = false
        if (problem) failed?.(problem)
      })
    },
    hush: () => hush(),
  }
}
