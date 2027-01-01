import { onScopeDispose, ref } from 'vue'
import { cues, levels, type Cue, type World } from './cues'
import { createHall, createKit, type Kit } from './kit'
import { createMotor } from './motor'
import { createTrain } from './train'
import { createPlayer, record, tunes, type Recording, type Voice } from './tunes'

const read = (key: string) => {
  try { return localStorage.getItem(key) !== 'off' } catch { return true }
}
const save = (key: string, on: boolean) => {
  try { localStorage.setItem(key, on ? 'on' : 'off') } catch { /* Session only. */ }
}
const effectsKey = 'jlpt.battle.sound'
const musicKey = 'jlpt.battle.music'
/** Music drops to this part of its level while somebody speaks. */
const hushed = .25

/** Sound effects and music of one game. Nothing is created before the player starts to play. */
export function useGameSound(world: World) {
  const effects = ref(read(effectsKey))
  const music = ref(read(musicKey))
  let ctx: AudioContext | undefined
  let master: AudioNode | undefined
  let hall: AudioNode | undefined
  let kit: Kit | undefined
  let motor: ReturnType<typeof createMotor> | undefined
  let train: ReturnType<typeof createTrain> | undefined
  let band: { kit: Kit; timer: number } | undefined
  let tape: { solo?: Voice; recording: Promise<Recording> } | undefined
  let wanted: { solo?: Voice } | null = null
  let quiet = false
  let gone = false

  /** Browsers only allow sound after a tap, so games call this before they load anything. */
  function wake() {
    if (gone || !effects.value && !music.value) return
    try {
      if (!ctx) {
        ctx = new AudioContext({ latencyHint: 'interactive' })
        const limiter = ctx.createDynamicsCompressor()
        limiter.threshold.value = -14
        limiter.ratio.value = 5
        limiter.attack.value = .004
        limiter.release.value = .18
        const level = ctx.createGain()
        level.gain.value = .85
        limiter.connect(level).connect(ctx.destination)
        master = limiter
        hall = createHall(ctx, limiter)
      }
      if (ctx.state !== 'running' && !document.hidden) void ctx.resume().catch(() => {})
    } catch {
      effects.value = music.value = false
    }
    return ctx
  }

  function play(cue: Cue, delay = 0) {
    if (!effects.value || document.hidden || !wake()) return
    kit ??= createKit(ctx!, master!, levels[world], hall)
    cues[world][cue]?.(kit, ctx!.currentTime + .01 + delay)
  }

  function halt(fade = .5) {
    if (!band) return
    window.clearInterval(band.timer)
    band.kit.close(fade)
    band = undefined
  }
  const loudness = () => tunes[world].level * (quiet ? hushed : 1)
  async function begin() {
    const order = wanted
    if (!order || band || !music.value || !wake()) return
    if (tape?.solo !== order.solo || !tape) tape = { solo: order.solo, recording: record(tunes[world], order.solo) }
    const recording = await tape.recording.catch(() => null)
    // The player may have left, stopped or changed the instrument in the meantime.
    if (!recording || gone || order !== wanted || band || !music.value) return
    const own = createKit(ctx!, master!, loudness(), hall, .3)
    const player = createPlayer(own, tunes[world], recording)
    const fill = () => { if (ctx!.state === 'running') player.fill(ctx!.currentTime + .7) }
    band = { kit: own, timer: window.setInterval(fill, 200) }
    fill()
  }

  function silence() {
    motor?.stop()
    train?.stop()
    motor = train = undefined
    kit?.close()
    kit = undefined
  }
  const hide = () => {
    if (!ctx) return
    if (document.hidden) void ctx.suspend().catch(() => {})
    else void ctx.resume().catch(() => {})
  }
  document.addEventListener('visibilitychange', hide)
  onScopeDispose(() => {
    gone = true
    document.removeEventListener('visibilitychange', hide)
    halt(.05)
    silence()
    // The last sounds fade out before the context goes away.
    window.setTimeout(() => void ctx?.close().catch(() => {}), 200)
  })

  return {
    effects, music, wake, play, silence,
    /** Starts the music of this game, or keeps it going. */
    begin(solo?: Voice) {
      if (wanted && wanted.solo !== solo) halt()
      if (!wanted || wanted.solo !== solo) wanted = { solo }
      void begin()
    },
    end() {
      wanted = null
      halt(.9)
    },
    /** Steps back while somebody speaks. */
    hush(on: boolean) {
      quiet = on
      if (band) band.kit.out.gain.setTargetAtTime(loudness(), ctx!.currentTime, .12)
    },
    engine(speed: number | null) {
      if (speed === null || !effects.value || !ctx || document.hidden) {
        motor?.stop()
        motor = undefined
        return
      }
      kit ??= createKit(ctx, master!, levels[world], hall)
      motor ??= createMotor(kit)
      motor.speed(speed)
    },
    /** A train that passes, from 0 to 1. It steps back for voices as well. */
    rumble(level: number) {
      if (level < .01 || !effects.value || !ctx || document.hidden) {
        train?.stop()
        train = undefined
        return
      }
      kit ??= createKit(ctx, master!, levels[world], hall)
      train ??= createTrain(kit)
      train.pass(level * (quiet ? hushed : 1))
    },
    toggleEffects() {
      effects.value = !effects.value
      save(effectsKey, effects.value)
      if (effects.value) play('hit')
      else silence()
    },
    toggleMusic() {
      music.value = !music.value
      save(musicKey, music.value)
      if (music.value) void begin()
      else halt(.2)
    },
  }
}
export type GameSound = ReturnType<typeof useGameSound>
