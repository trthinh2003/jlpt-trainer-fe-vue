import { idle, type Pose } from '@/features/characters/doll/poses'
import { smooth } from '@/shared/engine/math'
import type { P3 } from '@/shared/engine/sculpt'
import type { Manner } from '../talks'

const mirror = ([x, y, z]: P3): P3 => [x, -y, -z]
const both = (arm: P3, fore: P3): Partial<Pose> => ({ armL: arm, armR: mirror(arm), foreL: fore, foreR: mirror(fore), handL: undefined })
const between = (a: P3, b: P3, k: number): P3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]

const handle: Pose['fingersR'] = [
  [.72, .54, .45, -.24], [.45, 1.15, .92, -.03], [.5, 1.24, .87, 0], [.35, 1.17, .88, .012], [.04, 1.18, .77, .04],
]
const loose = both([-.05, -.1, .24], [-.3, 0, -.1])
const clasped = both([-.42, 0, .14], [-.95, 0, -.62])
const upright: Partial<Pose> = { legL: [0, .05, 0], legR: [0, -.05, 0], shinL: [0, 0, 0], shinR: [0, 0, 0], hips: [0, 0, 0] }

const rest = (t: number): Pose => ({ ...idle(t, 'aloof'), ...loose, fingersL: 'relax', fingersR: 'relax', eyes: undefined })
const phoneGrip: Pose['fingersR'] = [
  [.52, .6, .45, 1.42], [.1, .44, .69, -.07], [.07, .49, .81, 0], [.16, .56, .84, .016], [.02, .12, .27, .11],
]
const luggage: Pose = {
  ...upright, torso: [0, 0, 0], armR: [-.28, 0, -.4], foreR: [-.31, 0, .06],
  handR: [.32, -1.696, -.607], fingersR: handle,
}
const phone = (raise: number): Pose => ({
  armR: [-.73, 0, -.23], foreR: [-.72 - .52 * raise, 0, .29],
  handR: between([.81, -2.06, -.21], [.476, -2.5, -.683], raise), fingersR: phoneGrip,
})
/** `t` counts from the moment the manner began. */
export const manners: Record<Manner, (t: number) => Pose> = {
  rest,
  watch(t) {
    const k = smooth(-.78, .14, Math.cos(t * 1.21))
    return {
      ...rest(t), ...upright, head: [.04 + .29 * k, .14 * k, -.048], torso: [.048 * k, -.12 * k, 0],
      armL: between([-.05, 0, .23], [-.87, 0, .21], k), foreL: between([-.25, 0, -.08], [-1.36, 0, -1.05], k),
      handL: [.04, 1.42, -.08], fingersL: 'soft', armR: [-.04, 0, -.49], foreR: [-.39, 0, .09],
    }
  },
  phone(t) {
    const k = smooth(-.92, -.16, Math.cos(.86 * t))
    return { ...rest(t), ...upright, ...phone(k), torso: [.02, .08, -.02], head: [.04 + k * .26, -.15 * k, -.05], eyes: [0, -.02 * k] }
  },
  check(t) {
    const k = smooth(-.65, .42, Math.cos(1.38 * t))
    return {
      ...rest(t), ...upright, fingersR: 'point', torso: [0, -.28 - .52 * k, 0], head: [.09 - .14 * k, -.54 * k, 0],
      armR: between([-.18, 0, -.35], [-1.49, -.68, -.28], k), foreR: between([-.84, 0, .19], [-.14, 0, .04], k),
    }
  },
  luggage: t => ({ ...rest(t), ...luggage, head: [.1 + .033 * Math.sin(t * 1.7), .12 * Math.cos(t), -.06] }),
  grill(t) {
    const lift = smooth(-.45, .5, Math.sin(t * 2.2))
    return {
      ...rest(t), ...upright, torso: [.025, .47, 0], head: [.13 - lift * .12, -.17 + .52 * lift, .04],
      armR: [-.74 - .24 * lift, 0, -.35], foreR: [-.88 - .16 * lift, 0, .08],
      handR: [-.32 + 1.08 * lift, -.29, .06], fingersR: handle,
    }
  },
  stir(t) {
    const a = t * 2.55
    return {
      ...rest(t), ...upright, torso: [.052, .47, 0], head: [.11 + .04 * Math.sin(t), .04 + .22 * Math.sin(t), -.04],
      armR: [-1.08 - .17 * Math.sin(a), 0, -.43], foreR: [-.98, 0, .06 + .17 * Math.cos(a)],
      handR: [.2, -1.29, -.08], fingersR: handle, armL: [.18, 0, .95], foreL: [-.33, 0, -1.68],
    }
  },
  fan(t) {
    const wave = Math.sin(5.3 * t) * (.6 + .4 * Math.cos(t * .96))
    return {
      ...rest(t), ...upright, head: [.04, .075 * Math.sin(t), .075], torso: [0, .055, -.02],
      armR: [-.67, 0, -.64], foreR: [-1.24 - .12 * wave, 0, .14],
      handR: [0, -1.49, -.36 + .36 * wave], fingersR: handle, mood: 'smile',
    }
  },
  /** Hands folded in front, like shop staff. */
  serve: t => ({
    ...idle(t), ...upright, ...clasped, fingersL: 'soft', fingersR: 'soft',
    torso: [.03 + .01 * Math.sin(t * 2), 0, 0], head: [.05, 0, .03 * Math.sin(t * .9)], eyes: undefined,
  }),
  /** One hand opens and sinks again with the rhythm of the sentence. */
  talk(t) {
    const beat = t % 2.6, k = smooth(.1, .5, beat) * (1 - smooth(1.5, 2.1, beat))
    return {
      ...rest(t), armL: between([-.08, -.1, .2], [-.5, -.15, .3], k), foreL: between([-.35, 0, -.1], [-1.2, 0, .1], k), fingersL: k > .3 ? 'open' : 'relax',
      head: [.02 + .03 * Math.sin(t * 7) * k, .05 * Math.sin(t * 1.7), .05 * Math.sin(t * 2.3)], torso: [.02, .06 * k, -.02],
    }
  },
  guide(t) {
    const k = smooth(0, .45, t)
    return {
      ...rest(t), fingersR: 'point', armR: between([-.05, .1, -.24], [-1.42, .18, -.34 + .03 * Math.sin(t * 2.4)], k), foreR: between([-.3, 0, .1], [-.16, 0, 0], k),
      torso: [.02, .16 * k, 0], head: [0, -.34 * k * (Math.sin(t * 1.5) > .1 ? 1 : .1), .04],
    }
  },
  agree: t => ({ ...rest(t), ...clasped, head: [.1 + .1 * Math.sin(t * 9) * (1 - smooth(.5, 1.2, t)), 0, .06], mood: 'joy', fingersL: 'soft', fingersR: 'soft' }),
  puzzled: t => ({ ...rest(t), head: [.02, .04, .24 * smooth(0, .3, t)], torso: [.03, 0, .04], armL: [-.4, -.2, .34], foreL: [-1.1, 0, .2], fingersL: 'open', mood: 'half' }),
  hello: t => ({ ...rest(t), fingersR: 'open', armR: [-.3, .58, -1.1], foreR: [-.5, 0, -.5 - .22 * Math.sin(t * 7)], handR: [0, -2.5, .3], mood: 'smile' }),
}

/** Keep the tool in the right hand and gesture with the free one. */
export function residentPose(waits: Manner, action: Manner, t: number, speaking: boolean): Pose {
  const pose = manners[action](t)
  if (!speaking || (waits !== 'grill' && waits !== 'stir' && waits !== 'fan' && waits !== 'phone' && waits !== 'luggage')) return pose
  const wave = action === 'hello' || action === 'guide'
  const hand: Pose = waits === 'fan' ? manners.fan(t) : {}
  if (wave) {
    pose.armL = mirror(pose.armR!)
    pose.foreL = mirror(pose.foreR!)
    pose.handL = pose.handR && mirror(pose.handR)
    pose.fingersL = pose.fingersR
  }
  if (waits === 'luggage') return { ...pose, ...luggage }
  if (waits === 'phone') return { ...pose, ...phone(0) }
  if (waits === 'grill') {
    hand.armR = [-.58, 0, -.33]
    hand.foreR = [-1.24, 0, .09]
    hand.handR = [.08, .82, .04]
  } else if (waits === 'stir') {
    hand.armR = [-.28, 0, -.58]
    hand.foreR = [-.9, 0, .14]
    hand.handR = [.18, -1.31, 0]
  }
  return { ...pose, armR: hand.armR, foreR: hand.foreR, handR: hand.handR, fingersR: handle }
}
