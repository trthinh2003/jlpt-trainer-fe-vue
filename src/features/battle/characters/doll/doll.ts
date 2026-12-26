import {
  Color, Group, Mesh, type BufferGeometry, type Object3D, type Vector2,
} from 'three'
import { fabrics, type Attack, type Look } from '../avatars'
import { boyFringes, buildBoyBody, buildBoyHair, buildBoyHeadwear, buildDragonTail } from './boys'
import { designs, type Design, type DollName } from './designs'
import type { FaceStyle, Mood } from './face'
import { createFace } from './faceMesh'
import { headShape, onHead, scalp, skinPaint } from './head'
import {
  ball, fade, heart, leaf, lock, mirror, moon, plate, Sculpt, star, surface, turned, type P3, type Paint,
} from '../../engine/sculpt'
import { bow, buildHand, drape, flower, gold, hairPaint } from './parts'
import { createInk, inked, type Ink } from '../../engine/toon'

export const jointNames = [
  'hips', 'torso', 'head', 'skirt', 'mane', 'cape', 'tail', 'earL', 'earR', 'tailL', 'tailR',
  'armL', 'armR', 'foreL', 'foreR', 'legL', 'legR', 'shinL', 'shinR', 'weapon',
] as const
export type Joint = typeof jointNames[number]

export interface Puppet {
  root: Group
  joints: Record<Joint, Group>
  ink: Ink
  /** Where the eyes point, in head units. Positive x is the character's left. */
  gaze: Vector2
  express: (mood: Mood) => void
  dispose: () => void
}

export function releaseTree(root: Object3D) {
  root.traverse(node => { if (node instanceof Mesh) (node.geometry as BufferGeometry).dispose() })
}

/** Wires joints, face textures and cleanup. Shared by the dolls and the monkey. */
export function createPuppet(style: FaceStyle, parents: Record<Joint, [Joint | null, P3]>, headAt: P3) {
  const root = new Group()
  const joints = {} as Record<Joint, Group>
  const ink = createInk()
  for (const name of jointNames) {
    const [parent, at] = parents[name]
    joints[name] = new Group()
    joints[name].position.set(...at)
    ;(parent ? joints[parent] : root).add(joints[name])
  }
  const head = new Group()
  head.position.set(...headAt)
  joints.head.add(head)
  const face = createFace(style)
  head.add(face.group)
  const puppet: Puppet = {
    root, joints, ink, gaze: face.gaze, express: face.express,
    dispose() {
      releaseTree(root)
      face.dispose()
      for (const material of [ink.body, ink.outline]) material?.dispose()
    },
  }
  puppet.express('calm')
  return { puppet, head }
}

const rig: Record<Joint, [Joint | null, P3]> = {
  hips: [null, [0, .74, 0]], torso: ['hips', [0, .02, 0]], head: ['torso', [0, .4, .01]],
  skirt: ['hips', [0, .06, 0]], cape: ['torso', [0, .35, -.1]], tail: ['hips', [0, .02, -.16]],
  mane: ['head', [0, .5, 0]], earL: ['head', [.33, .92, -.02]], earR: ['head', [-.33, .92, -.02]],
  tailL: ['head', [.6, .72, -.12]], tailR: ['head', [-.6, .72, -.12]],
  armL: ['torso', [.158, .312, 0]], armR: ['torso', [-.158, .312, 0]],
  foreL: ['armL', [0, -.19, 0]], foreR: ['armR', [0, -.19, 0]],
  legL: ['hips', [.088, -.02, 0]], legR: ['hips', [-.088, -.02, 0]],
  shinL: ['legL', [0, -.33, 0]], shinR: ['legR', [0, -.33, 0]],
  weapon: ['foreR', [0, -.23, .02]],
}
const headAt: P3 = [0, .5, 0]
/** The head takes about 45% of the height, close to a chibi figure. */
const headScale = .87

/** Fringe strands: azimuth at the crown, middle and tip, tip height, width, and how far the strand floats. */
const fringes: Record<Design['fringe'], [number, number, number, number, number, number][]> = {
  ...boyFringes,
  swept: [
    [.22, -.96, -1.28, -.36, .105, 0], [.24, -.76, -1.06, -.13, .115, .022], [.27, -.5, -.78, .035, .12, 0], [.3, -.3, -.54, .075, .105, .034],
    [.33, -.1, -.3, .0, .1, 0], [.35, .05, -.09, -.13, .088, .03], [.38, .22, .13, -.02, .075, 0], [.42, .5, .46, .085, .1, .022],
    [.46, .72, .76, .015, .115, 0], [.49, .92, 1.04, -.14, .105, .026], [.52, 1.06, 1.28, -.36, .095, 0],
  ],
  split: [
    [-.1, -1.02, -1.28, -.36, .1, .02], [-.08, -.82, -1.06, -.13, .115, 0], [-.05, -.58, -.82, .02, .12, .028], [-.03, -.36, -.56, .075, .105, 0],
    [-.02, -.18, -.31, .01, .092, .03], [.0, -.03, -.09, -.14, .085, .008], [.03, .13, .17, -.07, .075, .036], [.05, .34, .5, .07, .108, 0],
    [.07, .58, .8, .01, .118, .028], [.09, .82, 1.05, -.14, .115, 0], [.12, 1.02, 1.28, -.36, .1, .02],
  ],
  blunt: [
    [-.7, -.98, -1.06, -.1, .1, .02], [-.54, -.74, -.8, .035, .108, 0], [-.4, -.53, -.56, .06, .1, .024], [-.25, -.33, -.35, .045, .105, 0], [-.1, -.13, -.13, .02, .1, .028],
    [.05, .06, .04, -.05, .078, .004], [.19, .25, .27, .045, .1, .026], [.34, .45, .48, .065, .105, 0], [.49, .64, .7, .04, .108, .024], [.66, .86, .9, .015, .1, 0], [.74, 1.02, 1.1, -.12, .095, .02],
  ],
  wild: [
    [-.3, -.98, -1.32, -.3, .105, .02], [-.24, -.78, -1.12, -.08, .11, 0], [-.18, -.54, -.86, .05, .115, .034], [-.12, -.34, -.6, .1, .1, 0], [-.06, -.16, -.36, .03, .092, .03],
    [.0, .0, -.06, -.12, .09, .012], [.06, .16, .2, -.03, .08, .038], [.12, .34, .5, .1, .1, 0], [.17, .54, .82, .035, .112, .034], [.24, .78, 1.08, -.08, .112, 0], [.32, 1.0, 1.3, -.32, .1, .02],
  ],
}

function buildHair(design: Design, head: Sculpt, pieces: Record<'mane' | 'tailL' | 'tailR', Sculpt>) {
  const { hair, style } = design
  const top = hairPaint(hair, .5, -.8)
  // Bangs run through the whole gradient, so their tips catch the light.
  const fringe = hairPaint([hair[0], hair[1], new Color(hair[1]).lerp(new Color(hair[2]), .55).getStyle()], .46, -.22)
  const glossy = surface.hair
  head.add(scalp(style === 'fluffy' ? .085 : .07, style === 'bun' ? -.3 : design.boy ? -.34 : -.42), top, {}, glossy)
  for (const [a, b, c, end, width, float] of fringes[design.fringe]) {
    // Lift only the locks over the eyes. Keep the long central and side strands.
    const tip = !design.boy && Math.abs(c) > .23 && Math.abs(c) < .91 ? end + .044 : end
    const path = [onHead(a, .5, .12), onHead(a * .4 + b * .6, .41, .125 + float * .6), onHead(b, .24, .1 + float), onHead((b + c) / 2, tip * .55 + .09, .072 + float), onHead(c, tip, .04 + float * .5)]
    const taper = design.fringe === 'blunt' && Math.abs(b) > .1 ? [.95, 1, 1, .8, .012] : [.95, 1, .8, .42, .003]
    head.add(lock(path, [.045, ...taper.map(k => k * width)], { flat: .5, combed: true, steps: 18 }), fringe, {}, glossy)
  }
  if (design.boy) return buildBoyHair(design, head, pieces.mane)
  const reach = { long: -.72, wavy: -.6, twin: -.42, bun: -.5, fluffy: -.42, bob: -.5, loops: -.32 }[style as 'long']
  for (const side of [-1, 1]) {
    const lockAt = (inset: number, end: number, curl: number, width: number) => head.add(lock(mirror([
      onHead(1.04, .38, .08), onHead(1.24, .08, .1), [.61 - inset, -.22, .2 - inset], [.6 - inset, (end - .22) / 2, .17 - inset], [.53 - inset + curl, end, .22 - inset],
    ], side), [.05, width, width, width * .72, .004], { flat: .46, combed: true, steps: 18, around: 'axis' }), top, {}, glossy)
    lockAt(0, reach, .03, .105)
    lockAt(.05, reach * .74, -.07, .085)
  }
  // A springy strand on the crown and a small one beside it.
  head.add(lock([[.04, .57, .02], [.08, .73, .04], [-.02, .83, .1], [-.16, .8, .16], [-.23, .69, .2]], [.035, .042, .038, .024, .003], { flat: .5, sides: 12 }), top, {}, glossy)
  head.add(lock([[.06, .57, .0], [.13, .69, .02], [.22, .73, .06], [.29, .69, .1]], [.03, .032, .022, .003], { flat: .5, sides: 12 }), top, {}, glossy)

  const mane = pieces.mane
  const back = (azimuth: number, length: number, spread: number, width: number, curl = 0, wave = 0) => {
    const [x, , z] = onHead(azimuth, 0, .06)
    const out = 1 + spread
    // Hair behind the head sits in shadow, which lifts the face forward.
    const paint = hairPaint(hair, .3, -length)
    const shadowed: Paint = (point, color) => {
      if (typeof paint !== 'string') paint(point, color)
      color.multiplyScalar(point.z > -.1 ? .9 : .97)
    }
    mane.add(lock([
      onHead(azimuth, .32, .05), onHead(azimuth, -.02, .09), [x * 1.02 + wave, -.4, z * 1.04],
      [x * out - wave, -.4 - (length - .4) * .55, z * out], [x * (out + curl), -length, z * (out + curl)],
    ], [.09, width, width, width * .78, .005], { flat: .42, combed: true, steps: 18, around: 'axis' }), shadowed, {}, glossy)
  }
  if (style === 'long') for (let i = 0; i < 9; i++) back(1.62 + i * .407, 1.12 - Math.abs(i - 4) * .05, .06, .16, .16)
  if (style === 'wavy') for (let i = 0; i < 9; i++) back(1.55 + i * .425, 1.02 - Math.abs(i - 4) * .05, .2, .165, -.12, .06 * (i % 2 ? 1 : -1))
  if (style === 'bob') for (let i = 0; i < 9; i++) back(1.5 + i * .438, .62, .08, .16, -.34)
  if (style === 'fluffy') for (let i = 0; i < 9; i++) back(1.5 + i * .438, .5 + (i % 2) * .1, .16, .16, .3)
  if (style === 'twin' || style === 'bun' || style === 'loops') for (let i = 0; i < 7; i++) back(1.75 + i * .464, .44, .0, .15, -.16)
  if (style === 'bun') {
    mane.add(ball(.24, .215, .24, 2.2), hairPaint(hair, .8, .15), { at: [.24, .56, -.3] }, glossy)
    mane.add(lock([[.02, .56, -.3], [.24, .44, -.06], [.47, .56, -.3], [.24, .68, -.54], [.02, .56, -.3]], [.05, .06, .06, .06, .05], { around: [.24, .56, -.3] }), hair[2], {}, glossy)
    for (const [x, y] of [[.5, .74], [.02, .82]]) mane.add(lock([[.24, .62, -.34], [x * .9, y, -.42], [x * 1.1, y - .1, -.52]], [.05, .05, .003]), hair[1], {}, glossy)
  }
  for (const [name, side] of [['tailL', 1], ['tailR', -1]] as const) {
    const tail = pieces[name]
    if (style === 'twin') {
      const strand = (path: P3[], widths: number[]) =>
        tail.add(lock(mirror(path, side), widths, { flat: .62, around: [side * .1, -.5, -3], steps: 24, combed: true }), hairPaint(hair, .1, design.headwear === 'headset' ? -1.67 : -1.25), {}, glossy)
      if (design.headwear === 'headset') {
        // Lyra's ribbons of hair separate into a long S and two lighter curls.
        strand([[-.08, .04, 0], [.15, .13, -.02], [.32, -.21, -.06], [.41, -.82, -.04], [.6, -1.34, .1], [.53, -1.65, .23], [.38, -1.74, .22]], [.085, .153, .185, .174, .125, .058, .002])
        strand([[-.05, .02, .05], [.12, .02, .13], [.21, -.5, .11], [.29, -1, .1], [.22, -1.26, .19], [.09, -1.34, .25]], [.06, .11, .14, .105, .064, .002])
        strand([[-.04, .04, -.08], [.21, .04, -.14], [.45, -.5, -.18], [.68, -1, -.12], [.85, -1.14, .02]], [.08, .115, .126, .076, .002])
        bow(tail, [side * .065, .105, .125], [-.24, side * .54, side * -.52], .136, design.accent, gold)
        continue
      }
      strand([[-.06, .02, 0], [.17, .08, -.02], [.36, -.26, 0], [.34, -.72, .02], [.24, -1.08, .06], [.36, -1.36, .1]], [.07, .14, .175, .165, .11, .004])
      strand([[-.04, -.02, .05], [.13, -.06, .12], [.25, -.44, .14], [.2, -.84, .14], [.06, -1.08, .16], [.08, -1.26, .22]], [.06, .11, .135, .12, .07, .004])
      strand([[-.04, .03, -.06], [.22, .04, -.12], [.45, -.34, -.12], [.47, -.7, -.1], [.42, -.98, -.08], [.6, -1.14, -.04]], [.06, .1, .13, .115, .07, .004])
      tail.add(ball(.075, .1, .1, 2.6), design.accent, { at: [side * .02, .02, 0] })
      for (const turn of [.9, -.9]) tail.add(plate(heart(.065), .05), design.accent, { at: [side * .07, .02 + turn * .07, .1], turn: [0, side * .5, turn * 1.7] })
    }
    if (style === 'loops') {
      flower(tail, [side * .103, -.12, .235], [0, side * .42, 0], .095, '#fff9e8')
      tail.add(lock(mirror([[-.08, .06, .04], [.1, -.02, .06], [.16, -.36, .08], [.06, -.68, .1]], side), [.1, .165, .16, .03],
        { flat: .68, around: [0, -.3, -.4], combed: true }), hairPaint(hair, .1, -.7), {}, glossy)
    }
  }
}

function buildEars(design: Design, left: Sculpt, right: Sculpt) {
  for (const [ear, side] of [[left, 1], [right, -1]] as const) {
    if (design.ears === 'bunny') {
      const white = design.hair[0] === '#ffffff' ? '#ffffff' : '#fff4f0'
      const path: P3[] = side > 0 ? [[-.08, -.08, 0], [.0, .3, -.02], [.14, .6, 0], [.3, .74, .06]] : [[-.08, -.08, 0], [.02, .3, -.02], [.1, .62, -.02], [.13, .92, 0]]
      ear.add(lock(mirror(path, side), [.09, .135, .14, .03], { flat: .5, around: [0, .2, -2] }), white)
      ear.add(lock(mirror(path.map(([x, y, z]): P3 => [x, y * .92 + .03, z + .062]), side), [.03, .072, .075, .008], { flat: .22, around: [0, .2, -2] }), '#ffb0c4')
    } else if (design.ears) {
      const tall = design.ears === 'fox' ? .42 : .33
      const cone = (width: number, height: number, depth: number) =>
        turned([[0, height], [width * .16, height * .93], [width * .62, height * .45], [width, 0], [width * .9, -.08], [0, -.1]], { depth, square: 2.3, segments: 18 })
      const lean: P3 = [-.12, side * .22, side * -.22]
      ear.add(cone(.19, tall, .5), hairPaint(design.hair, -.4, tall * 1.6), { turn: lean })
      ear.add(cone(.115, tall * .7, .35), design.ears === 'fox' ? '#fff3da' : '#ffb3b0', { turn: lean, at: [0, .01, .062] })
      if (design.ears === 'fox') ear.add(cone(.085, tall * .36, .56), '#5a2a2c', { turn: lean, at: [side * tall * .15, tall * .665, -tall * .078] })
    }
  }
}

function buildTail(design: Design, tail: Sculpt) {
  if (design.tail === 'dragon') buildDragonTail(design, tail)
  if (design.tail === 'puff') tail.add(ball(.1, .1, .1), '#ffffff', { at: [0, 0, -.06] })
  if (design.tail === 'cat') tail.add(lock([[0, 0, 0], [.1, -.02, -.24], [.3, .2, -.34], [.28, .5, -.3], [.44, .64, -.24]], [.05, .06, .065, .07, .03],
    { flat: 1, steps: 18 }), fade(design.hair[2], design.hair[0], .62, .45))
  if (design.tail === 'fox') for (const side of [-1, 0, 1]) {
    tail.add(lock([[0, 0, 0], [side * .24, -.06, -.3], [side * .5, .28, -.46], [side * .62, .66 + (side ? 0 : .12), -.4]], [.05, .16, .2, .01],
      { flat: .85, steps: 16, around: [0, .3, 0] }), fade('#fff6df', design.hair[1], .56, .36))
  }
}

function buildHeadwear(design: Design, look: Look, head: Sculpt) {
  const [dark, bright] = fabrics[look.fabric].slice(1)
  if (design.headwear === 'witch') {
    const tilt: P3 = [-.16, 0, .13]
    head.add(turned([[.33, .1], [.62, .03], [.8, -.05], [.83, -.075], [.78, -.1], [.3, .0]], { smooth: 24, segments: 36, pleats: 5, pleat: .04 }), dark, { at: [0, .43, -.05], turn: tilt })
    head.add(lock([[0, .02, 0], [-.01, .3, 0], [.05, .56, -.05], [.26, .72, -.09], [.44, .62, -.06]], [.45, .33, .19, .1, .012], { flat: 1, sides: 20, steps: 20, around: [0, 0, 9] }), fade(bright, dark, 1.3, .8), { at: [0, .45, -.05], turn: tilt })
    head.add(turned([[.46, .13], [.475, .1], [.48, .02], [.46, 0]], { segments: 30 }), design.accent, { at: [0, .46, -.05], turn: tilt })
    head.add(plate(star(.15), .05), gold, { at: [-.2, .56, .42], turn: [-.2, -.42, .15] }, surface.gem)
    head.add(plate(star(.07), .04), '#fff6d0', { at: [.46, .92, .0], turn: [0, 0, .3] }, surface.gem)
  }
  if (design.headwear === 'headset') {
    head.add(lock([onHead(1.57, .05, .13), onHead(1.57, .4, .15), [0, .69, 0], onHead(-1.57, .4, .15), onHead(-1.57, .05, .13)], [.05, .05, .05, .05, .05], { flat: .55, steps: 24 }), '#ffffff')
    for (const side of [-1, 1]) {
      head.add(turned([[0, .09], [.15, .085], [.19, .04], [.19, -.04], [.15, -.07], [0, -.07]], { segments: 24 }).rotateZ(-side * Math.PI / 2), dark, { at: [side * .7, .0, .02] })
      head.add(turned([[0, .02], [.115, .015], [.12, -.02]], { segments: 24 }).rotateZ(-side * Math.PI / 2), design.accent, { at: [side * .795, 0, .02] }, surface.gem)
    }
    head.add(lock([[.68, -.1, .1], [.62, -.3, .34], [.42, -.36, .53]], [.022, .02, .018], { flat: 1 }), '#ffffff')
    head.add(ball(.05, .04, .04), dark, { at: [.4, -.36, .55] })
  }
  if (design.headwear === 'moon') {
    head.add(plate(moon(.17), .05, .016), gold, { at: onHead(-.72, .3, .2), turn: [-.1, -.7, -.5] }, surface.gem)
    head.add(plate(star(.075), .05), '#fff3b5', { at: onHead(-.5, .4, .22), turn: [-.2, -.5, .3] }, surface.gem)
    for (const y of [.12, .03]) head.add(ball(.022, .032, .022), '#9ff2ff', { at: onHead(-.98, y, .2) }, surface.gem)
  }
  if (design.headwear === 'ribbon') bow(head, onHead(.62, .43, .16), [-.35, .6, -.3], .17, design.accent)
  if (design.headwear === 'plum') {
    flower(head, onHead(.86, .3, .17), [-.1, .86, 0], .14, '#ff7f9e')
    flower(head, onHead(1.12, .17, .17), [0, 1.12, .5], .095, '#fff0f3')
    for (const x of [1.0, 1.14]) head.add(lock([onHead(x, .16, .2), onHead(x, .0, .2), onHead(x, -.12, .2)], [.012, .012, .012], { flat: 1 }), design.accent)
      .add(ball(.032), gold, { at: onHead(x, -.15, .2) }, surface.gem)
  }
  if (design.headwear === 'orange') {
    head.add(ball(.25, .205, .25, 2.2), fade('#ffc24a', '#ff8f1f', .78, .5), { at: [.02, .7, 0] }, surface.gem)
    head.add(turned([[0, .06], [.025, .05], [.03, 0]], { segments: 8 }), '#7a9b45', { at: [.02, .89, 0] })
    head.add(plate(leaf(.17), .02).rotateX(-.9), '#6cc95a', { at: [.03, .91, 0], turn: [0, 1, -.7] })
  }
  if (design.headwear === 'bell') {
    flower(head, onHead(-.8, .3, .16), [-.1, -.8, 0], .1, '#fff3d6')
  }
  const covered = design.headwear === 'witch' || design.headwear === 'orange' || design.headwear === 'fedora'
  const crown: P3 = covered ? onHead(-.95, .16, .17) : design.boy ? onHead(-.95, .2, .2) : [-.3, .59, .22]
  const facing: P3 = covered || design.boy ? [0, -.95, 0] : [-.5, -.35, .25]
  if (look.pin === 'crown') {
    head.add(turned([[.14, .05], [.15, .03], [.15, -.05], [.12, -.06]], { segments: 20 }), gold, { at: crown, turn: facing }, surface.gem)
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * 2 * i / 5
      head.add(turned([[0, .13], [.05, .02], [.05, 0]], { segments: 6 }).translate(Math.sin(a) * .135, .03, Math.cos(a) * .135), i % 2 ? gold : '#ff7a9a', { at: crown, turn: facing }, surface.gem)
    }
  }
  if (look.pin === 'flower') flower(head, crown, facing, .15, '#ffb5cf')
  if (look.pin === 'bow') bow(head, crown, facing, .16, bright)
}

function buildBody(design: Design, look: Look, parts: Record<Joint, Sculpt>) {
  const [dark, bright] = fabrics[look.fabric].slice(1)
  const skin = design.skin ?? '#ffe4d3'
  const cream = '#fffaf2'
  const { torso, skirt, cape } = parts

  torso.add(turned([[.05, .47], [.056, .38]], { segments: 14 }), skin, {}, surface.skin)
  torso.add(turned([[.05, .385], [.14, .36], [.187, .31], [.186, .23], [.156, .1], [.176, .0], [.16, -.06], [0, -.08]], { smooth: 22, square: 2.5, depth: .76 }), fade(bright, dark, .3, .06))
  torso.add(turned([[.176, .075], [.186, .055], [.186, .02], [.17, 0]], { square: 2.7, depth: .78 }), design.accent)
  torso.add(ball(.034, .034, .02, 2.4, 12), gold, { at: [0, .04, .148] }, surface.gem)

  if (look.cut === 'sailor') {
    torso.add(drape([[.1, .4], [.2, .36], [.25, .25], [.26, .17]], .62, .024), cream)
    torso.add(drape([[.232, .29], [.262, .2]], .62, .004), dark, { scale: [1.02, 1, 1.02] })
    for (const side of [-1, 1]) torso.add(lock(mirror([[.12, .39, .06], [.11, .3, .15], [.03, .2, .165]], side), [.055, .06, .02], { flat: .3 }), cream)
    bow(torso, [0, .2, .17], [0, 0, 0], .085, design.accent, design.accent)
  } else {
    for (const side of [-1, 1]) torso.add(lock(mirror([[.02, .39, .1], [.09, .37, .12], [.16, .32, .08]], side), [.03, .06, .02], { flat: .35, around: [0, .3, 0] }), cream)
    bow(torso, [0, .3, .16], [-.12, 0, 0], .1, look.cut === 'original' ? design.accent : bright)
  }
  if (design.scarf && look.cut !== 'sailor') {
    torso.add(turned([[.1, .43], [.19, .42], [.23, .37], [.2, .32], [.1, .31]], { smooth: 14, segments: 20, depth: .86 }), design.scarf, { at: [0, .0, .01] })
    parts.cape.add(lock([[.06, .02, -.06], [.16, -.06, -.2], [.12, -.3, -.3], [.24, -.52, -.36]], [.05, .075, .085, .1], { flat: .22, around: [0, 0, 0] }), design.scarf, {}, surface.cloth)
      .add(lock([[.02, .02, -.06], [-.02, -.08, -.22], [-.1, -.28, -.28], [-.08, -.42, -.38]], [.05, .07, .08, .09], { flat: .22, around: [0, 0, 0] }), design.scarf, {}, surface.cloth)
  }
  if (look.cut === 'cape') {
    cape.add(drape([[.14, .05], [.27, -.02], [.33, -.3], [.43, -.66]], .56, .022), fade(dark, bright, -.1, -.7), {}, surface.cloth)
    cape.add(drape([[.426, -.61], [.442, -.67]], .565, .006), design.accent, { scale: [1.012, 1, 1.012] }, surface.cloth)
    torso.add(turned([[.12, .42], [.2, .38], [.17, .33]], { segments: 22, depth: .86 }), design.accent)
  }

  // Skirt with folded hem over a lighter frill.
  const layer = (radius: number, length: number, paint: Paint, pleats: number, pleat: number, waist = 0) => skirt.add(turned([
    [.165 - waist, .02 - waist], [.19 - waist, -.02 - waist], [radius * .8, -length * .55], [radius, -length], [radius * .975, -length - .012], [radius * .75, -length * .6], [.1, 0],
  ], { segments: pleats * 6, pleats, pleat, square: 2.15, depth: .88 }), paint)
  if (look.cut === 'lace') {
    layer(.41, .29, cream, 13, .05, .03)
    layer(.375, .22, fade(dark, bright, 0, -.24), 13, .045)
    layer(.3, .12, cream, 12, .05)
    layer(.275, .09, bright, 12, .04)
  } else {
    const pleat = look.cut === 'sailor' ? .07 : .05
    layer(.368, .268, look.cut === 'sailor' ? cream : '#fff3ee', 12, pleat, .03)
    layer(.364, .225, fade(dark, bright, -.03, -.26), 12, pleat)
  }
  if (look.cut === 'original') {
    // Contrast ribbon above the petticoat and a charm on each character's sash.
    skirt.add(turned([[.322, -.172], [.349, -.2]], { segments: 72, pleats: 12, pleat: .05, depth: .88, square: 2.15 }), design.accent)
    skirt.add(turned([[.175, .023], [.202, -.022]], { segments: 32, depth: .9 }), dark)
    const charm = design.motif === 'heart' ? heart(.033) : star(.048)
    skirt.add(plate(charm, .025, .006), gold, { at: [0, .002, .18] }, surface.gem)
  }
  if (look.print !== 'plain') for (let i = 0; i < 9; i++) {
    const a = Math.PI * 2 * (i + .5) / 9
    const shape = look.print === 'stars' ? plate(star(.042), .012, .004) : look.print === 'hearts' ? plate(heart(.028), .012, .004) : turned([[0, .01], [.026, .008], [.028, 0]], { segments: 12 }).rotateX(Math.PI / 2)
    const r = look.cut === 'lace' ? .355 : .32
    skirt.add(shape.rotateX(-.62), '#fffbe8', { at: [Math.sin(a) * r, -.145, Math.cos(a) * r * .88], turn: [0, a, 0] })
  }

  parts.hips.add(ball(.158, .1, .124, 2.4), dark, { at: [0, -.045, 0] })
  for (const side of ['L', 'R'] as const) {
    const s = side === 'L' ? 1 : -1
    const arm = parts[`arm${side}`]
    const fore = parts[`fore${side}`]
    arm.add(turned([[0, .03], [.046, .015], [.05, -.08], [.043, -.19], [0, -.22]], { smooth: 12, segments: 14, square: 2.4 }), skin, {}, surface.skin)
    if (design.sleeve === 'puff') {
      arm.add(ball(.094, .086, .092, 2.3, 18), fade(bright, dark, .06, -.1), { at: [s * .01, -.025, 0] })
      arm.add(turned([[.07, .02], [.08, 0], [.07, -.02]], { segments: 18, pleats: 9, pleat: .06 }), cream, { at: [s * .005, -.105, 0] })
      fore.add(turned([[.05, .02], [.058, 0], [.057, -.028], [.046, -.04]], { segments: 14, square: 2.4 }), cream, { at: [0, -.125, 0] })
    } else {
      arm.add(turned([[0, .055], [.06, .042], [.08, -.02], [.08, -.19], [.045, -.21]], { smooth: 12, segments: 16, square: 2.4 }), fade(bright, dark, .05, -.18))
      fore.add(turned([[.062, .05], [.084, .0], [.14, -.15], [.135, -.165], [.07, -.06]], { segments: 20, square: 2.5, depth: .72 }), fade(dark, bright, .02, -.16))
      fore.add(turned([[.136, -.135], [.147, -.158], [.143, -.172], [.127, -.165]], { segments: 20, square: 2.5, depth: .72 }), design.accent)
    }
    fore.add(turned([[0, .03], [.043, .015], [.043, -.08], [.034, -.18], [0, -.2]], { smooth: 12, segments: 14, square: 2.4 }), skin, {}, surface.skin)
    buildHand(fore, s, side === 'R' && look.attack !== 'palm', skin)

    const leg = parts[`leg${side}`]
    const shin = parts[`shin${side}`]
    leg.add(turned([[0, .05], [.084, .02], [.086, -.07], [.074, -.2], [.064, -.33], [0, -.375]], { smooth: 14, segments: 18, square: 2.3 }), skin, {}, surface.skin)
    leg.add(turned([[.081, -.15], [.0865, -.168], [.077, -.25], [.069, -.33], [0, -.38]], { segments: 18, square: 2.3 }), design.socks)
    leg.add(turned([[.082, -.145], [.092, -.158], [.09, -.18], [.08, -.19]], { segments: 18, square: 2.3 }), design.accent)
    shin.add(turned([[0, .05], [.066, .012], [.07, -.08], [.058, -.19], [.05, -.29], [0, -.31]], { smooth: 14, segments: 18, square: 2.3 }), design.socks)
    shin.add(turned([[.066, -.165], [.08, -.18], [.07, -.25], [.066, -.3], [.078, -.355], [0, -.375]], { segments: 18, square: 2.5 }), dark)
    shin.add(turned([[.068, -.15], [.088, -.162], [.088, -.19], [.074, -.202]], { segments: 18, square: 2.4 }), cream)
    shin.add(ball(.08, .056, .124, 2.5, 20), dark, { at: [0, -.328, .042] })
    shin.add(ball(.086, .02, .132, 2.8, 20), cream, { at: [0, -.368, .042] })
  }
}

export function buildWeapon(kind: Design['weapon'] | Attack, sculpt: Sculpt, accent: string, bright: string) {
  // The grip crosses the palm. +z points away from the body when the arm hangs down.
  const lay = (shape: BufferGeometry) => shape.rotateX(Math.PI / 2)
  const rod = (length: number, back: number, color: string, r = .02) =>
    sculpt.add(lay(turned([[0, length], [r, length - .01], [r, -back], [0, -back - .01]], { segments: 10 })), color)
  if (kind === 'staff') {
    rod(.62, .34, '#8a5a3c', .022)
    sculpt.add(lay(plate(star(.2), .06, .02)), gold, { at: [0, 0, .74] }, surface.gem)
    sculpt.add(ball(.075, .06, .075), accent === gold ? '#ff7fa8' : accent, { at: [0, .02, .74] }, surface.gem)
    for (const side of [-1, 1]) sculpt.add(lay(plate(leaf(.17), .03).rotateZ(side * -1.1)), '#ffffff', { at: [side * .05, 0, .55] })
    sculpt.add(ball(.035), gold, { at: [0, 0, -.35] }, surface.gem)
  } else if (kind === 'mic' || kind === 'sound') {
    rod(.16, .12, '#4a3a78', .035)
    sculpt.add(lay(turned([[.045, .03], [.05, 0], [.04, -.02]], { segments: 14 })), gold, { at: [0, 0, .16] }, surface.gem)
    sculpt.add(ball(.09, .09, .1), '#f3f6ff', { at: [0, 0, .25] }, surface.gem)
    sculpt.add(lay(plate(star(.05), .03)), accent, { at: [0, .06, .05] }, surface.gem)
  } else if (kind === 'moon') {
    rod(.55, .28, '#6a62c8')
    sculpt.add(lay(plate(moon(.2), .06, .02).rotateZ(1.2)), gold, { at: [0, 0, .72] }, surface.gem)
    sculpt.add(lay(plate(star(.08), .05)), '#aef4ff', { at: [.02, 0, .74] }, surface.gem)
  } else if (kind === 'heart') {
    rod(.5, .26, '#fff1f4')
    sculpt.add(lay(plate(heart(.12), .08, .03).rotateZ(Math.PI)).rotateY(Math.PI), accent, { at: [0, 0, .62] }, surface.gem)
    for (const side of [-1, 1]) sculpt.add(lay(plate(leaf(.15), .03).rotateZ(side * -1)), '#ffffff', { at: [side * .08, 0, .54] })
  } else if (kind === 'fan') {
    for (let i = 0; i < 7; i++) {
      const a = (i - 3) * .27
      sculpt.add(lay(plate(leaf(.3), .012, .004).rotateZ(-a)), i % 2 ? '#fff3dc' : '#e8413c', { at: [Math.sin(a) * .1, i * .004, Math.cos(a) * .1] })
    }
    rod(.16, .08, gold, .018)
  } else if (kind === 'sword') {
    sculpt.add(lay(turned([[0, .78], [.02, .7], [.034, .4], [.036, .06], [0, .05]], { segments: 10, depth: .5 })), fade('#fff0c2', '#f0c27a', .1, -.1), {}, surface.gem)
    sculpt.add(lay(turned([[0, .07], [.09, .06], [.09, .035], [0, .03]], { segments: 18 })), gold, {}, surface.gem)
    rod(.03, .2, accent, .026)
    sculpt.add(ball(.04), gold, { at: [0, -.05, -.22] }, surface.gem)
  } else if (kind === 'paw') {
    rod(.34, .16, '#c9803f', .024)
    sculpt.add(ball(.13, .075, .12, 2.4), '#fff3dc', { at: [0, 0, .45] })
    sculpt.add(ball(.055, .03, .045), '#ff9aa6', { at: [0, .06, .43] })
    for (let i = 0; i < 4; i++) sculpt.add(ball(.024, .02, .026), '#ff9aa6', { at: [(i - 1.5) * .056, .055, .51 - Math.abs(i - 1.5) * .012] })
  } else if (kind === 'orange') {
    sculpt.add(ball(.13, .115, .13, 2.2), '#ff9f2e', { at: [0, -.04, .1] }, surface.gem)
    sculpt.add(plate(leaf(.1), .015).rotateX(-1), '#6cc95a', { at: [0, .06, .1] })
  } else if (kind === 'flame') {
    // A burning fist: tongues of fire wrap the hand and lean forward.
    const heat = (from: string, to: string, end: number): Paint => {
      const [a, b] = [new Color(from), new Color(to)]
      return (point, color) => color.lerpColors(a, b, Math.min(1, Math.max(0, point.z / end)))
    }
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * 2 * i / 9
      const inner = i % 3 === 0
      const reach = inner ? .5 : .24 + .07 * (i % 2)
      const flare = inner ? .05 : .17
      const ring = (r: number, twist: number, z: number): P3 => [Math.cos(a + twist) * r, Math.sin(a + twist) * r, z]
      sculpt.add(lock([ring(.03, 0, -.09), ring(.085, .1, -.01), ring(inner ? .075 : .115, .35, reach * .5), ring(flare, .75, reach)], [.02, .062, .045, .002], { flat: .75, sides: 8, steps: 12, around: [0, 0, -.2] }),
        inner ? heat('#ff8a2e', '#ffe97a', .3) : heat('#f2432b', '#ffb52e', .24))
    }
    sculpt.add(ball(.075, .075, .1), '#ffe36a', { at: [0, 0, .06] })
  } else if (kind === 'blade') {
    sculpt.add(lay(turned([[0, .98], [.03, .86], [.045, .5], [.045, .07], [0, .05]], { segments: 12, depth: .16 })), '#8ff0ff', {}, surface.gem)
    sculpt.add(lay(turned([[0, .9], [.017, .82], [.03, .5], [.031, .07], [0, .05]], { segments: 10, depth: .62 })), fade('#4b5788', '#262a45', .1, -.1), {}, surface.gem)
    sculpt.add(ball(.1, .03, .028, 4, 14), '#dfe6fb', { at: [0, 0, .055] }, surface.gem)
    sculpt.add(ball(.026, .036, .03), accent, { at: [0, 0, .07] }, surface.gem)
    rod(.03, .19, '#2b2e49', .025)
    sculpt.add(ball(.035), '#dfe6fb', { at: [0, 0, -.21] }, surface.gem)
  } else if (kind === 'shuriken') {
    sculpt.add(lay(plate(star(.3, 4, .3), .03, .014)), '#55618f', { at: [0, 0, .24], turn: [0, .3, 0] }, surface.gem)
    sculpt.add(lay(plate(star(.2, 4, .32), .066, .008)), '#e8eefb', { at: [0, 0, .24], turn: [0, .3, 0] }, surface.gem)
    sculpt.add(ball(.055, .055, .055), accent, { at: [0, 0, .24] }, surface.gem)
  } else if (kind === 'cane') {
    rod(.52, .5, '#2f2437', .018)
    sculpt.add(lay(turned([[.02, .56], [.034, .55], [.03, .48], [.02, .46]], { segments: 14 })), gold, {}, surface.gem)
    sculpt.add(ball(.062, .062, .066, 2.3), accent, { at: [0, 0, .6] }, surface.gem)
    sculpt.add(ball(.024), gold, { at: [0, 0, -.5] }, surface.gem)
  } else if (kind === 'bubble') {
    sculpt.add(ball(.06, .075, .17, 3), bright, { at: [0, .05, .14] })
    sculpt.add(ball(.07, .07, .07), '#9ff2ff', { at: [0, .16, .1] }, surface.gem)
    sculpt.add(lay(turned([[.075, .05], [.085, .03], [.05, -.03], [.03, -.05]], { segments: 16 })), gold, { at: [0, .05, .33] }, surface.gem)
  }
}

export function createDoll(name: DollName, look: Look): Puppet {
  const design = designs[name]
  const { puppet, head } = createPuppet(design.face, rig, headAt)
  const parts = Object.fromEntries(jointNames.map(joint => [joint, new Sculpt()])) as Record<Joint, Sculpt>
  const skin = design.skin ?? '#ffe4d3'
  const face = new Sculpt().add(headShape(), skinPaint(skin, '#f3b3ac'), {}, surface.skin)
  for (const side of [-1, 1]) if (!design.ears) face.add(ball(.07, .09, .05, 2.2, 14), skin, { at: [side * .585, -.09, -.02] }, surface.skin)
  const strands = { mane: new Sculpt(), tailL: parts.tailL, tailR: parts.tailR }
  buildHair(design, face, strands)
  buildHeadwear(design, look, face)
  buildBoyHeadwear(design, face, strands.mane)
  buildEars(design, parts.earL, parts.earR)
  buildTail(design, parts.tail)
  if (design.boy) buildBoyBody(design, look, parts)
  else buildBody(design, look, parts)
  if (look.attack !== 'palm') {
    buildWeapon(look.attack === 'classic' ? design.weapon : look.attack, parts.weapon, design.accent, fabrics[look.fabric][2])
  }
  puppet.ink.body.uniforms.halo.value = .33
  puppet.joints.head.scale.setScalar(headScale)
  if (design.face.silly) {
    puppet.joints.head.scale.set(.99, .9, .93)
    puppet.joints.hips.scale.set(.99, .94, .99)
    puppet.joints.hips.position.y *= .94
  }
  if (design.boy) {
    // Smaller, slimmer head on broader shoulders.
    puppet.joints.head.scale.set(.785, .825, .81)
    puppet.joints.hips.scale.setScalar(1.06)
    puppet.joints.hips.position.y *= 1.06
    for (const [joint, side] of [['armL', 1], ['armR', -1]] as const) puppet.joints[joint].position.x = side * .186
  }
  head.add(inked(face.build()!, puppet.ink))
  puppet.joints.mane.add(inked(strands.mane.build()!, puppet.ink))
  for (const joint of jointNames) {
    const geometry = joint === 'mane' ? null : parts[joint].build()
    // The outfit pieces share one pattern, taken in here to fit the slim body.
    if (joint === 'torso') geometry?.scale(...(design.boy ? [.94, 1, .94] : [.86, 1, .86]) as P3)
    if (!design.boy && (joint === 'skirt' || joint === 'cape')) geometry?.scale(.93, 1.08, .93)
    if (geometry) puppet.joints[joint].add(inked(geometry, puppet.ink))
  }
  return puppet
}
