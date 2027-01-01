import type { Kit } from './kit'

/** Wind and wheels of a passing train. Two axles knock on every joint of the rails. */
export function createTrain({ ctx, out, hiss }: Kit) {
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0, soft = 0; i < data.length; i++) data[i] = (soft += (Math.random() * 2 - 1 - soft) * .08) * 3
  const wind = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  wind.buffer = noise
  wind.loop = true
  filter.type = 'lowpass'
  gain.gain.value = 0
  wind.connect(filter).connect(gain).connect(out)
  wind.start()
  let next = ctx.currentTime

  return {
    pass(level: number) {
      const now = ctx.currentTime
      filter.frequency.setTargetAtTime(180 + level * 900, now, .1)
      gain.gain.setTargetAtTime(level * .1, now, .1)
      if (now < next || level < .12) return
      for (const delay of [0, .13]) hiss({ at: now + .01 + delay, from: 340, to: 120, q: 1.4, volume: level * .09, attack: .003, fade: .09 })
      next = now + .62
    },
    stop() {
      const now = ctx.currentTime
      gain.gain.cancelScheduledValues(now)
      gain.gain.setTargetAtTime(0, now, .15)
      wind.stop(now + .9)
    },
  }
}
