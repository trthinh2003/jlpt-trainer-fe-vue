import { idle, type Pose } from '@/features/characters/doll/poses'
import { smooth } from '@/shared/engine/math'
import type { P3 } from '@/shared/engine/sculpt'
import type { Manner } from '../talks'

const mirror = ([x, y, z]: P3): P3 => [x, -y, -z]
const both = (arm: P3, fore: P3): Partial<Pose> => ({ armL: arm, armR: mirror(arm), foreL: fore, foreR: mirror(fore), handL: undefined })
const between = (a: P3, b: P3, k: number): P3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]

const loose = both([-.05, -.1, .24], [-.3, 0, -.1])
const clasped = both([-.42, 0, .14], [-.95, 0, -.62])
const upright: Partial<Pose> = { legL: [0, .05, 0], legR: [0, -.05, 0], shinL: [0, 0, 0], shinR: [0, 0, 0], hips: [0, 0, 0] }

const rest = (t: number): Pose => ({ ...idle(t, 'aloof'), ...loose, fingersL: 'relax', fingersR: 'relax', eyes: undefined })
/** `t` counts from the moment the manner began. */
export const manners: Record<Manner, (t: number) => Pose> = {
  rest,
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
