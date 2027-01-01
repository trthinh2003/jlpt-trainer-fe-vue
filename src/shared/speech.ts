import { clipUrl, findRecordings, lessonVoice, recordedVoices } from './recordings'

const speech = typeof window === 'undefined' ? undefined : window.speechSynthesis
// Some browsers only start loading the list once it is asked for.
speech?.getVoices()

export type Problem = 'unsupported' | 'missing-voice' | 'failed'
interface Line {
  text: string
  /** Kana for a single word, so a word with two readings is read the right way. */
  reading?: string
  /** Somebody with an own voice. */
  guest?: string
  /** The line cut into the clips it was recorded in. Without it, the line is one clip. */
  parts?: string[]
  /** Only for a voice of the device. */
  pitch?: number
}

/** Android names the language ja_JP, other systems ja-JP. */
export const japaneseVoices = (): SpeechSynthesisVoice[] =>
  speech?.getVoices().filter(({ lang }) => /^ja(?:[-_]|$)/i.test(lang)) ?? []

function bestVoice() {
  const natural = ({ name }: SpeechSynthesisVoice) => /natural|online/i.test(name) ? 2 : /google|hattori|enhanced|premium/i.test(name) ? 1 : 0
  return japaneseVoices().sort((a, b) => natural(b) - natural(a) || Number(b.default) - Number(a.default))[0]
}

// Safari lets one element keep playing after the first tap, but not a new one for each clip.
let player: HTMLAudioElement | undefined
const lost = new Set<string>()
let stopActive: (() => void) | undefined

/** Reads a line with a recording, or with a voice of the device. Returns a way to stop. */
export function readAloud({ text, reading, guest, parts = [text], pitch = 1 }: Line, finish: (problem?: Problem) => void): () => void {
  stopActive?.()
  let silence: ReturnType<typeof setTimeout> | undefined
  let over = false

  function end(problem?: Problem) {
    if (over) return
    over = true
    clearTimeout(silence)
    stopActive = undefined
    finish(problem)
  }
  function stop() {
    if (over) return
    end()
    player?.pause()
    speech?.cancel()
  }

  function byDevice(line: string) {
    if (!speech || typeof SpeechSynthesisUtterance === 'undefined') return end('unsupported')
    const voice = bestVoice()
    if (!voice && speech.getVoices().length) return end('missing-voice')
    const utterance = new SpeechSynthesisUtterance(line)
    if (voice) utterance.voice = voice
    utterance.lang = 'ja-JP'
    utterance.rate = .92
    utterance.pitch = pitch
    // An empty list may still be loading. Try anyway, and give up when nothing is heard.
    if (!voice) {
      silence = setTimeout(() => {
        end('missing-voice')
        speech.cancel()
      }, 4000)
    }
    utterance.onstart = () => clearTimeout(silence)
    utterance.onend = () => end()
    utterance.onerror = ({ error }) => {
      if (error === 'canceled' || error === 'interrupted') end()
      else end(['language-unavailable', 'voice-unavailable', 'synthesis-unavailable'].includes(error) ? 'missing-voice' : 'failed')
    }
    speech.speak(utterance)
  }

  function byRecording(voice: string) {
    const clips = parts.map(part => clipUrl(voice, part, reading))
    if (clips.some(clip => lost.has(clip))) return byDevice(reading || text)
    const audio = player ??= new Audio()
    let current = 0
    const play = () => {
      audio.src = clips[current]
      audio.play().catch((error: DOMException) => {
        if (over || error.name === 'AbortError') return
        if (error.name === 'NotAllowedError') return end('failed')
        lost.add(clips[current])
        byDevice(reading || parts.slice(current).join(''))
      })
    }
    audio.onended = () => {
      if (over) return
      if (++current < clips.length) play()
      else end()
    }
    play()
    // The rest waits in the browser cache, so the phrases follow each other closely.
    for (const clip of clips.slice(1)) void fetch(clip).catch(() => {})
  }

  stopActive = stop
  const voice = guest ?? lessonVoice
  if (recordedVoices.value.has(voice)) byRecording(voice)
  else byDevice(reading || text)
  return stop
}

if (typeof window !== 'undefined') void findRecordings()

/** Calls back now and whenever the voices of the device change. */
export function watchVoices(changed: () => void): () => void {
  speech?.addEventListener('voiceschanged', changed)
  changed()
  return () => speech?.removeEventListener('voiceschanged', changed)
}
