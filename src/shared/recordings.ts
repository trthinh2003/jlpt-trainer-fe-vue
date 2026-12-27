import { ref } from 'vue'

/** Voices recorded ahead of time and served next to the app. Empty when the folder is not deployed. */
export const recordedVoices = ref<ReadonlySet<string>>(new Set())
export const lessonVoice = 'lesson'

const folder = '/voice'
let asked: Promise<void> | undefined

export function findRecordings(): Promise<void> {
  return asked ??= fetch(`${folder}/voices.json`)
    .then(response => response.json())
    .then((names: string[]) => { recordedVoices.value = new Set(names) })
    .catch(() => {})
}

/** Names a clip by what it says, so the recorder and the app agree without a list. */
export function clipName(text: string, reading?: string): string {
  let a = 0xdeadbeef, b = 0x41c6ce57
  for (const character of reading && reading !== text ? `${text}|${reading}` : text) {
    const code = character.codePointAt(0)!
    a = Math.imul(a ^ code, 2654435761)
    b = Math.imul(b ^ code, 1597334677)
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)
  return ((b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0'))
}
export const clipUrl = (voice: string, text: string, reading?: string) => `${folder}/${voice}/${clipName(text, reading)}.mp3`

/** 「だんごを三本と、お茶を二杯ください。」 becomes two clips, shared by many orders. */
export const phrases = (text: string) => text.match(/[^、。！？]+[、。！？]*/g) ?? []
