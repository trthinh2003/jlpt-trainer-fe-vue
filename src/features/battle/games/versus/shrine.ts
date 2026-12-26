import {
  CanvasTexture, DoubleSide, Group, InstancedMesh, MeshBasicMaterial, Object3D, Shape, SRGBColorSpace, type Scene,
} from 'three'
import { releaseTree } from '../../characters/doll/doll'
import { ball, fade, lock, petal, plate, Sculpt, turned, type P3 } from '../../engine/sculpt'
import { createInk, inked } from '../../engine/toon'

/** Repeatable scatter, so the garden looks the same on every visit. */
export function scatter(seed: number) {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
}

export function gradient(stops: [number, string][], extra?: (pen: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const pen = canvas.getContext('2d')!
  const paint = pen.createLinearGradient(0, 0, 0, 256)
  for (const [at, color] of stops) paint.addColorStop(at, color)
  pen.fillStyle = paint
  pen.fillRect(0, 0, 512, 256)
  extra?.(pen)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

function outline(points: [number, number][]) {
  const shape = new Shape().moveTo(...points[0])
  for (const [x, y] of points.slice(1)) shape.lineTo(x, y)
  return plate(shape, .02, 0)
}

const ridge = (points: [number, number][]) => outline([[points[0][0], -1], ...points, [points[points.length - 1][0], -1]])

function cloud(sculpt: Sculpt, at: P3, size: number) {
  for (const [x, y, r] of [[-1, 0, .5], [-.4, .22, .68], [.35, .12, .6], [1, -.05, .42]])
    sculpt.add(ball(r * size, r * size * .72, r * size * .5, 2, 16), fade('#ffffff', '#ffe3ee', at[1] + .3 * size, at[1] - .4 * size), { at: [at[0] + x * size, at[1] + y * size, at[2]] })
}

function cherryTree(sculpt: Sculpt, side: number, random: () => number) {
  const x = side * 3.75
  sculpt.add(lock([[x + side * .2, -.1, -1.5], [x, .8, -1.5], [x - side * .22, 1.6, -1.45], [x - side * .75, 2.35, -1.3]], [.3, .2, .17, .07], { flat: 1, around: [0, 0, 9] }), '#9c6b6a')
  sculpt.add(lock([[x - side * .1, 1.35, -1.5], [x + side * .4, 1.95, -1.4], [x + side * .7, 2.5, -1.4]], [.11, .09, .05], { flat: 1, around: [0, 0, 9] }), '#9c6b6a')
  for (let i = 0; i < 13; i++) {
    const r = .42 + random() * .3
    const at: P3 = [x + (random() - .55) * side * 1.9, 2.35 + random() * 1.2, -1.95 + random() * .7]
    sculpt.add(ball(r, r * .82, r * .85, 2.3, 18), fade(i % 3 ? '#ffc3d9' : '#ffdbe8', i % 3 ? '#ff8fb8' : '#ffa9c8', at[1] + r * .6, at[1] - r * .7), { at })
  }
}

function lantern(sculpt: Sculpt, x: number, z: number) {
  const at = (y: number): { at: P3 } => ({ at: [x, y, z] })
  sculpt.add(turned([[0, .12], [.24, .1], [.27, 0], [.27, -.1]], { square: 4, segments: 20 }), '#b9b3c6', at(.02))
  sculpt.add(turned([[.09, .5], [.11, .0]], { segments: 14 }), '#cbc5d6', at(.1))
  sculpt.add(turned([[0, .08], [.2, .06], [.17, 0], [0, -.01]], { square: 4, segments: 20 }), '#b9b3c6', at(.62))
  sculpt.add(turned([[0, .26], [.13, .25], [.14, 0], [0, -.01]], { square: 4, segments: 20 }), '#ffe9a6', at(.69))
  sculpt.add(turned([[0, .24], [.05, .2], [.13, .1], [.3, .02], [.3, -.03], [0, -.02]], { square: 3.6, segments: 24 }), '#8f88a6', at(.95))
  sculpt.add(ball(.05, .06, .05), '#8f88a6', at(1.2))
}

/** Floating shrine garden used by the 3D duel. */
export function createShrine(scene: Scene) {
  const random = scatter(20261)
  const group = new Group()
  scene.background = gradient([[0, '#6cc3f7'], [.42, '#bfe6ff'], [.66, '#ffe1ec'], [1, '#ffeccf']], pen => {
    const light = pen.createRadialGradient(256, 118, 10, 256, 118, 120)
    light.addColorStop(0, 'rgb(255 252 224 / .95)')
    light.addColorStop(.3, 'rgb(255 246 214 / .7)')
    light.addColorStop(1, 'rgb(255 240 220 / 0)')
    pen.fillStyle = light
    pen.fillRect(0, 0, 512, 256)
  })

  const far = createInk(0)
  const hills = new Sculpt()
    .add(ridge([[-14, .3], [-9, 1.2], [-6.6, .9], [-3.6, 1.9], [-.95, 4.1], [-.4, 4.25], [.4, 4.25], [.9, 4.05], [3.8, 1.8], [7, .8], [9.6, 1.3], [14, .3]]), fade('#93b4ee', '#dcd9f8', 3.8, .6), { at: [0, 0, -14] })
    .add(outline([[-1.62, 3.55], [-.95, 4.12], [-.4, 4.27], [.4, 4.27], [.9, 4.07], [1.56, 3.5], [1.05, 3.62], [.72, 3.24], [.3, 3.66], [-.1, 3.12], [-.52, 3.62], [-.95, 3.3], [-1.2, 3.64]]), '#ffffff', { at: [0, 0, -13.9] })
    .add(ridge([[-14, 1.2], [-10, 1.5], [-6.5, .8], [-3, 1.1], [0, .6], [3.4, 1.15], [7, .75], [10.5, 1.45], [14, 1]]), fade('#86cfae', '#d2f0cf', 1.4, .1), { at: [0, -.2, -11] })
  group.add(inked(hills.build()!, far))

  const ink = createInk(.011)
  const garden = new Sculpt()
  garden.add(turned([[0, 0], [5.6, 0], [5.9, -.1], [5.7, -.35], [4.6, -.9], [0, -1.4]], { segments: 60, depth: .62 }), fade('#9fdc7c', '#c98f6b', -.12, -.3))
  garden.add(turned([[0, .035], [2.72, .035], [2.8, 0], [2.8, -.1]], { segments: 56, depth: .5 }), '#f4dfc3', { at: [0, 0, .15] })
  garden.add(turned([[2.5, .043], [2.56, .043], [2.56, .02], [2.5, .02]], { segments: 56, depth: .5 }), '#e3bd98', { at: [0, 0, .15] })
  garden.add(turned([[0, .05], [.62, .05], [.64, .03]], { segments: 40, depth: .5 }), '#ff9db0', { at: [0, 0, .15] })
  garden.add(turned([[0, .055], [.46, .055], [.48, .04]], { segments: 40, depth: .5 }), '#fff1dc', { at: [0, 0, .15] })
  for (let i = 0; i < 5; i++) garden.add(turned([[0, .05], [.46, .05], [.5, 0], [.5, -.05]], { segments: 22, square: 3.4, depth: .42 }), i % 2 ? '#ead9cb' : '#f8ebda', { at: [Math.sin(i * 2) * .08, .0, -1.35 - i * .42] })

  // Torii gate.
  const red = fade('#ff6f61', '#e4483f', 2.8, .3)
  for (const side of [-1, 1]) {
    garden.add(turned([[.13, 2.75], [.16, .25], [.16, 0]], { segments: 18 }), red, { at: [side * 1.28, 0, -2.4], turn: [0, 0, side * .035] })
    garden.add(turned([[0, .3], [.2, .28], [.22, 0]], { segments: 18 }), '#4a3a55', { at: [side * 1.3, 0, -2.4] })
  }
  garden.add(lock([[-2.05, 3.02, -2.4], [-1, 2.84, -2.4], [0, 2.8, -2.4], [1, 2.84, -2.4], [2.05, 3.02, -2.4]], [.17, .15, .15, .15, .17], { flat: .95, around: [0, -20, -2.4] }), '#4a3a55')
  garden.add(lock([[-1.9, 2.82, -2.4], [-1, 2.68, -2.4], [0, 2.64, -2.4], [1, 2.68, -2.4], [1.9, 2.82, -2.4]], [.12, .11, .11, .11, .12], { flat: .9, around: [0, -20, -2.4] }), red)
  garden.add(lock([[-1.7, 2.2, -2.4], [0, 2.2, -2.4], [1.7, 2.2, -2.4]], [.1, .1, .1], { flat: .9, around: [0, -20, -2.4] }), red)
  garden.add(turned([[0, .24], [.15, .23], [.15, -.23], [0, -.24]], { square: 5, segments: 16, depth: .5 }), '#ffd873', { at: [0, 2.43, -2.36] })

  cherryTree(garden, -1, random)
  cherryTree(garden, 1, random)
  lantern(garden, -2.05, -1.25)
  lantern(garden, 2.05, -1.25)
  for (let i = 0; i < 46; i++) {
    const a = random() * Math.PI * 2
    const r = 2.95 + random() * 2.2
    const at: P3 = [Math.sin(a) * r, 0, Math.cos(a) * r * .58]
    if (at[2] > 1.75 && Math.abs(at[0]) < 2.6) continue
    if (i % 3) garden.add(lock([[-.05, 0, 0], [-.08, .1, 0], [-.13, .19, .02]], [.03, .028, .002], { flat: .5 }), '#6fbf5e', { at }).add(lock([[.02, 0, 0], [.03, .13, 0], [.06, .24, .02]], [.03, .028, .002], { flat: .5 }), '#82cf6b', { at })
    else garden.add(ball(.06, .045, .06, 2, 10), ['#ffffff', '#ffd1e0', '#fff2a8'][i % 9 / 3], { at: [at[0], .07, at[2]] })
  }
  group.add(inked(garden.build()!, ink))

  const sky = createInk(0)
  const drift = [new Group(), new Group()]
  drift.forEach((layer, i) => {
    const puffs = new Sculpt()
    for (let k = 0; k < 4; k++) cloud(puffs, [(k - 1.5) * 5.4 + i * 2.2, 3.1 + (k * 7 + i * 3) % 4 * .5, -9 - i * 2], .62 + (k * 5 + i) % 3 * .14)
    layer.add(inked(puffs.build()!, sky))
    group.add(layer)
  })

  const petals = new InstancedMesh(plate(petal(.085), .004, 0), new MeshBasicMaterial({ color: '#ffb3cf', side: DoubleSide }), 34)
  petals.frustumCulled = false
  const flight = Array.from({ length: petals.count }, () => ({ x: random() * 9 - 4.5, y: random() * 3.6, z: random() * 3.4 - 2, speed: .22 + random() * .3, phase: random() * 6 }))
  group.add(petals)
  scene.add(group)
  const dummy = new Object3D()

  return {
    update(time: number) {
      drift.forEach((layer, i) => { layer.position.x = Math.sin(time * .03 + i * 2) * 1.6 })
      flight.forEach((item, i) => {
        const y = 3.6 - (item.y + time * item.speed) % 3.6
        dummy.position.set((item.x + time * .22 + 4.5) % 9 - 4.5 + Math.sin(time + item.phase) * .2, y, item.z)
        dummy.rotation.set(time * 1.3 + item.phase, time * .9, item.phase)
        dummy.updateMatrix()
        petals.setMatrixAt(i, dummy.matrix)
      })
      petals.instanceMatrix.needsUpdate = true
    },
    dispose() {
      releaseTree(group)
      ;(petals.material as MeshBasicMaterial).dispose()
      petals.dispose()
      for (const material of [far.body, ink.body, ink.outline, sky.body]) material?.dispose()
      if (scene.background instanceof CanvasTexture) scene.background.dispose()
    },
  }
}
