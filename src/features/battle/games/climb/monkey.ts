import { createPuppet, jointNames, type Joint, type Puppet } from '@/features/characters/doll/doll'
import type { FaceStyle } from '@/features/characters/doll/face'
import { polish } from '@/features/characters/doll/finish'
import type { Pose } from '@/features/characters/doll/poses'
import { ball, fade, leaf, lock, petal, plate, Sculpt, surface, turned, type P3 } from '@/shared/engine/sculpt'
import { inked } from '@/shared/engine/toon'
import { clamp, pulse, smooth } from '@/shared/engine/math'
import { facePatch, headShape, onHead } from './monkeyHead'
import { dressMonkey } from './monkeyCostume'
import type { Outfit } from './outfits'

const face: FaceStyle = {
  iris: ['#4a1f14', '#b5602c', '#ffd27a'], lash: '#4b2620', brow: '#7a4028', mouth: 'smile', mask: '#ffe3c4', blush: '#ff7d7d',
}
const rig: Record<Joint, [Joint | null, P3]> = {
  hips: [null, [0, .34, 0]], torso: ['hips', [0, 0, 0]], head: ['torso', [0, .36, .01]],
  skirt: ['hips', [0, 0, 0]], cape: ['torso', [0, .32, -.08]], tail: ['hips', [0, .02, -.15]], mane: ['head', [0, .43, 0]],
  earL: ['head', [.48, .5, -.04]], earR: ['head', [-.48, .5, -.04]], tailL: ['head', [0, 0, 0]], tailR: ['head', [0, 0, 0]],
  armL: ['torso', [.17, .28, 0]], armR: ['torso', [-.17, .28, 0]], foreL: ['armL', [0, -.2, 0]], foreR: ['armR', [0, -.2, 0]],
  legL: ['hips', [.1, -.02, .02]], legR: ['hips', [-.1, -.02, .02]], shinL: ['legL', [0, -.2, 0]], shinR: ['legR', [0, -.2, 0]],
  handL: ['foreL', [0, -.17, 0]], handR: ['foreR', [0, -.17, 0]], weapon: ['handR', [0, -.06, .02]],
}
const fur = '#a9683f'
const dark = '#7f4a2f'
const cream = '#ffe3c4'

/** Saru, the climber. Uses the same joints as the dolls so poses can be shared. */
export function createMonkey(outfit: Outfit = 'forest'): Puppet {
  const { puppet, head } = createPuppet(face, rig, [0, .43, 0], facePatch())
  head.scale.setScalar(.88)
  const parts = Object.fromEntries(jointNames.map(joint => [joint, new Sculpt()])) as Record<Joint, Sculpt>
  const skull = new Sculpt().add(headShape(), fade('#bd7848', fur, .5, -.3), {}, surface.hair)
  if (outfit !== 'sailor' && outfit !== 'scout') {
    for (const [x, height, lean] of [[-.09, .2, -.1], [.02, .27, .02], [.12, .17, .14]])
      skull.add(lock([[x, .47, .12], [x + lean * .3, .52 + height * .6, .14], [x + lean * 1.4, .52 + height, .24]], [.07, .065, .004], { flat: .55 }), '#bd7848', {}, surface.hair)
  }
  if (outfit === 'forest') {
    // Leaf crown with a hibiscus over one ear.
    for (let i = 0; i < 7; i++) {
      const a = -1.5 + i * .5
      skull.add(plate(leaf(.13), .015, .005).rotateZ(i % 2 ? -.9 : .9), i % 2 ? '#86d36a' : '#5fb85a', { at: onHead(a, .33, .035), turn: [-.35, a, 0] })
    }
    for (let i = 0; i < 5; i++) skull.add(plate(petal(.13), .025, .01).rotateZ(Math.PI * 2 * i / 5), '#ff6f91', { at: onHead(.72, .34, .09), turn: [-.35, .72, 0] })
    skull.add(ball(.038), '#ffe27a', { at: onHead(.72, .345, .14) })
  } else dressMonkey(outfit, skull, parts)
  polish(puppet.ink, { shade: [.6, .4, .46], glow: [1, .82, .62] })
  head.add(inked(skull.build()!, puppet.ink))

  for (const [name, side] of [['earL', 1], ['earR', -1]] as const) {
    parts[name].add(ball(.19, .2, .075, 2.1), fur, { at: [side * .08, 0, 0], turn: [0, side * .35, 0] })
    parts[name].add(ball(.125, .135, .05, 2.1), '#ffb9a3', { at: [side * .09, -.005, .045], turn: [0, side * .35, 0] })
  }
  parts.torso.add(turned([[.06, .4], [.13, .35], [.185, .22], [.215, .06], [.18, -.08], [0, -.13]], { smooth: 20, square: 2.35, depth: .88 }), fur)
  if (outfit === 'forest') {
    parts.torso.add(ball(.145, .18, .08, 2.2), cream, { at: [0, .1, .128] })
    parts.torso.add(turned([[.1, .42], [.19, .4], [.215, .34], [.18, .29], [.1, .29]], { smooth: 14, segments: 20, depth: .9 }), '#ff5d5d')
    parts.torso.add(ball(.05, .05, .045), '#ffd257', { at: [0, .3, .2] }, surface.gem)
    parts.cape.add(lock([[.04, .02, -.06], [.12, -.06, -.17], [.08, -.24, -.25], [.17, -.4, -.3]], [.05, .075, .085, .1], { flat: .22 }), '#ff5d5d')
  }
  parts.tail.add(lock([[0, 0, 0], [.03, -.08, -.2], [.12, .08, -.42], [.2, .38, -.46], [.12, .58, -.34], [-.02, .5, -.28], [.04, .38, -.32]],
    [.05, .048, .046, .046, .044, .042, .036], { flat: 1, steps: 30, sides: 10, around: [0, .2, 0] }), fade(dark, fur, .6, .1))
  for (const side of ['L', 'R'] as const) {
    const s = side === 'L' ? 1 : -1
    const limb = (length: number, r: number) => turned([[0, .04], [r, .015], [r, -length * .5], [r * .9, -length], [0, -length - .03]], { smooth: 12, segments: 14, square: 2.5 })
    parts[`arm${side}`].add(limb(.2, .062), fur)
    parts[`fore${side}`].add(limb(.17, .056), fur)
    parts[`hand${side}`].add(ball(.075, .075, .066, 2.4, 16), cream, { at: [0, -.045, .005] })
      .add(ball(.026, .045, .026, 2.2, 10), cream, { at: [s * -.062, -.02, .03], turn: [0, 0, s * -.5] })
    parts[`leg${side}`].add(limb(.2, .075), fur).add(ball(.095, .06, .15, 2.5, 18), cream, { at: [0, -.265, .055] })
  }
  for (const joint of jointNames) {
    const geometry = parts[joint].build()
    if (geometry) puppet.joints[joint].add(inked(geometry, puppet.ink))
  }
  return puppet
}

/** Hop between branches: crouch, reach up hand over hand, land. `side` is the direction of travel. */
export function climb(p: number, side: number): Pose {
  const crouch = pulse(p, .1, .24) + pulse(clamp((p - .78) / .22), .35, 1)
  const air = smooth(.12, .3, p) * (1 - smooth(.72, .86, p))
  const reach = Math.sin(p * Math.PI * 4)
  return {
    squash: -.2 * crouch + .1 * air, torso: [.12 * air, 0, 0], head: [-.35 * air + .15 * crouch, 0, -.12 * side * air],
    armL: [-2.75 * air + .4 * reach * air, 0, .3], armR: [-2.75 * air - .4 * reach * air, 0, -.3], foreL: [-.3 * air, 0, 0], foreR: [-.3 * air, 0, 0],
    legL: [-.9 * crouch - .7 * air * Math.max(0, reach), 0, .12], legR: [-.9 * crouch - .7 * air * Math.max(0, -reach), 0, -.12],
    tail: [-.6 * air, .3 * side * air, 0], cape: [.8 * air, 0, 0], earL: [0, 0, -.25 * air], earR: [0, 0, .25 * air],
  }
}

export function bonked(p: number): Pose {
  const k = pulse(p, .12, 1)
  return {
    squash: -.3 * pulse(p, .08, .4), torso: [.2 * k, 0, .12 * Math.sin(p * 20) * k], head: [.35 * pulse(p, .1, .5), 0, .22 * Math.sin(p * 18) * k],
    armL: [-.5 * k, 0, .4 + 1.1 * k], armR: [-.5 * k, 0, -.4 - 1.1 * k], legL: [0, 0, .2 * k], legR: [0, 0, -.2 * k], earL: [0, 0, -.5 * k], earR: [0, 0, .5 * k],
  }
}

export function perch(t: number): Pose {
  const breath = Math.sin(t * 2.6)
  return {
    squash: .014 * breath, torso: [.03, .06 * Math.sin(t * 1.1), 0], head: [-.05 + .03 * Math.sin(t * 1.5), .12 * Math.sin(t * .9), .06 * Math.sin(t * 1.3)],
    armL: [-.1, 0, .35 + .05 * breath], armR: [-.1, 0, -.35 - .05 * breath], foreL: [-.5, 0, 0], foreR: [-.5, 0, 0], legL: [0, 0, .08], legR: [0, 0, -.08],
    tail: [.08 * Math.sin(t * 2), .35 * Math.sin(t * 1.7), 0], earL: [0, 0, -.06 * Math.sin(t * 2.3)], earR: [0, 0, .06 * Math.sin(t * 2.3)],
  }
}
