import { Group, type BufferGeometry, type Vector2 } from 'three'
import type { Look } from '../avatars'
import { releaseTree, Sculpt, surface, type P3 } from '@/shared/engine/sculpt'
import { createInk, inked, type Ink } from '@/shared/engine/toon'
import { buildBoyBody } from './boys'
import { designs, type Design, type DollName } from './designs'
import type { FaceStyle, Mood } from './face'
import { createFace } from './faceMesh'
import { polish } from './finish'
import { createHand, handShapes, type Hand, type HandShape } from './hands'
import { buildEarlobes, buildEars, buildHair, buildTail, type Haircut } from './hairstyles'
import { chibiHead, complexion } from './head'
import { buildHeadwear } from './headwear'
import { buildOutfit } from './outfits'
import { buildWeapon } from './weapons'

export const jointNames = [
  'hips', 'torso', 'head', 'skirt', 'mane', 'cape', 'tail', 'earL', 'earR', 'tailL', 'tailR',
  'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR', 'legL', 'legR', 'shinL', 'shinR', 'weapon',
] as const
export type Joint = typeof jointNames[number]

/** `rest` is the shape between gestures. A hand that holds something keeps its palm to the body. */
export interface Grasp extends Hand { rest: HandShape; holds: boolean; hold: (shape?: HandShape) => void }

export interface Puppet {
  root: Group
  joints: Record<Joint, Group>
  hands?: Record<'L' | 'R', Grasp>
  ink: Ink
  /** Where the eyes point, in head units. Positive x is the character's left. */
  gaze: Vector2
  express: (mood: Mood) => void
  dispose: () => void
}

/** Wires joints, face textures and cleanup. Shared by the dolls and the monkey. */
export function createPuppet(style: FaceStyle, parents: Record<Joint, [Joint | null, P3]>, headAt: P3, patch: BufferGeometry) {
  const root = new Group()
  const joints = {} as Record<Joint, Group>
  const ink = createInk()
  for (const name of jointNames) {
    const [parent, at] = parents[name]
    joints[name] = new Group()
    joints[name].position.set(...at)
    ;(parent ? joints[parent] : root).add(joints[name])
  }
  // The arm turns the palm first, then the wrist bends the way the palm faces.
  joints.handL.rotation.order = joints.handR.rotation.order = 'YXZ'
  const head = new Group()
  head.position.set(...headAt)
  joints.head.add(head)
  const face = createFace(style, patch)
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
  handL: ['foreL', [0, -.155, 0]], handR: ['foreR', [0, -.155, 0]],
  weapon: ['handR', [.026, -.082, 0]],
}
const headAt: P3 = [0, .5, 0]

function attachHand(joint: Group, side: 1 | -1, skin: string, size: number, ink: Ink): Grasp {
  const hand = createHand(side, skin)
  const mesh = inked(hand.geometry, ink)
  mesh.scale.setScalar(size)
  joint.add(mesh)
  return {
    ...hand, rest: handShapes.relax, holds: false,
    hold(shape = handShapes.grip) {
      this.rest = shape
      this.holds = true
      mesh.rotation.y = side * Math.PI / 2
      hand.reach(shape)
    },
  }
}

export function createDoll(name: DollName, look: Look): Puppet {
  return assembleDoll(name, designs[name], look)
}

/** Costume details are merged into the same meshes as the doll, before posing. */
export function assembleDoll(haircut: Haircut, design: Design, look: Look,
  decorate?: (head: Sculpt, parts: Record<Joint, Sculpt>) => void): Puppet {
  const skin = design.skin ?? '#ffe1d0'
  const shape = chibiHead()
  const { puppet, head } = createPuppet(design.face, rig, headAt, shape.patch)
  const parts = Object.fromEntries(jointNames.map(joint => [joint, new Sculpt()])) as Record<Joint, Sculpt>
  const face = new Sculpt().add(shape.head, complexion(design.skin), {}, surface.skin)
  if (!design.ears && design.headwear !== 'headset') buildEarlobes(face, skin)
  buildHair(haircut, design, { ...parts, head: face })
  buildHeadwear(design, look, face, parts.mane)
  buildEars(design, parts.earL, parts.earR)
  buildTail(design, parts.tail)
  if (design.boy) buildBoyBody(design, look, parts)
  else buildOutfit(design, look, parts)
  decorate?.(face, parts)
  const weapon = look.attack === 'classic' ? design.weapon : look.attack
  if (weapon !== 'palm') buildWeapon(weapon, parts.weapon, look, design.accent)

  polish(puppet.ink, design.hair)
  const { joints } = puppet
  joints.head.scale.setScalar(.845)
  if (design.face.silly) {
    joints.head.scale.set(.93, .86, .88)
    joints.hips.scale.set(.99, .94, .99)
    joints.hips.position.y *= .94
  }
  if (design.boy) {
    // Smaller, slimmer head on broader shoulders.
    joints.head.scale.set(.78, .81, .79)
    joints.hips.scale.setScalar(1.06)
    joints.hips.position.y *= 1.06
    joints.armL.position.x = .186
    joints.armR.position.x = -.186
  }
  head.add(inked(face.build()!, puppet.ink))
  for (const joint of jointNames) {
    const geometry = parts[joint].build()
    if (geometry) joints[joint].add(inked(geometry, puppet.ink))
  }
  const size = design.boy ? 1.07 : 1
  const hands = puppet.hands = { L: attachHand(joints.handL, 1, skin, size, puppet.ink), R: attachHand(joints.handR, -1, skin, size, puppet.ink) }
  if (weapon !== 'palm') hands.R.hold(weapon === 'flame' ? handShapes.fist : undefined)
  return puppet
}
