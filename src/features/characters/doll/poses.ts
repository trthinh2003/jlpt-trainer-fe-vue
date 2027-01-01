import { Quaternion, Vector3 } from 'three'
import type { Attack } from '../avatars'
import { jointNames, type Joint, type Puppet } from './doll'
import { handShapes, type HandShape, type HandShapeName } from './hands'
import type { Mood } from './face'
import type { P3 } from '@/shared/engine/sculpt'
import { clamp, pulse, smooth } from '@/shared/engine/math'

export type Pose = Partial<Record<Joint, P3>> & { lift?: number; forward?: number; squash?: number; spin?: number; lean?: number
  /** Without them the fingers go back to rest. */
  fingersL?: HandShapeName | HandShape; fingersR?: HandShapeName | HandShape
  /** Expression that belongs to this pose. */
  mood?: Mood
  /** Where the eyes point, in head units. Without it they stay on the viewer. */
  eyes?: [number, number]
  /** Direction of the viewer around the vertical axis. The head turns back toward it, so both eyes stay in sight. */
  viewer?: number
}

const tau = Math.PI * 2
export type Stance = 'calm' | 'wave' | 'dream' | 'shy' | 'proud' | 'ready' | 'paw' | 'lazy' | 'tease' | 'blaze' | 'aloof' | 'seal' | 'gent'

/** Resting body language, one line per personality. Toes, hips and head all lean into the same idea. */
const stances: Record<Stance, (t: number) => Pose> = {
  calm: () => ({ fingersL: 'soft', handL: [.2, .5, .1], armL: [-.42, 0, .16], foreL: [-1.5, 0, -.62], torso: [-.02, -.06, -.05], head: [.06, .04, .13] }),
  wave: t => ({
    fingersL: 'open', handL: [0, 2.5, -.34], armL: [-.3, -.58, 1.1], foreL: [-.45, 0, .52 + .22 * Math.sin(t * 5.4) * smooth(-.3, .3, Math.sin(t * .9))],
    armR: [-.19, -.28, -.55], foreR: [-.6, 0, .32], weapon: [-.14, -.61, 0],
    torso: [-.03, -.06, -.08], head: [.025, .04, -.105], hips: [0, .05, .07], legL: [0, .12, .06], legR: [-.19, -.22, -.3], shinR: [.5, 0, 0],
  }),
  dream: t => ({ fingersL: 'soft', armL: [.18, 0, .3], foreL: [-.25, 0, -.35], torso: [-.03, .05, .05], head: [-.09 + .02 * Math.sin(t * .8), .05, -.13], legL: [.05, .1, -.03], legR: [-.2, -.05, .06], shinR: [.34, 0, 0] }),
  shy: () => ({
    fingersL: 'soft', handL: [.35, .5, 0], armL: [-.82, 0, .06], foreL: [-1.95, 0, -.42],
    torso: [.05, .06, .04], head: [.09, .08, .19], legL: [.02, -.26, .03], legR: [-.1, .3, .05], shinR: [.24, 0, 0],
  }),
  proud: () => ({ fingersL: 'relax', armL: [.42, 0, .95], foreL: [-.35, 0, -1.78], torso: [-.08, .12, -.13], head: [-.09, -.08, .14], hips: [0, .04, .13], legR: [-.14, -.24, -.16], shinR: [.22, 0, 0] }),
  ready: () => ({ fingersL: 'fist', handL: [0, .7, 0], armL: [-.62, 0, .3], foreL: [-1.75, 0, -.25], torso: [.06, .14, -.07], head: [-.05, -.12, .08], legL: [-.2, .12, .12], shinL: [.26, 0, 0], legR: [.2, -.2, -.18], shinR: [.14, 0, 0] }),
  paw: t => ({
    fingersL: 'fist', handL: [.75, 0, 0], armL: [-1.2, 0, .46], foreL: [-1.85 + .16 * Math.sin(t * 3.2), 0, -.1], torso: [.05, -.02, .07], head: [.01, .05, -.2],
    hips: [0, .02, -.06], legL: [-.24, .1, .05], shinL: [.46, 0, 0], legR: [.02, -.08, -.02], shinR: [.02, 0, 0],
  }),
  lazy: () => ({ handL: [.1, 1.1, .25], armL: [-.36, 0, .52], foreL: [-.2, 0, -.12], torso: [.17, 0, -.07], head: [-.14, .06, .16], legL: [0, .2, .02], legR: [-.04, -.2, -.02], shinR: [.06, 0, 0] }),
  tease: () => ({ fingersL: 'point', handL: [.1, .5, 0], armL: [-.72, 0, .2], foreL: [-1.92, 0, -.5], torso: [-.05, .1, -.1], head: [.05, .02, .18], hips: [0, .05, .11], legR: [-.16, -.1, -.16], shinR: [.3, 0, 0] }),
  blaze: t => ({
    fingersL: 'fist', handL: [0, .8, 0], armL: [-.55, 0, .42], foreL: [-1.95, 0, -.3 + .05 * Math.sin(t * 6)], armR: [-.5, 0, -.42], foreR: [-1.35, 0, .1], torso: [.1, .12, -.09], head: [-.08, -.08, .1],
    hips: [0, .06, .03], legL: [-.26, .16, .17], shinL: [.36, 0, 0], legR: [.2, -.24, -.24], shinR: [.2, 0, 0], tail: [.1 * Math.sin(t * 2.4), .4 * Math.sin(t * 1.9), 0],
  }),
  aloof: () => ({
    armL: [.06, 0, .36], foreL: [-.42, 0, -.2], armR: [-.1, 0, -.36], foreR: [-.45, 0, -.05], torso: [-.05, -.12, -.05], head: [.08, .06, .07],
    hips: [0, .06, .07], legL: [.04, .1, .02], legR: [-.16, -.2, -.14], shinR: [.18, 0, 0],
  }),
  seal: t => ({
    fingersL: 'peace', handL: [-.1, .2, .1], armL: [-.78, 0, .02], foreL: [-1.72, 0, -.34], torso: [.12, .1, .04], head: [-.08, -.06, -.1 + .02 * Math.sin(t * 2)],
    hips: [0, .04, -.04], legL: [-.42, .14, .14], shinL: [.62, 0, 0], legR: [.18, -.22, -.18], shinR: [.4, 0, 0], lift: -.035,
  }),
  gent: () => ({
    fingersL: 'soft', handL: [.2, .6, 0], armL: [-.34, 0, .14], foreL: [-1.72, 0, -.86], armR: [-.3, 0, -.34], foreR: [-.62, 0, 0], torso: [-.07, .08, -.06], head: [-.02, -.04, .13],
    hips: [0, .04, .1], legL: [.02, .06, -.02], legR: [-.1, -.3, .1], shinR: [.2, 0, 0],
  }),
}

/** Now and then each character does something of their own. `k` rises to 1 and back, `t` runs through the gesture. */
const gestures: Record<Stance, (k: number, t: number) => Pose> = {
  calm: k => ({ mood: 'joy', head: [.1 * k, 0, .1 * k], torso: [.05 * k, 0, 0], foreL: [-.35 * k, 0, 0] }),
  wave: (k, t) => ({ mood: 'wink', fingersL: 'peace', lift: .1 * Math.abs(Math.sin(t * 7)) * k, head: [0, 0, -.08 * k], foreL: [0, 0, .3 * Math.sin(t * 14) * k], shinR: [.7 * k, 0, 0] }),
  dream: k => ({ mood: 'joy', head: [-.12 * k, 0, .24 * k], torso: [-.04 * k, .12 * k, 0], armL: [-.3 * k, 0, .55 * k] }),
  shy: (k, t) => ({ mood: 'joy', lift: .035 * Math.abs(Math.sin(t * 8)) * k, torso: [.04 * k, .22 * Math.sin(t * 6) * k, 0], head: [.05 * k, 0, .06 * k], armL: [-.15 * k, 0, -.08 * k] }),
  proud: (k, t) => ({ mood: 'wink', head: [-.06 * k, 0, .08 * k], torso: [-.05 * k, 0, 0], tail: [0, .5 * Math.sin(t * 9) * k, 0] }),
  ready: (k, t) => ({ mood: 'smile', lift: .07 * Math.abs(Math.sin(t * 6.3)) * k, armL: [-.9 * k, 0, .1 * k], foreL: [.35 * k, 0, 0], head: [-.08 * k, 0, 0] }),
  paw: (k, t) => ({ mood: 'joy', foreL: [.45 * Math.sin(t * 11) * k, 0, 0], head: [0, 0, .3 * k], tail: [0, .4 * Math.sin(t * 8) * k, 0], hips: [0, 0, .08 * k] }),
  lazy: (k, t) => ({ mood: k > .5 ? 'blink' : undefined, head: [.32 * k, 0, .04 * Math.sin(t * 5) * k], torso: [.08 * k, 0, 0] }),
  tease: k => ({ mood: 'wink', head: [0, -.08 * k, .08 * k], torso: [0, -.1 * k, 0], foreL: [.4 * k, 0, 0] }),
  // Laughs and punches the air.
  blaze: (k, t) => ({ mood: 'joy', lift: .1 * Math.abs(Math.sin(t * 7)) * k, armL: [-2.1 * k, 0, .1 * k], foreL: [1.5 * k, 0, 0], head: [-.12 * k, 0, -.06 * k], torso: [-.12 * k, 0, 0] }),
  // Closes his eyes and lowers his chin for a moment.
  aloof: k => ({ mood: k > .55 ? 'blink' : undefined, head: [.12 * k, -.1 * k, .05 * k], armL: [-.2 * k, 0, .1 * k], foreL: [-.5 * k, 0, 0] }),
  seal: (k, t) => ({ mood: 'smile', lift: .12 * Math.abs(Math.sin(t * 6.3)) * k, foreL: [.25 * Math.sin(t * 12) * k, 0, 0], head: [0, 0, .2 * k] }),
  // Touches the brim of his hat and bows.
  gent: k => ({ mood: 'wink', armL: [-1.5 * k, 0, .42 * k], foreL: [-.35 * k, 0, .5 * k], torso: [.16 * k, 0, 0], head: [.1 * k, 0, .06 * k] }),
}

/** Loose fingers are never quite still. A slow ripple runs from the index to the little finger. */
function stir(shape: HandShapeName, t: number): HandShape {
  return handShapes[shape].map(([knuckle, middle, tip, side], i) => {
    const wave = Math.sin(t * 1.15 - i * .6) + .35 * Math.sin(t * 2.6 + i)
    return [knuckle + .06 * wave, middle + .075 * wave, tip, side]
  }) as HandShape
}

// Sample a time slot once by its number. Sampling the same instant at any frame rate gives the same pose.
const variation = (slot: number) => Math.abs(Math.sin(slot * 127.1 + 19.3) * 43758.5) % 1
const personalities = Object.keys(stances) as Stance[]
const lasts = 1.7

/** Weight rests on one leg, the other knee stays loose, and breathing never quite repeats. */
export function idle(t: number, stance: Stance = 'calm', focus?: [number, number]): Pose {
  const seed = personalities.indexOf(stance)
  const beat = t * (1 + .055 * Math.sin(seed * 5))
  const breath = Math.sin(beat * 2.1 + .25 * Math.sin(beat * 1.1))
  const drift = Math.sin(beat * .75) + .4 * Math.sin(beat * 1.31 + 1)
  const pose: Pose = {
    lift: 0, squash: .01 * breath, hips: [0, .05, .07],
    torso: [.02, -.05, -.075], head: [.02, .02, .06],
    armR: [-.22, 0, -.42], foreR: [-.8, 0, -.1], weapon: [.8, -.2, 1.3],
    legL: [.03, .06, -.035], legR: [-.17, -.14, -.12], shinR: [.27, 0, 0], tail: [.05 * Math.sin(t * 2.1), .24 * Math.sin(t * 1.6), 0],
    ...stances[stance](t),
  }
  const add = (joint: Joint, x: number, y: number, z: number) => {
    const at = pose[joint]
    if (!at) pose[joint] = [x, y, z]
    else {
      at[0] += x
      at[1] += y
      at[2] += z
    }
  }
  add('hips', 0, .02 * drift, .014 * drift)
  // Feet stay planted while the hips tilt above them.
  const tilt = pose.hips![2]
  add('legL', 0, 0, -tilt)
  add('legR', 0, 0, -tilt)
  add('torso', .018 * breath, .03 * drift, -.018 * drift)
  add('head', .022 * Math.sin(beat * 1.3), .035 * Math.sin(beat * .62), .028 * drift)
  add('armL', -.02 * breath, 0, .035 * breath)
  add('armR', -.02 * breath, 0, -.03 * breath)
  const relax = smooth(0, .4, t)
  add('foreL', .026 * Math.sin(beat * 2.1 - .45) * relax, 0, .016 * drift * relax)
  add('foreR', .021 * Math.sin(beat * 2.1 - .65) * relax, 0, -.013 * drift * relax)
  // An occasional ear twitch.
  const twitch = pulse(beat % 5.3, .06, .2)
  add('earL', -.1 * twitch, 0, -.32 * twitch)
  add('earR', -.05 * twitch, 0, .1 * twitch)

  const since = beat % 8 - (3.1 + 2.9 * variation(Math.floor(beat / 8) + seed * 17))
  if (since > 0 && since < lasts) {
    const extra = gestures[stance](smooth(0, .25, since) * (1 - smooth(lasts - .35, lasts, since)), since)
    for (const joint of jointNames) if (extra[joint]) add(joint, ...extra[joint])
    pose.lift = (pose.lift ?? 0) + (extra.lift ?? 0)
    if (since > .12 && since < lasts - .2) {
      pose.mood = extra.mood
      pose.fingersL = extra.fingersL ?? pose.fingersL
    }
  }
  const hand = pose.fingersL ?? 'relax'
  if (hand === 'relax' || hand === 'soft' || hand === 'open') pose.fingersL = stir(hand, beat)
  // Look first, then turn the chin and shoulders. As the head catches up the eyes ease back.
  const slot = Math.floor(beat / 3.4) + 31 * seed
  const age = beat % 3.4 - (.5 + .72 * variation(slot))
  const hold = 1.05 + .5 * variation(slot + 5)
  const glance = smooth(0, .065, age) * (1 - smooth(hold, hold + .1, age))
  const turn = smooth(.12, .5, age) * (1 - smooth(hold + .1, hold + .58, age))
  if (focus) pose.eyes = focus
  if (glance || turn) {
    // In a duel the resting target is the opponent. Occasionally check back toward the player.
    const x = focus ? -Math.sign(focus[0]) : variation(slot + 7) < .5 ? -1 : 1
    const y = stance === 'shy' ? -1 : stance === 'dream' ? 1 : variation(slot + 11) * 2 - 1
    const follow = turn * (1 + .12 * pulse(age - .3, .18, .45))
    add('head', -.076 * y * follow, .145 * x * follow, -.035 * x * follow)
    add('torso', 0, .035 * x * turn, -.012 * x * turn)
    pose.eyes = [
      (focus?.[0] ?? 0) * (1 - glance) + x * (.036 * glance - .012 * turn),
      (focus?.[1] ?? 0) * (1 - glance) + y * (.017 * glance - .006 * turn),
    ]
  }
  return pose
}

/** Eyelids for a clock that keeps running: half closed on the way down and up. */
export function blinking(t: number): Mood | null {
  const slot = Math.floor(t / 4)
  let age = t % 4 - (1.1 + 2.2 * variation(slot + 13))
  if (age > .29 && variation(slot + 41) < .18) age -= .29
  if (age <= 0 || age >= .175) return null
  return age < .036 || age > .106 ? 'half' : 'blink'
}

/** `p` runs from 0 to 1. Contact happens at 0.36 for every attack. */
export function attack(kind: Attack, p: number, tilt: number, stance?: Stance): Pose {
  const wind = smooth(0, .16, p) * (1 - smooth(.2, .34, p))
  const hit = smooth(.2, .36, p) * (1 - smooth(.6, 1, p))
  const lean = tilt * Math.PI / 180 * hit
  const flow: Pose = {
    mane: [-.35 * hit + .1 * wind, 0, 0], tailL: [-.7 * hit, 0, .35 * hit], tailR: [-.7 * hit, 0, -.35 * hit],
    cape: [.9 * hit, 0, 0], skirt: [-.18 * hit, .3 * wind, 0], tail: [-.4 * hit, 0, 0], earL: [-.35 * hit, 0, 0], earR: [-.35 * hit, 0, 0], lean, eyes: [0, 0],
  }
  if (kind === 'classic') return {
    ...flow, lift: .2 * Math.sin(Math.PI * smooth(.1, .5, p)), squash: -.06 * wind + .05 * hit,
    torso: [-.12 * wind + .28 * hit, .75 * wind - .55 * hit, 0], head: [.05 * wind - .16 * hit, -.4 * wind + .3 * hit, 0],
    armR: [-2.6 * wind - 1.35 * hit, 0, -.45 * wind + .35 * hit], foreR: [-.9 * wind - .1 * hit, 0, 0], weapon: [1.05 * hit, 0, 0],
    fingersL: 'fist', armL: [.7 * hit - .3 * wind, 0, .5 + .5 * hit], foreL: [-.6, 0, 0], legL: [-.85 * hit - .3 * wind, 0, 0], shinL: [.5 * hit + .5 * wind, 0, 0], legR: [.6 * hit, 0, 0], shinR: [.45 * hit + .3 * wind, 0, 0],
  }
  if (kind === 'palm') return {
    ...flow, squash: -.09 * wind, torso: [-.1 * wind + .24 * hit, 0, 0], head: [-.12 * hit, 0, 0],
    // The heels of both hands lead, with the fingers bent back.
    fingersL: 'open', fingersR: 'open', handL: [-1.15 * hit, .25 * hit, 0], handR: [-1.15 * hit, -.25 * hit, 0],
    armL: [-.4 * wind - 1.5 * hit, 0, .2 * wind - .22 * hit], armR: [-.4 * wind - 1.5 * hit, 0, -.2 * wind + .22 * hit],
    foreL: [-1.9 * wind, 0, 0], foreR: [-1.9 * wind, 0, 0], legL: [-.6 * hit - .25 * wind, 0, .05], shinL: [.4 * hit + .5 * wind, 0, 0], legR: [.4 * hit - .25 * wind, 0, 0], shinR: [.2 * hit + .5 * wind, 0, 0],
  }
  if (kind === 'bubble') return {
    ...flow, torso: [.06 * hit, -.25, 0], head: [0, .2, .12], squash: .03 * Math.sin(p * tau * 4) * hit,
    armR: [-1.5 - .12 * Math.sin(p * tau * 5) * hit, 0, .1], foreR: [-.1, 0, 0], weapon: [1.5, 0, 0], armL: [-1.25, 0, -.45], foreL: [-.5, 0, 0], legL: [-.25 * hit, 0, .05], shinL: [.2 * hit, 0, 0], legR: [.2 * hit, 0, 0], shinR: [.3 * hit, 0, 0],
  }
  if (kind === 'sound') {
    const grip: Pose = stance === 'wave'
      ? { armR: [-1.08, 0, -.22], foreR: [-1.07, 0, .04], weapon: [1.42, .33, 0] }
      : { armR: [-1, 0, .35], foreR: [-1.7, 0, 0] }
    return {
      ...flow, ...grip, lift: .05 * Math.abs(Math.sin(p * tau * 1.5)), torso: [.12 * hit - .08 * wind, .2 * Math.sin(p * tau), 0], head: [-.18 * hit, 0, .16 * Math.sin(p * tau * 1.5)],
      fingersL: 'open', armL: [-1.4 * hit, 0, .9 * hit + .3], foreL: [-.2, 0, 0], legL: [-.4 * hit, 0, 0], shinL: [.45 * hit, 0, 0], legR: [.1, 0, -.05],
    }
  }
  return {
    ...flow, lift: .1 * hit, torso: [-.16 * wind + .12 * hit, .35 * wind - .2 * hit, 0], head: [-.12 * hit, .1, 0],
    armR: [-2.9 * wind - 1.55 * hit, 0, -.2], foreR: [-.35 * wind, 0, 0], weapon: [1.15 * hit, 0, 0], fingersL: 'open', armL: [.35 * hit, 0, .6 + .5 * hit], foreL: [-.4, 0, 0], legL: [-.45 * hit, 0, 0], shinL: [.3 * hit, 0, 0], legR: [.35 * hit, 0, 0], shinR: [.4 * hit, 0, 0],
  }
}

/** Each attack throws the target around in its own way. */
export function hurt(kind: Attack | 'magic', p: number): Pose {
  const k = pulse(p, .22, 1)
  const wobble = Math.sin(p * tau * 3) * k
  const base: Pose = {
    fingersL: 'open', head: [-.32 * k, .1 * wobble, .16 * wobble], armL: [-.5 * k, 0, .3 + 1.2 * k], armR: [-.5 * k, 0, -.3 - 1.2 * k], foreL: [-.4, 0, 0], foreR: [-.4, 0, 0],
    earL: [-.7 * k, 0, 0], earR: [-.7 * k, 0, 0], tailL: [.4 * k, 0, .5 * k], tailR: [.4 * k, 0, -.5 * k], mane: [.3 * k, 0, 0], skirt: [.15 * k, 0, 0], legL: [-.45 * k, 0, .05 * k], shinL: [.6 * k, 0, 0], legR: [.05 * k, 0, -.08 * k], shinR: [.4 * k, 0, 0],
  }
  if (kind === 'palm') return { ...base, torso: [-.35 * k, 0, 0], forward: -.42 * k }
  if (kind === 'bubble') return { ...base, lift: .42 * k, torso: [-.05, .5 * wobble, .15 * wobble], forward: -.08 * k }
  if (kind === 'sound') return { ...base, torso: [-.1 * k, 0, .22 * wobble], forward: -.1 * k, squash: .1 * wobble }
  if (kind === 'staff') return { ...base, torso: [-.28 * k, 0, 0], forward: -.18 * k, squash: -.14 * pulse(p, .12, .5) }
  return { ...base, torso: [-.3 * k, .35 * k, 0], forward: -.24 * k, lift: .1 * k }
}

export function cheer(t: number): Pose {
  const hop = Math.abs(Math.sin(t * 5))
  const wave = .12 * Math.sin(t * 10)
  return {
    lift: .26 * hop, squash: -.07 * (1 - smooth(0, .3, hop)), spin: tau * smooth(.05, .75, t), torso: [-.06, 0, .08 * Math.sin(t * 5)], head: [-.1, 0, .14 * Math.sin(t * 5)],
    // Arms are shorter than the head is tall, so raised hands stay out to the side and in front of the hair.
    armL: [-.45, -.6, 1.38 + wave], armR: [-.45, .6, -1.38 + wave], foreL: [-.55, 0, .62 + wave], foreR: [-.55, 0, -.62 + wave], weapon: [1.6, 0, -1.1],
    fingersL: 'open',
    legL: [-.5 * hop, 0, .08], shinL: [1.05 * hop, 0, 0], legR: [.12 * hop, 0, -.08], shinR: [.75 * hop, 0, 0], skirt: [-.12 * hop, 0, 0], tailL: [0, 0, .4 * hop], tailR: [0, 0, -.4 * hop], mane: [.12 * hop, 0, 0],
    earL: [-.2 * hop, 0, 0], earR: [-.2 * hop, 0, 0], tail: [0, .5 * Math.sin(t * 9), 0], cape: [.6 * hop, 0, 0],
  }
}

/** One high jump with a turn, then a held pose: weapon up, fist on the hip. */
export function triumph(t: number): Pose {
  const air = Math.sin(Math.PI * smooth(.08, .62, t))
  const held = smooth(.5, .78, t)
  const beat = Math.sin(t * 3)
  return {
    lift: .5 * air, squash: -.1 * pulse(t, .06, .14) - .07 * pulse(t - .6, .06, .2), spin: tau * smooth(.12, .6, t),
    hips: [0, .05 * held, .08 * held], torso: [-.1 * held, .14 * held, -.08 * held + .015 * beat], head: [-.1 * held, -.1 * held, .14 * held],
    fingersL: 'fist',
    // The fist goes up and well out to the side, clear of the face and of a wide hat.
    armR: [-.35 * held - .8 * air, 0, -1.95 * held - .2], foreR: [-.25, 0, -.35 * held], weapon: [1.5 * held + .8 * (1 - held), 0, -.95 * held], armL: [.45 * held - .6 * air, 0, .95 * held + .4 * air], foreL: [-.4 * air, 0, -1.75 * held],
    legL: [-.7 * air + .02, .1, .12 * held], shinL: [1.1 * air, 0, 0], legR: [-.15 * air - .12 * held, -.22 * held, -.2 * held], shinR: [.8 * air + .2 * held, 0, 0],
    skirt: [-.3 * air, 0, 0], cape: [.7 * air + .1 * beat * held, 0, 0], mane: [.2 * air, 0, 0], tail: [.3 * air, .4 * Math.sin(t * 5), 0],
  }
}

/** Sits down on the floor, dizzy but unhurt. */
export function sit(t: number): Pose {
  const k = smooth(0, .4, t)
  return {
    lift: -.6 * k, torso: [.14 * k, 0, .05 * Math.sin(t * 2)], head: [.12 * k, .12 * Math.sin(t * 1.6), .14 * Math.sin(t * 2.2)],
    legL: [-1.5 * k, .1 * k, .26 * k], shinL: [.3 * k, 0, 0], legR: [-1.62 * k, -.1 * k, -.24 * k], shinR: [.62 * k, 0, 0], armL: [.35 * k, 0, .5], armR: [.35 * k, 0, -.5], foreL: [-.2, 0, 0], foreR: [-.3, 0, 0], weapon: [1.2 * k, -.9 * k, 0],
    skirt: [-.2 * k, 0, 0], earL: [.5 * k, 0, .3 * k], earR: [.5 * k, 0, -.3 * k], tail: [.3 * k, 0, 0], tailL: [0, 0, -.08], tailR: [0, 0, .08],
  }
}

export function bow(t: number): Pose {
  const k = pulse(t % 2.6, .5, 1.7)
  return { ...idle(t), hips: [0, 0, 0], legL: [0, 0, 0], legR: [0, 0, 0], shinR: [0, 0, 0], torso: [.55 * k, 0, 0], head: [.25 * k, 0, 0], armL: [-.2 * k, 0, .18], armR: [-.2 * k, 0, -.18] }
}

const axes = ['x', 'y', 'z'] as const
const springy = new Set<Joint>(['mane', 'cape', 'skirt', 'tail', 'earL', 'earR', 'tailL', 'tailR'])

/** Eyes hold on to the viewer, who stands at yaw 0, as far as they can turn. */
const eyeReach = { x: .038, y: .018 }
const neutral: P3 = [0, 0, 0]

// Exact damped motion over one frame, even when the software renderer takes a whole second.
function spring(dt: number, stiffness: number, drag: number) {
  const half = drag / 2
  const frequency = Math.sqrt(stiffness - half * half)
  const decay = Math.exp(-half * dt)
  const c = decay * Math.cos(frequency * dt)
  const s = decay * Math.sin(frequency * dt) / frequency
  return { position: c + half * s, velocity: c - half * s, travel: s, force: stiffness * s }
}

interface Follow { speed: Map<Joint, Vector3>; fore: Record<'L' | 'R', Vector3>; at: Vector3; velocity: Vector3; bend: Vector3; head: Vector3 }
const follows = new WeakMap<Puppet, Follow>()
const here = new Vector3()
const turned = new Vector3()

const down = new Vector3()
const palm = new Vector3()
const reach = new Quaternion()
/** How far a forearm turns: from the back of the hand in front to the palm in front. */
const [least, most] = [-.2, 3]

/** Turns the palm to the thigh when the arm hangs, half down when it points ahead, and forward when it is raised. */
function palmTurn(arm: Quaternion, fore: Quaternion, side: number, now?: number) {
  reach.copy(arm).multiply(fore)
  down.set(0, -1, 0).applyQuaternion(reach)
  const raised = smooth(-.1, .7, down.y)
  const ahead = Math.max(0, down.z)
  palm.set(-side * (1 - .7 * raised), -.7 * ahead, 1.1 * raised - .3 * (1 - raised) * (1 - ahead)).applyQuaternion(reach.invert())
  const turn = Math.atan2(-palm.x, -palm.z) * side
  if (turn >= least && turn <= most) return side * turn
  // Out of reach on both sides. Stay at the nearer end instead of swinging all the way round.
  return side * ((now === undefined ? turn > -Math.PI / 2 && turn < 0 : now * side < (least + most) / 2) ? least : most)
}

/** The hand trails behind the forearm and swings past when it stops. */
function moveHand(puppet: Puppet, side: 'L' | 'R', pose: Pose, last: Vector3, dt: number, speed: number) {
  const { joints, hands } = puppet
  const hand = hands?.[side]
  const arm = joints[`arm${side}`], fore = joints[`fore${side}`]
  const { rotation } = joints[`hand${side}`]
  const x = arm.rotation.x + fore.rotation.x, z = arm.rotation.z + fore.rotation.z
  const sign = side === 'L' ? 1 : -1
  const grips = hand?.holds && !pose[`fingers${side}`]
  const to = pose[side === 'L' ? 'handL' : 'handR']
  const own = !to && hand && !grips
  let flex = to ? to[0] : own ? .1 : neutral[0], lean = to ? to[2] : own ? 0 : neutral[2]
  let twist = to ? to[1] : own ? palmTurn(arm.quaternion, fore.quaternion, sign, dt > 0 ? rotation.y + (hand.holds ? sign * Math.PI / 2 : 0) : undefined) : neutral[1]
  // A hand made to hold things sits a quarter turn around the wrist.
  if (hand?.holds && !grips) {
    const before = flex
    flex = sign * lean
    lean = -sign * before
    twist -= sign * Math.PI / 2
  }
  let bend = flex, tilt = lean
  if (dt > 0) {
    const drag = hand?.holds ? .03 : .075
    const dx = clamp(drag * (last.x - x) / dt, -.32, .32), dz = clamp(drag * (last.z - z) / dt, -.32, .32)
    bend += dx * Math.cos(twist) - dz * Math.sin(twist)
    tilt += dx * Math.sin(twist) + dz * Math.cos(twist)
  }
  last.set(x, 0, z)
  const k = dt > 0 ? 1 - Math.exp(-speed * .7 * dt) : 1
  rotation.set(rotation.x + (bend - rotation.x) * k, rotation.y + (twist - rotation.y) * k, rotation.z + (tilt - rotation.z) * k)
  if (!hand) return
  const shape = pose[`fingers${side}`] ?? hand.rest
  hand.reach(typeof shape === 'string' ? handShapes[shape] : shape, dt, speed)
}

const farthest = .4
const neck = .6

/** How much the head has to turn so the face stays within a three-quarter view. */
function faceBack(angle: number) {
  const away = Math.atan2(Math.sin(angle), Math.cos(angle))
  const size = Math.abs(away)
  // A body that has turned its back keeps its head where it is.
  return -Math.sign(away) * Math.min(neck, Math.max(0, size - farthest)) * (1 - smooth(1.5, 2.3, size))
}

/** Moves joints toward the pose. A high `speed` snaps, a low one blends. Hair, ears and cloth lag and swing past. */
export function settle(puppet: Puppet, pose: Pose, dt: number, speed: number) {
  const { root, joints, ink } = puppet
  let follow = follows.get(puppet)
  if (!follow) follows.set(puppet, follow = { speed: new Map(), fore: { L: new Vector3(), R: new Vector3() }, at: new Vector3(), velocity: new Vector3(), bend: new Vector3(), head: new Vector3() })
  const still = dt <= 0
  const k = still ? 1 : 1 - Math.exp(-speed * dt)
  const hips = still ? 1 : 1 - Math.exp(-speed * 1.3 * dt)
  const neckTurn = still ? 1 : 1 - Math.exp(-speed * .82 * dt)
  const elbow = still ? 1 : 1 - Math.exp(-speed * .78 * dt)
  const loose = spring(Math.max(0, dt), 130, 11)
  const lean = (joint: Joint) => joints[joint].rotation
  turned.set(lean('torso').x + lean('head').x, lean('torso').y + lean('head').y, lean('torso').z + lean('head').z)

  const turn = (name: Joint) => pose[name]?.[1] ?? 0
  const back = pose.viewer === undefined ? 0 : faceBack(root.rotation.y + turn('hips') + turn('torso') + turn('head') - pose.viewer)

  for (const name of jointNames) {
    if (name === 'handL' || name === 'handR') continue
    // Taking a list apart costs memory, and this runs hundreds of times per frame.
    const to = pose[name] ?? neutral, x = to[0], y = to[1], z = to[2]
    const { rotation } = joints[name]
    if (!springy.has(name)) {
      const blend = name === 'hips' ? hips : name === 'head' ? neckTurn
        : name === 'foreL' || name === 'foreR' ? elbow : k
      const yaw = name === 'head' ? y + back : y
      rotation.set(rotation.x + (x - rotation.x) * blend, rotation.y + (yaw - rotation.y) * blend,
        rotation.z + (z - rotation.z) * blend)
      continue
    }
    let swing = follow.speed.get(name)
    if (!swing) follow.speed.set(name, swing = new Vector3())
    if (still) {
      swing.set(0, 0, 0)
      rotation.set(x, y, z)
      continue
    }
    const dx = rotation.x - x, dy = rotation.y - y, dz = rotation.z - z
    rotation.set(
      x + dx * loose.position + swing.x * loose.travel,
      y + dy * loose.position + swing.y * loose.travel,
      z + dz * loose.position + swing.z * loose.travel,
    )
    swing.set(swing.x * loose.velocity - dx * loose.force, swing.y * loose.velocity - dy * loose.force,
      swing.z * loose.velocity - dz * loose.force)
  }

  moveHand(puppet, 'L', pose, follow.fore.L, dt, speed)
  moveHand(puppet, 'R', pose, follow.fore.R, dt, speed)

  const [ax, ay] = pose.eyes ?? [-.05 * (root.rotation.y + lean('hips').y + turned.y - (pose.viewer ?? 0)), .04 * turned.x]
  const jump = still ? 1 : 1 - Math.exp(-42 * dt)
  puppet.gaze.x += (clamp(ax, -eyeReach.x, eyeReach.x) - puppet.gaze.x) * jump
  puppet.gaze.y += (clamp(ay, -eyeReach.y, eyeReach.y) - puppet.gaze.y) * jump

  // Loose ends trail behind the body: opposite to its speed, and to the way the head turns.
  root.getWorldPosition(here)
  if (still || !follow.at.lengthSq()) {
    follow.velocity.set(0, 0, 0)
    follow.bend.set(0, 0, 0)
  } else {
    const { velocity, bend, head, at } = follow
    const angle = -root.rotation.y
    const vx = (here.x - at.x) / dt
    const vz = (here.z - at.z) / dt
    const goal = [
      -.2 * (vx * Math.cos(angle) + vz * Math.sin(angle)) - .12 * (turned.z - head.z) / dt,
      Math.min(0, .16 * -(here.y - at.y) / dt) + .1 * Math.max(0, -(here.y - at.y) / dt),
      -.2 * (vz * Math.cos(angle) - vx * Math.sin(angle)) + .1 * (turned.x - head.x) / dt,
    ]
    const cloth = spring(dt, 70, 8)
    axes.forEach((axis, i) => {
      const target = clamp(goal[i], -.55, .55)
      const delta = bend[axis] - target
      bend[axis] = target + delta * cloth.position + velocity[axis] * cloth.travel
      velocity[axis] = velocity[axis] * cloth.velocity - delta * cloth.force
    })
    ink.breeze.value += dt
  }
  follow.at.copy(here)
  follow.head.copy(turned)
  ink.bend.value.copy(follow.bend)

  const squash = 1 + (pose.squash ?? 0)
  root.scale.y += (squash - root.scale.y) * k
  root.scale.x = root.scale.z = 1 / Math.sqrt(root.scale.y)
}
