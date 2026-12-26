import {
  BackSide, Color, DoubleSide, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, ShaderMaterial, type Scene,
} from 'three'
import { topRung } from './climb'
import { releaseTree } from '../../characters/doll/doll'
import { clamp } from '../../characters/doll/poses'
import { scatter } from '../versus/shrine'
import { ball, fade, heart, leaf, lock, petal, plate, Sculpt, star, surface, turned, type P3 } from '../../engine/sculpt'
import { createInk, inked } from '../../engine/toon'

export const step = 1.25

/** Where the climber stands. Rung 0 is the ground, the last one is the treehouse. */
export function perchAt(rung: number): P3 {
  if (rung <= 0) return [0, .02, 1.25]
  if (rung >= topRung) return [0, topRung * step + .1, .95]
  return [(rung % 2 ? -1 : 1) * .86, rung * step, .82]
}

const trunkAt = (y: number) => .66 - .018 * y + .3 * Math.exp(-y * 1.5)

function banana(sculpt: Sculpt, size: number, at: P3 = [0, 0, 0], turn: P3 = [0, 0, 0]) {
  const path = ([[-.16, .1, 0], [-.1, -.03, 0], [.02, -.08, 0], [.14, -.03, 0], [.2, .08, 0]] as P3[]).map(([x, y, z]): P3 => [x * size, y * size, z * size])
  sculpt.add(lock(path, [.02 * size, .06 * size, .07 * size, .058 * size, .016 * size], { flat: .95, around: [0, size, 0], steps: 14 }), fade('#ffe85c', '#ffc425', .1 * size, -.12 * size), { at, turn })
}

function branch(sculpt: Sculpt, rung: number) {
  const [x, y, z] = perchAt(rung)
  const side = Math.sign(x)
  const root: P3 = [side * trunkAt(y) * .55, y - .42, .3]
  sculpt.add(lock([root, [x * .72, y - .3, z * .7], [x, y - .1, z]], [.15, .12, .1], { flat: 1, around: [0, y, -9] }), '#c08a62')
  if (rung % 3 === 0) {
    sculpt.add(turned([[0, -.0], [.3, -.015], [.44, -.08], [.46, -.15], [.36, -.17], [0, -.13]], { smooth: 20, segments: 30 }), fade('#ff7d78', '#e8474f', y, y - .16), { at: [x, y, z] })
    for (const [a, r, s] of [[.3, .3, .055], [1.5, .34, .045], [-1, .28, .06], [2.6, .3, .05], [-2.2, .33, .045]])
      sculpt.add(ball(s, s * .4, s, 2, 10), '#fff6ec', { at: [x + Math.sin(a) * r, y - .025 - r * .06, z + Math.cos(a) * r] })
    sculpt.add(turned([[.36, -.15], [.32, -.2], [.12, -.22]], { segments: 24 }), '#fff0dc', { at: [x, y, z] })
  } else if (rung % 3 === 1) {
    for (let i = 0; i < 4; i++) sculpt.add(ball(.45, .035, .095, 6, 20), i % 2 ? '#d99a5b' : '#e6ae6c', { at: [x, y - .035, z - .29 + i * .195], turn: [0, (i % 2 - .5) * .05, 0] })
    for (const dx of [-.3, .3]) sculpt.add(ball(.05, .045, .4, 4, 14), '#b97a45', { at: [x + dx, y - .09, z] })
  } else {
    for (const [turn, size] of [[0, .62], [1.25, .5], [-1.25, .5], [2.5, .42], [-2.5, .42]])
      sculpt.add(plate(leaf(size), .03, .012).rotateX(-Math.PI / 2 + .1).rotateY(turn), turn ? '#63bf62' : '#7ed36f', { at: [x, y - .04, z - .05] })
    sculpt.add(ball(.2, .035, .2), '#a5e58a', { at: [x, y - .02, z] })
  }
}

function buildTree(random: () => number) {
  const tree = new Sculpt()
  const height = topRung * step
  const bark: [number, number][] = [[0, height - .05]]
  for (let y = height - .05; y >= -.05; y -= .42) bark.push([trunkAt(y) * (1 + .05 * Math.sin(y * 3.1)), y])
  tree.add(turned(bark, { segments: 26, square: 2.4, pleats: 7, pleat: .05 }), fade('#e3bd92', '#c4936a', height, 0))
  for (let i = 0; i < 26; i++) {
    const y = random() * (height - 1) + .4
    const a = -1.25 + random() * 2.5
    const r = trunkAt(y) + .012
    tree.add(lock([[Math.sin(a) * r, y + .24, Math.cos(a) * r], [Math.sin(a + .05) * r, y, Math.cos(a + .05) * r], [Math.sin(a) * r, y - .22, Math.cos(a) * r]], [.004, .03, .004], { flat: .4 }), '#a9764f')
  }
  // A vine winds around the trunk with leaves and flowers.
  const vine: P3[] = []
  for (let i = 0; i <= 54; i++) {
    const y = .2 + i / 54 * (height - .6)
    const a = i * .52
    const r = trunkAt(y) + .05
    vine.push([Math.sin(a) * r, y, Math.cos(a) * r])
    if (Math.cos(a) > -.1) {
      tree.add(plate(leaf(.17 + random() * .07), .014, .005).rotateZ(i % 2 ? 1 : -1), i % 2 ? '#7ed36f' : '#59b45c', { at: [Math.sin(a) * (r + .05), y, Math.cos(a) * (r + .05)], turn: [-.3, a, 0] })
      if (i % 5 === 0) for (let k = 0; k < 5; k++) tree.add(plate(petal(.075), .012, .004).rotateZ(Math.PI * 2 * k / 5), i % 2 ? '#ff9cc4' : '#fff', { at: [Math.sin(a) * (r + .1), y + .12, Math.cos(a) * (r + .1)], turn: [0, a, 0] })
    }
  }
  tree.add(lock(vine, [.04, .04, .035], { flat: 1, steps: 160, sides: 6, around: [0, 6, 0] }), '#4f9f52')
  for (let rung = 1; rung < topRung; rung++) branch(tree, rung)

  // Treehouse deck, canopy and flags.
  const deck = height
  tree.add(turned([[0, .1], [1.65, .1], [1.7, .05], [1.68, -.1], [0, -.14]], { segments: 40, depth: .78 }), fade('#eab877', '#c78a52', deck + .1, deck), { at: [0, deck, .25] })
  tree.add(turned([[1.56, .115], [1.6, .115], [1.6, .1], [1.56, .1]], { segments: 40, depth: .78 }), '#fff1d2', { at: [0, deck, .25] })
  for (const [x, z] of [[-1.5, .2], [1.5, .2], [-1.1, -.65], [1.1, -.65]]) tree.add(turned([[.06, 2.1], [.08, 0]], { segments: 12 }), '#a86c44', { at: [x, deck + .05, z] })
  for (let i = 0; i < 11; i++) {
    const a = Math.PI * 2 * i / 11
    tree.add(lock([[0, deck + 2.75, -.1], [Math.sin(a) * .9, deck + 2.62, Math.cos(a) * .62 - .1], [Math.sin(a) * 1.75, deck + 2.12, Math.cos(a) * 1.2 - .1], [Math.sin(a) * 2.02, deck + 1.72, Math.cos(a) * 1.4 - .1]], [.16, .32, .27, .01], { flat: .12, around: [0, deck - 2, 0] }), i % 2 ? '#7ed36f' : '#5cb95f')
  }
  tree.add(plate(heart(.16), .06, .02), '#ff6f91', { at: [0, deck + 2.62, 1.05] }, surface.gem)
  for (let i = 0; i < 9; i++) tree.add(plate(star(.075), .02, .006), ['#ff8fb5', '#ffe27a', '#8fe3ff'][i % 3], { at: [-1.4 + i * .35, deck + 1.72 - Math.sin(i / 8 * Math.PI) * .22, .72] }, surface.gem)
  return tree
}

function buildGround(random: () => number) {
  const ground = new Sculpt()
  ground.add(turned([[0, 0], [7.4, 0], [7.7, -.12], [7.4, -.5], [5, -1.3], [0, -1.6]], { segments: 56, depth: .48 }), fade('#93db74', '#b98358', -.14, -.45))
  ground.add(turned([[0, .02], [.72, .02], [.78, 0]], { segments: 30, depth: .6 }), '#ffe6b0', { at: [0, 0, 1.25] })
  for (let i = 0; i < 7; i++) {
    const a = i * .9 - 2.6
    ground.add(lock([[Math.sin(a) * .5, .5, Math.cos(a) * .5], [Math.sin(a) * .9, .14, Math.cos(a) * .85], [Math.sin(a) * 1.35, -.06, Math.cos(a) * 1.2]], [.2, .16, .05], { flat: .9, around: [0, -2, 0] }), '#c4936a')
  }
  for (let i = 0; i < 60; i++) {
    const a = random() * Math.PI * 2
    const r = 1.5 + random() * 3.6
    const x = Math.sin(a) * r
    const z = Math.cos(a) * r * .62
    if (Math.hypot(x, z - 1.25) < .95) continue
    if (i % 4) for (const [dx, h] of [[-.06, .2], [0, .28], [.07, .19]]) ground.add(lock([[x + dx, 0, z], [x + dx * 1.4, h * .6, z], [x + dx * 2.4, h, z + .02]], [.035, .032, .002], { flat: .5 }), i % 3 ? '#63bf62' : '#7ed36f')
    else for (let k = 0; k < 5; k++) ground.add(plate(petal(.09), .012, .004).rotateZ(Math.PI * 2 * k / 5), ['#ff9cc4', '#ffffff', '#ffe27a'][i / 4 % 3], { at: [x, .2, z], turn: [-.5, 0, 0] }).add(ball(.03), '#ffc93f', { at: [x, .21, z + .02] })
  }
  return ground
}

const skyStops = [['#7fd6ff', '#dff8e6'], ['#74c0ff', '#ffe2ef'], ['#6b7fe0', '#ffb9cf'], ['#33347f', '#d784c4']]
  .map(pair => pair.map(color => new Color(color)))

/** A tall tree from the garden to the stars. Built once, then only bananas and clouds move. */
export function createJungle(scene: Scene) {
  const random = scatter(8171)
  const group = new Group()
  scene.add(group)
  const top = new Color()
  const bottom = new Color()
  const sky = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    depthTest: false, depthWrite: false, side: DoubleSide,
    uniforms: { top: { value: top }, bottom: { value: bottom } },
    vertexShader: 'varying float h; void main() { h = position.y * .5 + .5; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying float h; void main() { gl_FragColor = vec4(mix(bottom, top, h), 1.);\n#include <colorspace_fragment>\n}',
  }))
  sky.frustumCulled = false
  sky.renderOrder = -10
  group.add(sky)

  const ink = createInk(.011)
  const soft = createInk(0)
  group.add(inked(buildTree(random).build()!, ink), inked(buildGround(random).build()!, ink))

  const height = topRung * step
  const back = new Sculpt()
  for (let i = 0; i < 20; i++) {
    const side = i % 2 ? 1 : -1
    const y = i * .42
    const x = side * (3.3 + random() * 1.3)
    const r = .75 + random() * .5
    back.add(ball(r, r * .8, r * .7, 2.2, 18), fade(y > 4 ? '#a5e0b4' : '#8bd49a', y > 4 ? '#7cc9b0' : '#5fb98a', y + r * .5, y - r * .6), { at: [x, y, -2.6 - random() * 1.2] })
  }
  group.add(inked(back.build()!, soft))
  const drift: Group[] = []
  for (let k = 0; k < 9; k++) {
    const puff = new Sculpt()
    const size = .5 + random() * .35
    for (const [x, y, r] of [[-1, 0, .5], [-.4, .2, .68], [.35, .1, .6], [1, -.05, .42]])
      puff.add(ball(r * size, r * size * .7, r * size * .5, 2, 14), fade('#ffffff', '#ffdcec', .3 * size, -.4 * size), { at: [x * size, y * size, 0] })
    const cloud = inked(puff.build()!, soft)
    cloud.position.set((k % 2 ? 1 : -1) * (1.9 + random() * 1.5), 4.4 + k * 1.15, -2.2 - random() * 2)
    drift.push(cloud)
    group.add(cloud)
  }
  const night = new Sculpt()
  for (let i = 0; i < 46; i++) night.add(plate(star(.03 + random() * .05, 4, .35), .004, 0), i % 3 ? '#fff7cf' : '#ffd6ec', { at: [(random() - .5) * 13, height - 1.6 + random() * 5.6, -5] })
  night.add(ball(.62, .62, .1), '#fff3b8', { at: [2.7, height + 2.1, -4.8] })
  night.add(ball(.09, .09, .02), '#ffe08a', { at: [2.55, height + 2.3, -4.69] }).add(ball(.13, .13, .02), '#ffe08a', { at: [2.9, height + 1.95, -4.69] })
  const glow = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide })
  group.add(new Mesh(night.build()!, glow))

  const fruit = new Sculpt()
  banana(fruit, 1.25)
  const fruitShape = fruit.build()!
  const bananas = Array.from({ length: topRung - 1 }, (_, i) => {
    const item = inked(fruitShape, ink)
    const [x, y, z] = perchAt(i + 1)
    item.position.set(x, y + .62, z)
    group.add(item)
    return item
  })
  const prize = new Sculpt()
  for (let i = 0; i < 7; i++) banana(prize, 2, [Math.sin(i * .9) * .16, .1 + (i % 3) * .07, Math.cos(i * .9) * .14], [0, i * .9, .3])
  prize.add(plate(star(.2), .06, .02), '#ffd84d', { at: [0, .62, 0] }, surface.gem)
  const trophy = inked(prize.build()!, ink)
  group.add(trophy)

  const wings = new InstancedMesh(plate(heart(.07), .002, 0), new MeshBasicMaterial({ color: '#ff9cc4', side: DoubleSide }), 8)
  wings.frustumCulled = false
  group.add(wings)
  const dummy = new Object3D()
  const flutter = new Color()
  for (let i = 0; i < 8; i++) wings.setColorAt(i, flutter.set(['#ff9cc4', '#ffe27a', '#9fd8ff', '#d3b0ff'][i >> 1]))

  return {
    /** Hides every banana up to the given rung. */
    collect(rung: number) { bananas.forEach((item, i) => { item.visible = i >= rung }) },
    update(time: number, altitude: number, won: boolean) {
      const slot = clamp(altitude / height) * (skyStops.length - 1)
      const k = Math.min(skyStops.length - 2, Math.floor(slot))
      top.lerpColors(skyStops[k][0], skyStops[k + 1][0], slot - k)
      bottom.lerpColors(skyStops[k][1], skyStops[k + 1][1], slot - k)
      bananas.forEach((item, i) => {
        item.rotation.y = time * 1.6 + i
        item.position.y = perchAt(i + 1)[1] + .62 + Math.sin(time * 2.4 + i) * .05
      })
      trophy.position.set(won ? 0 : .78, height + (won ? 2.05 : .72) + Math.sin(time * 2.2) * .05, won ? .95 : .7)
      trophy.rotation.y = time * .9
      drift.forEach((cloud, i) => { cloud.position.x += Math.sin(time * .2 + i) * .0009 })
      for (let i = 0; i < 8; i++) {
        const id = i >> 1
        const a = time * .5 + id * 1.7
        dummy.position.set(Math.sin(a) * 1.7 + (id % 2 ? .7 : -.7), .9 + id * 2.6 + Math.sin(a * 2.3) * .35, 1 + Math.cos(a) * .5)
        dummy.rotation.set(-.6, (i % 2 ? 1 : -1) * (.35 + .9 * Math.abs(Math.sin(time * 11 + id))), i % 2 ? -1.35 : 1.35)
        dummy.updateMatrix()
        wings.setMatrixAt(i, dummy.matrix)
      }
      wings.instanceMatrix.needsUpdate = true
    },
    dispose() {
      releaseTree(group)
      wings.dispose()
      for (const material of [ink.body, ink.outline, soft.body, glow, sky.material, wings.material as MeshBasicMaterial]) material?.dispose()
    },
  }
}

/** The coconut that punishes a wrong answer. */
export function createCoconut() {
  const ink = createInk(.012)
  const shell = new Sculpt().add(ball(.2, .19, .2), fade('#8a563c', '#5f3626', .2, -.2))
  for (const [x, y] of [[-.05, .04], [.05, .04], [0, -.04]]) shell.add(ball(.026, .026, .015), '#3f2219', { at: [x, y, .19] })
  const node = inked(shell.build()!, ink)
  node.visible = false
  return {
    node,
    dispose() {
      releaseTree(node)
      ink.body.dispose()
      ink.outline?.dispose()
    },
  }
}

/** Little stars circling a dazed head. */
export function createDaze() {
  const node = new Group()
  const material = new MeshBasicMaterial({ color: '#ffe05c', side: DoubleSide })
  const edge = new MeshBasicMaterial({ color: '#7a4a1c', side: BackSide })
  for (let i = 0; i < 4; i++) {
    const piece = new Mesh(plate(star(.075), .02, .006), material)
    piece.position.set(Math.sin(Math.PI / 2 * i) * .42, 0, Math.cos(Math.PI / 2 * i) * .42)
    piece.add(new Mesh(plate(star(.095), .03, .008), edge))
    node.add(piece)
  }
  node.visible = false
  return {
    node,
    dispose() {
      releaseTree(node)
      material.dispose()
      edge.dispose()
    },
  }
}
