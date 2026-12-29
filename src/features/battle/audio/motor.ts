import type { Kit } from './kit'

/** The little engine of the kart. It purrs while waiting and climbs through three gears. */
export function createMotor({ ctx, out }: Kit) {
  const gain = ctx.createGain()
  const filter = ctx.createBiquadFilter()
  const puff = ctx.createGain()
  const beat = ctx.createOscillator()
  const depth = ctx.createGain()
  const voices = [['sawtooth', 1, .5], ['square', .5, .4], ['triangle', 2.01, .35]].map(([type, ratio, level]) => {
    const voice = ctx.createOscillator()
    const volume = ctx.createGain()
    voice.type = type as OscillatorType
    volume.gain.value = level as number
    voice.connect(volume).connect(filter)
    return { voice, ratio: ratio as number }
  })
  filter.type = 'lowpass'
  filter.Q.value = 1.2
  puff.gain.value = .7
  depth.gain.value = .3
  beat.connect(depth).connect(puff.gain)
  filter.connect(puff).connect(gain).connect(out)
  gain.gain.value = 0
  for (const node of [beat, ...voices.map(({ voice }) => voice)]) node.start()

  return {
    speed(value: number) {
      const now = ctx.currentTime
      const gear = value < 14 ? value / 14 : value < 30 ? .35 + (value - 14) / 25 : .5 + (value - 30) / 32
      const hz = 46 + gear * 74 + value * .5
      for (const { voice, ratio } of voices) voice.frequency.setTargetAtTime(hz * ratio, now, .07)
      beat.frequency.setTargetAtTime(9 + value * .5, now, .1)
      filter.frequency.setTargetAtTime(260 + value * 17, now, .08)
      gain.gain.setTargetAtTime(.045 + Math.min(1, value / 45) * .035, now, .12)
    },
    stop() {
      const now = ctx.currentTime
      gain.gain.cancelScheduledValues(now)
      gain.gain.setTargetAtTime(0, now, .09)
      for (const node of [beat, ...voices.map(({ voice }) => voice)]) node.stop(now + .6)
    },
  }
}
