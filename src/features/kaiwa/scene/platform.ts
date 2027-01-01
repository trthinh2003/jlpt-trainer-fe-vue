import { CylinderGeometry, type Scene } from 'three'
import { ball, fade, Sculpt } from '@/shared/engine/sculpt'
import { box, rod, stand } from './kit'
import type { Solid, Stage } from './plan'
import { morning, paving, railway } from './platformMorning'
import { edge, posts } from './platformPlan'
import { shop } from './platformShop'
import { signage } from './platformSigns'
import { traffic } from './platformTrain'

const teal = '#21777c', beam = '#376576', ivory = '#fff9dc'

function shelter(art: Sculpt, solids: Solid[]) {
  art.add(box(9, 1.24, 50), '#969299', { at: [0, -.63, -2] })
  art.add(box(.33, 4.24, 50), fade('#fdf0d3', '#ddcfc2', 3, 0), { at: [-4.62, 2.12, -2] })
  for (const y of [.18, 1.14, 3.36]) art.add(box(.19, y > 1 ? .082 : .36, 50), teal, { at: [-4.43, y, -2] })
  for (let i = 0; i < 32; i++) art.add(box(.068, 4.12, .044), '#bba998', { at: [-4.45, 2.06, -26.7 + i * 1.6] })
  for (const x of [-4.3, -1.95, .4, 2.74, 4.32]) art.add(box(.124, .23, 46), beam, { at: [x, 4.18, -2] })
  for (const z of posts) {
    const x = 4.2
    art.add(box(.225, 4.06, .228), '#e4f0e3', { at: [x, 2.03, z] })
    art.add(box(.275, 1.03, .27), teal, { at: [x, .516, z] })
    art.add(box(.284, .12, .28), '#ffa72d', { at: [x, 1.13, z] })
    art.add(box(.27, .52, .266), beam, { at: [x, 3.79, z] })
    art.add(box(1.55, .15, .136), teal, { at: [x - .56, 3.59, z], turn: [0, 0, .72] })
    art.add(box(9.05, .24, .18), beam, { at: [0, 4, z] })
    art.add(box(9.08, .053, .266), teal, { at: [0, 3.86, z] })
    art.add(box(.24, 4.11, .22), teal, { at: [-4.29, 2.06, z] })
    if (z === posts[0]) continue
    art.add(box(9.15, .15, 9.67), '#f2debc', { at: [0, 4.36, z + 5.7] })
    for (let i = 0; i < 9; i++) art.add(box(9, .088, .081), '#a78165', { at: [0, 4.27, z + 1.16 + 1.13 * i] })
    for (const dz of [1.1, 5.7, 10.3]) art.add(box(9.02, .14, .122), '#669395', { at: [0, 4.08, z + dz] })
    for (const x of [-2.55, 1.35]) for (const dz of [2.96, 8.46]) {
      art.add(box(.35, .14, 2.6), '#809192', { at: [x, 4.1, z + dz] })
      art.add(box(.255, .076, 2.48), ivory, { at: [x, 4, z + dz] })
    }
    for (const s of [-1, 1]) {
      art.add(new CylinderGeometry(.18, .074, .34, 14), ivory, { at: [-3.26, 3.69, z + s * .18], turn: [s * 1.91, 0, 0] })
      art.add(rod(.151, .016, 14), '#596870', { at: [-3.26, 3.63, z + s * .346], turn: [s * 1.91, 0, 0] })
    }
    art.add(rod(.04, .31), beam, { at: [-3.26, 3.79, z] })
  }
  for (const z of [-21.82, 16.84]) {
    const x = z > 0 ? 0 : 1.34
    for (let i = 0; i < 16; i++) {
      const left = x + (i - 7.5) * (4.13 - x) / 8
      art.add(rod(.027, 1.06, 6), teal, { at: [left, .53, z] })
    }
    for (const y of [.17, 1.05]) art.add(box(8.4 - x * 2, .078, .067), teal, { at: [x, y, z] })
  }
  solids.push([edge - .06, 8, -28, 24])
}

function facilities(art: Sculpt, solids: Solid[]) {
  for (const z of [4.47, -12.11, -15.31]) {
    for (let i = -2; i <= 2; i++) {
      const at = z + i * .6, dye = i === -2 ? '#ff9959' : '#36b3af'
      art.add(ball(.29, .065, .285, 5, 12), dye, { at: [-3.87, .506, at] })
      art.add(ball(.067, .331, .283, 5, 12), dye, { at: [-4.13, .757, at], turn: [0, 0, .183] })
    }
    art.add(box(.35, .099, 2.98), beam, { at: [-3.93, .399, z] })
    for (const s of [-1, 1]) {
      art.add(box(.15, .38, .114), beam, { at: [-3.92, .19, z + s * 1.11] })
      art.add(box(.47, .046, .14), beam, { at: [-3.92, .026, z + s * 1.11] })
    }
    solids.push([-6, -3.56, z - 1.5, z + 1.5])
  }
  for (let i = 0; i < 20; i++) {
    const h = .173 * (i + 1), z = -18.79 - i * .333
    art.add(box(2.9, h, .34), '#afb9bf', { at: [-2.89, h / 2, z] })
    art.add(box(2.9, .037, .086), '#ffd14a', { at: [-2.89, h, z + .146] })
    if (!(i % 3)) for (const x of [-4.18, -1.59]) art.add(rod(.036, 1), beam, { at: [x, h + .5, z] })
  }
  for (const x of [-4.18, -1.59]) art.add(rod(.055, 7.18), teal, { at: [x, 2.74, -21.86], turn: [-1.092, 0, 0] })
  art.add(box(16, .36, 2.8), beam, { at: [-5, 3.27, -26.5] })
  art.add(box(16, 2.94, 2.75), '#d8ebef', { at: [-5, 4.85, -26.5] })
  art.add(box(16.6, .23, 3.4), teal, { at: [-5, 6.42, -26.5] })
  for (let i = 0; i < 10; i++) {
    const x = 2.2 - 1.4 * i
    art.add(box(1.26, 1.56, .093), fade('#67b4db', '#e0fbff', 5.8, 4), { at: [x, 5.09, -25.11] })
    art.add(box(.051, 1.56, .12), beam, { at: [x, 5.09, -25.09] })
  }
  for (const s of [-1, 1]) {
    art.add(box(.36, 3.26, .38), teal, { at: [2.64, 1.59, -26.5 + s] })
    art.add(box(1.35, .18, .23), beam, { at: [2.13, 2.68, -26.5 + s], turn: [0, 0, -.71] })
  }
  solids.push([-6, -1.4, -27, -18.6])
}

export function createPlatform(scene: Scene): Stage {
  const solids: Solid[] = []
  const art = new Sculpt()
  morning(scene)
  railway(art)
  shelter(art, solids)
  facilities(art, solids)
  shop(scene, art, solids)
  signage(scene, art)
  paving(scene)
  scene.add(stand(art, .006))
  return { solids, ...traffic(scene) }
}
