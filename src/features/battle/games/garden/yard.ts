import { CanvasTexture, Group, type Scene } from 'three'
import { cloud, gradient, ridge, scatter } from '@/shared/engine/scenery'
import { ball, fade, heart, lock, plate, releaseTree, Sculpt, surface, turned, type P3 } from '@/shared/engine/sculpt'
import { createInk, inked } from '@/shared/engine/toon'

/** Six beds around the middle, from the front left to the front right. */
export const plots: [number, number][] = [[-1.75, 1.3], [-3.05, -.95], [-1.15, -1.75], [1.15, -1.75], [3.05, -.95], [1.75, 1.3]]

function roundTree(art: Sculpt, x: number, z: number, size: number, random: () => number) {
  art.add(lock([[x, -.1, z], [x + .06 * size, .8 * size, z], [x, 1.7 * size, z]], [.24 * size, .17 * size, .13 * size], { flat: 1, around: [0, 0, 9] }), '#a97a5c')
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4
    const r = (.52 + random() * .22) * size
    const at: P3 = [x + Math.sin(a) * .62 * size, (2.05 + .5 * Math.cos(i * 1.7)) * size, z + Math.cos(a) * .34 * size]
    art.add(ball(r, r * .86, r * .8, 2.3, 18), fade(i % 3 ? '#a8e08a' : '#c2ec9c', i % 3 ? '#66bd74' : '#7ccb7c', at[1] + r * .7, at[1] - r * .7), { at })
  }
  for (const [dx, y, dz] of [[-.62, 2.3, .82], [.1, 2.02, .98], [.66, 2.42, .8], [-.18, 2.62, .74], [.42, 1.78, .84], [-.72, 1.8, .7]])
    art.add(ball(.1 * size), fade('#ffa394', '#ec5a62', (y + .1) * size, (y - .1) * size), { at: [x + dx * size, y * size, z + dz * size] }, surface.gem)
}

function cottage(art: Sculpt, x: number, z: number) {
  const at = (dx: number, y: number, dz = 0): P3 => [x + dx, y, z + dz]
  art.add(ball(1.05, .82, .8, 7, 24), fade('#fff8ea', '#f3dcc2', 1.6, 0), { at: at(0, .78) })
  art.add(turned([[0, 1.24], [.16, 1.16], [.72, .62], [1.42, .02], [1.46, -.1], [1.3, -.14], [0, -.1]], { segments: 34, smooth: 26, square: 2.8, depth: .86 }), fade('#ff9d86', '#e8636a', 2.8, 1.5), { at: at(0, 1.6) })
  art.add(turned([[0, .5], [.17, .5], [.17, .4], [.13, .38], [.14, 0]], { segments: 14, square: 4 }), '#f2cfae', { at: at(.72, 2.12, -.1) })
  art.add(ball(.3, .5, .06, 3.4, 20), '#c98553', { at: at(-.34, .5, .79) })
  art.add(ball(.23, .42, .06, 3.4, 20), fade('#e8ab74', '#d38f58', .9, .1), { at: at(-.34, .48, .83) })
  art.add(ball(.03), '#ffe07a', { at: at(-.2, .48, .92) })
  art.add(ball(.27, .27, .05, 3, 20), '#ffffff', { at: at(.46, .92, .8) })
  art.add(ball(.205, .205, .05, 3, 18), fade('#fff3b4', '#ffd27c', 1.1, .75), { at: at(.46, .92, .83) })
  art.add(ball(.2, .022, .02, 4, 10), '#ffffff', { at: at(.46, .92, .885) }).add(ball(.022, .2, .02, 4, 10), '#ffffff', { at: at(.46, .92, .885) })
  art.add(ball(.32, .075, .09, 5, 16), '#c98553', { at: at(.46, .6, .87) })
  for (let i = 0; i < 5; i++) art.add(ball(.075, .065, .06, 2, 10), ['#ff8fb5', '#ffe27a', '#ffffff'][i % 3], { at: at(.24 + i * .11, .69, .92) })
  art.add(plate(heart(.09), .03, .01), '#ffffff', { at: at(0, 1.98, .93), turn: [-.5, 0, 0] })
}

function fence(art: Sculpt) {
  for (let i = -11; i <= 11; i++) {
    const x = i * .52
    if (Math.abs(x) < .6) continue
    art.add(ball(.105, .36, .035, 6, 12), fade('#ffffff', '#f3e6ea', .7, .1), { at: [x, .38, -3.02] })
    art.add(ball(.105, .1, .035, 2, 12), '#ffffff', { at: [x, .72, -3.02] })
  }
  for (const side of [-1, 1]) for (const y of [.26, .54])
    art.add(ball(2.62, .045, .03, 8, 12), '#fdf1f1', { at: [side * 3.35, y, -3.07] })
  // A flower arch over the path.
  for (const side of [-1, 1]) art.add(turned([[.06, 1.75], [.075, 0]], { segments: 12 }), '#ffffff', { at: [side * .72, 0, -3.02] })
  const hoop: P3[] = Array.from({ length: 9 }, (_, i) => [-Math.cos(Math.PI * i / 8) * .74, 1.7 + Math.sin(Math.PI * i / 8) * .56, -3.02])
  art.add(lock(hoop, [.06, .06, .06], { flat: 1, around: [0, 0, 9], steps: 24 }), '#ffffff')
  for (let i = 0; i < 21; i++) {
    const a = Math.PI * i / 20
    const at: P3 = [-Math.cos(a) * .77, 1.68 + Math.sin(a) * .6, -2.95 + (i % 2) * .05]
    art.add(ball(.13, .11, .09, 2, 12), i % 2 ? '#7ccb74' : '#96db83', { at })
    if (i % 2) art.add(ball(.085, .085, .06, 2, 12), i % 4 > 1 ? '#ff9fc2' : '#fff1f6', { at: [at[0], at[1], at[2] + .09] })
  }
}

function bed(art: Sculpt, x: number, z: number) {
  art.add(turned([[0, .2], [.3, .185], [.55, .12], [.6, .03]], { segments: 30, smooth: 14, depth: .78 }), fade('#a8734f', '#855238', .2, .02), { at: [x, 0, z] })
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * 2 * i / 13
    art.add(ball(.145, .1, .115, 2.8, 14), i % 2 ? fade('#fff6ec', '#e8cfc4', .17, 0) : fade('#ffe6dc', '#e3b9ae', .17, 0),
      { at: [x + Math.sin(a) * .66, .055, z + Math.cos(a) * .53], turn: [0, a, 0] })
  }
}

function ground() {
  const art = new Sculpt()
  art.add(turned([[0, 0], [8.2, 0], [8.5, -.12], [8.1, -.5], [5.4, -1.4], [0, -1.7]], { segments: 64, depth: .56 }), fade('#a9e283', '#bd8c62', -.12, -.42))
  for (const [x, z] of plots) bed(art, x, z)
  for (let i = 0; i < 12; i++)
    art.add(turned([[0, .035], [.25, .03], [.28, -.02]], { segments: 18, depth: .7, square: 2.5 }), i % 2 ? '#fdeed6' : '#f5dfc4', { at: [.13 * Math.sin(i * 1.7), 0, 3 - i * .55], turn: [0, i * .4, 0] })
  return art
}

function meadow(random: () => number) {
  const art = new Sculpt()
  for (let i = 0; i < 130; i++) {
    const x = (random() - .5) * 13
    const z = random() * 6.6 - 2.7
    if (Math.abs(x) < .5) continue
    if (plots.some(([px, pz]) => Math.hypot(x - px, (z - pz) * 1.15) < .95)) continue
    if (i % 3) for (const [dx, h] of [[-.05, .13], [0, .19], [.06, .14]])
      art.add(lock([[x + dx, -.01, z], [x + dx * 1.5, h * .6, z], [x + dx * 2.5, h, z + .02]], [.026, .024, .002], { flat: .5, steps: 5, sides: 6 }), i % 2 ? '#74c767' : '#8bd576')
    else {
      const color = ['#ffffff', '#ffc4da', '#fff0a0'][i / 3 % 3]
      for (let k = 0; k < 5; k++) art.add(ball(.034, .02, .034, 2, 8), color, { at: [x + Math.sin(k * 1.257) * .044, .095, z + Math.cos(k * 1.257) * .044] })
      art.add(ball(.026, .022, .026, 2, 8), '#ffc94a', { at: [x, .108, z] })
    }
  }
  return art
}

export function createYard(scene: Scene) {
  const random = scatter(4117)
  const group = new Group()
  scene.background = gradient([[0, '#79cdf8'], [.45, '#c9ecff'], [.68, '#fff1de'], [1, '#ffe9cf']], pen => {
    const light = pen.createRadialGradient(130, 70, 6, 130, 70, 120)
    light.addColorStop(0, 'rgb(255 253 226 / 1)')
    light.addColorStop(.18, 'rgb(255 249 214 / .85)')
    light.addColorStop(1, 'rgb(255 244 214 / 0)')
    pen.fillStyle = light
    pen.fillRect(0, 0, 512, 256)
  })
  const far = createInk(0)
  const ink = createInk(.009)
  group.add(inked(new Sculpt()
    .add(ridge([[-16, 1.4], [-11, 2.3], [-7, 1.5], [-3, 2.2], [1.5, 1.4], [5.5, 2.3], [10, 1.5], [16, 2.1]]), fade('#a8dcc6', '#d8f3dc', 2.3, .4), { at: [0, -.5, -12] })
    .add(ridge([[-16, .9], [-10, .7], [-6, 1.3], [-1.5, .7], [3, 1.2], [8, .6], [16, 1.2]]), fade('#a4dc98', '#d3f2bd', 1.3, .1), { at: [0, -.5, -9] })
    .build()!, far))
  const garden = ground()
  fence(garden)
  cottage(garden, 4.15, -4.15)
  roundTree(garden, -4.2, -3.9, 1.05, random)
  roundTree(garden, 6.4, -4.6, .78, random)
  roundTree(garden, -6.6, -4.4, .8, random)
  group.add(inked(garden.build()!, ink), inked(meadow(random).build()!, far))

  const drift = [0, 1].map(i => {
    const puffs = new Sculpt()
    for (let k = 0; k < 4; k++) cloud(puffs, [(k - 1.5) * 5.2 + i * 2.4, 3 + (k * 7 + i * 3) % 4 * .4, -10 - i * 2], .62 + (k * 5 + i) % 3 * .15)
    const layer = inked(puffs.build()!, far)
    group.add(layer)
    return layer
  })
  scene.add(group)
  return {
    update(time: number) {
      drift.forEach((layer, i) => { layer.position.x = Math.sin(time * .03 + i * 2) * 1.6 })
    },
    dispose() {
      releaseTree(group)
      for (const material of [far.body, ink.body, ink.outline]) material?.dispose()
      if (scene.background instanceof CanvasTexture) scene.background.dispose()
    },
  }
}
