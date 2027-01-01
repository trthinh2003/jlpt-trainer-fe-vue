/** Every sound of the games is calculated here. There are no samples and no downloads. */

const semitones: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
export function pitch(note: string) {
  const [, letter, sign, octave] = /^([A-G])([#b]?)(\d)$/.exec(note) ?? []
  if (!letter) throw new Error(`Unknown note ${note}`)
  return 440 * 2 ** ((semitones[letter] + (sign === '#' ? 1 : sign === 'b' ? -1 : 0) + (Number(octave) - 4) * 12 - 9) / 12)
}

interface Tone {
  at: number
  hz: number
  /** Pitch at the end of a slide. */
  to?: number
  slide?: number
  type?: OscillatorType
  volume?: number
  attack?: number
  hold?: number
  fade?: number
  /** Lowpass that softens buzzy waves. */
  low?: number
  /** Vibrato: speed in Hz and depth in cents. */
  wobble?: [rate: number, depth: number]
  pan?: number
}
interface Hiss {
  at: number
  from: number
  to?: number
  q?: number
  type?: BiquadFilterType
  volume?: number
  attack?: number
  hold?: number
  fade?: number
  pan?: number
}

export type Kit = ReturnType<typeof createKit>

/** Noise and strings are calculated once for each audio context. */
const caches = new WeakMap<BaseAudioContext, Map<string, AudioBuffer>>()
function cached(ctx: BaseAudioContext, key: string, seconds: number, channels: number, fill: (data: Float32Array, rate: number) => void) {
  let cache = caches.get(ctx)
  if (!cache) caches.set(ctx, cache = new Map())
  let buffer = cache.get(key)
  if (!buffer) {
    buffer = ctx.createBuffer(channels, Math.ceil(seconds * ctx.sampleRate), ctx.sampleRate)
    for (let i = 0; i < channels; i++) fill(buffer.getChannelData(i), ctx.sampleRate)
    cache.set(key, buffer)
  }
  return buffer
}
const white = (ctx: BaseAudioContext) => cached(ctx, 'white', 1.5, 1, data => { for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1 })
const room = (ctx: BaseAudioContext) => cached(ctx, 'room', 1.1, 2, (data, rate) => {
  let soft = 0
  for (let i = 0; i < data.length; i++) {
    const t = i / rate
    soft += (Math.random() * 2 - 1 - soft) * (.5 - .3 * Math.min(1, t))
    data[i] = soft * Math.min(1, t / .012) * Math.exp(-t * 5)
  }
})

/** Karplus-Strong: a burst of noise runs around a loop and turns into a plucked string. */
function string(ctx: BaseAudioContext, hz: number, soft: number, ring: number) {
  const size = Math.max(2, Math.round(ctx.sampleRate / hz - .5))
  const buffer = cached(ctx, `${size}/${soft}/${ring}`, Math.min(2.4, ring * 1.6), 1, data => {
    const loop = new Float32Array(size)
    let last = 0
    for (let i = 0; i < size; i++) loop[i] = last += (Math.random() * 2 - 1 - last) * (1 - soft)
    // Plucked near the bridge, like a koto with its ivory picks.
    const near = Math.max(1, Math.round(size * .17))
    const picked = loop.map((value, i) => value - loop[(i + size - near) % size] * .8)
    const mean = picked.reduce((sum, value) => sum + value, 0) / size
    const loss = .001 ** (size / ctx.sampleRate / ring)
    let peak = 0
    for (let i = 0, k = 0; i < data.length; i++, k = (k + 1) % size) {
      const value = i < size ? picked[k] - mean : loss * .5 * (data[i - size] + (i > size ? data[i - size - 1] : 0))
      data[i] = value
      peak = Math.max(peak, Math.abs(value))
    }
    for (let i = 0; i < data.length; i++) data[i] *= Math.min(1, (data.length - i) / 800) / peak
  })
  return { buffer, rate: hz * (size + .5) / ctx.sampleRate }
}

/** One room for all instruments. */
export function createHall(ctx: BaseAudioContext, target: AudioNode) {
  const hall = ctx.createConvolver()
  hall.buffer = room(ctx)
  hall.connect(target)
  return hall
}

export function createKit(ctx: BaseAudioContext, target: AudioNode, level: number, hall?: AudioNode, echo = .22) {
  const out = ctx.createGain()
  const wet = ctx.createGain()
  out.gain.value = level
  wet.gain.value = echo
  out.connect(target)
  if (hall) out.connect(wet).connect(hall)

  function shape({ at, volume = .2, attack = .004, hold = 0, fade = .2 }: { at: number; volume?: number; attack?: number; hold?: number; fade?: number }, pan = 0) {
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(volume, at + attack)
    if (hold) gain.gain.setValueAtTime(volume, at + attack + hold)
    gain.gain.exponentialRampToValueAtTime(.0001, at + attack + hold + fade)
    if (pan) {
      const side = ctx.createStereoPanner()
      side.pan.value = pan
      gain.connect(side).connect(out)
    } else gain.connect(out)
    return { gain, end: at + attack + hold + fade + .02 }
  }

  function tone(note: Tone) {
    const { at, hz, to, slide, type = 'sine', low, wobble, pan } = note
    const { gain, end } = shape(note, pan)
    const voice = ctx.createOscillator()
    voice.type = type
    voice.frequency.setValueAtTime(hz, at)
    if (to) voice.frequency.exponentialRampToValueAtTime(to, at + (slide ?? end - at - .02))
    if (wobble) {
      const lfo = ctx.createOscillator()
      const depth = ctx.createGain()
      lfo.frequency.value = wobble[0]
      depth.gain.setValueAtTime(0, at)
      depth.gain.linearRampToValueAtTime(wobble[1], at + .22)
      lfo.connect(depth).connect(voice.detune)
      lfo.start(at)
      lfo.stop(end)
    }
    if (low) {
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = low
      voice.connect(filter).connect(gain)
    } else voice.connect(gain)
    voice.start(at)
    voice.stop(end)
  }

  function hiss(burst: Hiss) {
    const { at, from, to, q = 1, type = 'bandpass', pan } = burst
    const { gain, end } = shape(burst, pan)
    const source = ctx.createBufferSource()
    const filter = ctx.createBiquadFilter()
    source.buffer = white(ctx)
    source.loop = true
    filter.type = type
    filter.Q.value = q
    filter.frequency.setValueAtTime(from, at)
    if (to) filter.frequency.exponentialRampToValueAtTime(to, end - .02)
    source.connect(filter).connect(gain)
    source.start(at, Math.random())
    source.stop(end)
  }

  function pluck(at: number, hz: number, { volume = .3, soft = .45, ring = 1.1, bend = 0, pan = 0 } = {}) {
    const { buffer, rate } = string(ctx, hz, soft, ring)
    const { gain, end } = shape({ at, volume, attack: .002, hold: ring * .7, fade: ring * .8 }, pan)
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.playbackRate.setValueAtTime(rate * 2 ** (bend / 12), at)
    if (bend) source.playbackRate.exponentialRampToValueAtTime(rate, at + .09)
    source.connect(gain)
    source.start(at)
    source.stop(end)
  }

  const kit = {
    ctx, out, tone, hiss, pluck,
    koto: (at: number, hz: number, volume = .3) => pluck(at, hz, { volume, bend: .18 }),
    /** Short, dry strings with the thump of the skin below them. */
    shamisen(at: number, hz: number, volume = .3) {
      pluck(at, hz, { volume, soft: .2, ring: .42, bend: .35 })
      tone({ at, hz: 190, to: 120, volume: volume * .35, fade: .06 })
    },
    bell(at: number, hz: number, volume = .12, ring = 1.2) {
      for (const [ratio, level, length] of [[1, 1, 1], [2.756, .45, .55], [5.404, .22, .28]]) tone({ at, hz: hz * ratio, volume: volume * level, attack: .002, fade: ring * length })
    },
    box(at: number, hz: number, volume = .14) {
      tone({ at, hz, volume, attack: .002, fade: 1.1 })
      tone({ at, hz: hz * 3.01, volume: volume * .24, attack: .001, fade: .34 })
      tone({ at, hz: hz * 6.2, volume: volume * .09, attack: .001, fade: .09 })
    },
    marimba(at: number, hz: number, volume = .24) {
      tone({ at, hz, volume, attack: .002, fade: .34 })
      tone({ at, hz: hz * 3.93, volume: volume * .3, attack: .001, fade: .08 })
      hiss({ at, from: 900, q: .8, volume: volume * .12, attack: .001, fade: .02 })
    },
    flute(at: number, hz: number, length = .3, volume = .1) {
      const hold = Math.max(.02, length - .1)
      tone({ at, hz: hz * .985, to: hz, slide: .06, type: 'triangle', volume, attack: .045, hold, fade: .12, low: hz * 3.4, wobble: [5.4, 14] })
      hiss({ at, from: hz * 2, q: 5, volume: volume * .22, attack: .03, hold, fade: .1 })
    },
    lead(at: number, hz: number, length = .2, volume = .07) {
      for (const detune of [-1.004, 1.004]) tone({ at, hz: hz * Math.abs(detune) ** Math.sign(detune), type: 'square', volume: volume * .55, attack: .008, hold: Math.max(.01, length - .05), fade: .11, low: 2600, pan: detune > 0 ? .25 : -.25 })
    },
    bass(at: number, hz: number, length = .2, volume = .2) {
      tone({ at, hz, type: 'triangle', volume, attack: .006, hold: Math.max(.01, length * .6), fade: .14, low: 700 })
      tone({ at, hz: hz * 2, type: 'sawtooth', volume: volume * .16, attack: .004, fade: .12, low: 900 })
    },
    pad(at: number, hz: number, length = 1, volume = .04) {
      for (const by of [.996, 1.004]) tone({ at, hz: hz * by, type: 'sawtooth', volume, attack: Math.min(.5, length * .35), hold: length * .45, fade: length * .5, low: 950, pan: by > 1 ? .4 : -.4 })
    },
    taiko(at: number, volume = .5, hz = 74) {
      tone({ at, hz: hz * 2.1, to: hz, slide: .07, volume, attack: .002, hold: .03, fade: .42 })
      hiss({ at, from: 420, q: .7, volume: volume * .5, attack: .001, fade: .05 })
    },
    kick(at: number, volume = .42) {
      tone({ at, hz: 165, to: 46, slide: .09, volume, attack: .001, hold: .02, fade: .17 })
      hiss({ at, from: 2400, q: .6, volume: volume * .12, attack: .001, fade: .012 })
    },
    snare(at: number, volume = .2) {
      hiss({ at, from: 1900, type: 'highpass', q: .5, volume: volume * .7, attack: .001, fade: .13 })
      tone({ at, hz: 215, to: 165, volume, attack: .001, fade: .09 })
    },
    hat(at: number, volume = .06) { hiss({ at, from: 7600, type: 'highpass', q: .7, volume, attack: .001, fade: .045 }) },
    shaker(at: number, volume = .07) { hiss({ at, from: 5200, q: 1.4, volume, attack: .02, fade: .055 }) },
    bongo(at: number, volume = .22, hz = 290) { tone({ at, hz: hz * 1.25, to: hz, slide: .03, volume, attack: .001, fade: .13 }) },
    /** Two pieces of hard wood, like the clappers of a kabuki stage. */
    wood(at: number, volume = .22, hz = 1180) {
      tone({ at, hz, volume, attack: .001, fade: .055 })
      tone({ at, hz: hz * 1.72, volume: volume * .5, attack: .001, fade: .035 })
      hiss({ at, from: hz * 2.4, q: 1.2, volume: volume * .3, attack: .001, fade: .015 })
    },
    /** Ends every sound that is still ringing. The kit cannot be used afterwards. */
    close(fade = .08) {
      const now = ctx.currentTime
      out.gain.cancelScheduledValues(now)
      out.gain.setValueAtTime(out.gain.value, now)
      out.gain.linearRampToValueAtTime(0, now + fade)
      window.setTimeout(() => {
        out.disconnect()
        wet.disconnect()
      }, fade * 1000 + 50)
    },
  }
  return kit
}
