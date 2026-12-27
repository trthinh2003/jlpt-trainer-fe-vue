export const speech = typeof window === 'undefined' ? undefined : window.speechSynthesis
// Some browsers only start loading the list once it is asked for.
speech?.getVoices()

/** Android names the language ja_JP, other systems ja-JP. */
export const japaneseVoices = (): SpeechSynthesisVoice[] =>
  speech?.getVoices().filter(({ lang }) => /^ja(?:[-_]|$)/i.test(lang)) ?? []

export function sayInJapanese(text: string, voice?: SpeechSynthesisVoice): SpeechSynthesisUtterance {
  const utterance = new SpeechSynthesisUtterance(text)
  if (voice) utterance.voice = voice
  utterance.lang = 'ja-JP'
  return utterance
}
