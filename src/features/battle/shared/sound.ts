import { ref } from 'vue'

const melodies = {
  start: [523, 784],
  hit: [659, 988],
  miss: [294, 196],
  combo: [659, 831, 988, 1319],
  won: [523, 659, 784, 1047],
  lost: [440, 392, 330, 262],
  timeout: [523, 392],
}
const preference = 'jlpt.battle.sound'

export function useBattleSound() {
  const enabled = ref(false)
  try { enabled.value = localStorage.getItem(preference) === 'on' } catch { /* Session only. */ }
  let context: AudioContext | undefined
  const voices = new Set<OscillatorNode>()

  function silence() {
    for (const voice of voices) {
      voice.disconnect()
      voice.stop()
    }
    voices.clear()
  }

  function play(cue: keyof typeof melodies) {
    if (!enabled.value || document.hidden) return
    try {
      context ??= new AudioContext()
      const ctx = context
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
      silence()
      const spacing = cue === 'lost' || cue === 'won' ? .115 : .055
      melodies[cue].forEach((frequency, index) => {
        const start = ctx.currentTime + spacing * index
        const voice = ctx.createOscillator()
        const volume = ctx.createGain()
        voice.type = cue === 'miss' ? 'triangle' : 'sine'
        voice.frequency.value = frequency
        volume.gain.setValueAtTime(0, start)
        volume.gain.linearRampToValueAtTime(.09, start + .008)
        volume.gain.exponentialRampToValueAtTime(.0001, start + .21)
        voice.connect(volume).connect(ctx.destination)
        voice.onended = () => voices.delete(voice)
        voice.start(start)
        voice.stop(start + .22)
        voices.add(voice)
      })
    } catch {
      enabled.value = false
    }
  }

  function toggle() {
    enabled.value = !enabled.value
    if (enabled.value) play('start')
    else silence()
    try { localStorage.setItem(preference, enabled.value ? 'on' : 'off') } catch { /* Session only. */ }
  }

  function dispose() {
    silence()
    void context?.close().catch(() => {})
  }
  return { enabled, play, silence, toggle, dispose }
}
