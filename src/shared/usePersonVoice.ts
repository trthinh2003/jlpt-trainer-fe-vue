import { computed, onScopeDispose, ref } from 'vue'
import { recordedVoices } from './recordings'
import { japaneseVoices, type Problem, readAloud, watchVoices } from './speech'

interface Options<Name extends string> {
  /** Tells people apart when a voice of the device reads for them. */
  pitch?: Partial<Record<Name, number>>
  /** How their lines were cut for recording. */
  cut?: (text: string) => string[]
}

/** People speak with their own recorded voice, or with a Japanese voice of the device. */
export function usePersonVoice<Name extends string>(names: readonly Name[], { pitch, cut }: Options<Name> = {}) {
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
      hush = readAloud({ text, guest: name, parts: cut?.(text), pitch: pitch?.[name] }, (problem) => {
        speaking.value = false
        if (problem) failed?.(problem)
      })
    },
    hush: () => hush(),
  }
}
