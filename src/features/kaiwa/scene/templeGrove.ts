import { Color, DoubleSide, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, type Scene } from 'three'
import { foliage, leaflets, type Leaves } from '@/shared/engine/plants'
import { scatter } from '@/shared/engine/scenery'
import { fade, lock, Sculpt, type P3 } from '@/shared/engine/sculpt'
import { box, rod } from './kit'
import { painted } from './signs'
import { printLeaf } from './templeAutumn'

const palette: Leaves[] = [
  ['#ff6432', '#901029'], ['#ffb323', '#d72b14'], ['#ffef67', '#ed8515'], ['#ff3531', '#710f2b'],
]
const green: Leaves = ['#80af59', '#184640']
export const trees = [
  [-4.54, 13, 4.7, 3], [4.49, 10, 4.82, 0], [-5.38, 1.27, 5.3, 2], [4.76, 5.9, 5.2, 1],
  [5.04, -.68, 5.4, 2], [-4.87, -6.71, 5.24, 0], [4.64, -5.2, 5.2, 3],
  [-4.78, -10.5, 5.9, 1], [5.13, -12.6, 6, 1], [-6.21, -14.67, 7, 3],
  [4.69, -17.3, 6.4, 0], [-4.74, -19.3, 6.54, 2], [6.44, -23, 7.1, 2], [-7, -24, 7.56, 3],
]

function sprays() {
  const map = painted(1, 1, (p, w) => {
    const random = scatter(173)
    for (let i = 0; i < 87; i++) {
      const a = i * 2.4, r = random() ** .6 * .39
      const x = .5 + r * Math.cos(a), y = .5 + r * Math.sin(a)
      printLeaf(p, x * w, y * w, w * (.047 + random() * .069), a - 1, ['#ffeddb', '#ffb597', '#ffffff', '#e0aa9c'][i % 4])
    }
  }, 256)
  return new InstancedMesh(new PlaneGeometry(), new MeshBasicMaterial({ map, side: DoubleSide, alphaTest: .38 }), 9000)
}

export function grove(scene: Scene, art: Sculpt) {
  const random = scatter(991), scatterLeaves = scatter(319), forest = new Sculpt(), leaves = sprays(), one = new Object3D()
  const root = new Color('#422638'), branch = new Color('#925038')
  const bark = (p: { y: number }, c: Color) => c.lerpColors(root, branch, Math.min(1, Math.max(0, (p.y - .3) / 4.7)))
  const limb = (path: P3[], radii: number[]) => art.add(lock(path, radii, { steps: 5, sides: 7, flat: 1 }), bark)
  let count = 0
  function crown(at: P3, r: number, colors: Leaves, tall: number, detail = false) {
    const [x, y, z] = at, [light, dark] = colors
    const paint = fade(light, dark, y + r * tall * .67, y - r * tall * .88)
    forest.add(foliage(r * .88, random, tall, 18, detail ? 12 : 8), paint, { at })
    const sunny = new Color(light), shade = new Color(dark)
    const n = detail ? 32 : 14
    for (let j = 0; j < n; j++) {
      const a = j * 2.4, dy = (j + .5) * 2 / n - 1, w = Math.sqrt(1 - dy * dy)
      const dx = Math.cos(a) * w, dz = Math.sin(a) * w
      one.position.set(x + dx * r, y + dy * r * tall, z + dz * r)
      one.rotation.set(-dy * 1.61 + scatterLeaves() * .5 - .25, Math.atan2(dx, dz), a, 'YXZ')
      one.scale.setScalar(r * ((detail ? .7 : .97) + scatterLeaves() * .33))
      one.updateMatrix()
      leaves.setMatrixAt(count, one.matrix)
      leaves.setColorAt(count++, shade.clone().lerp(sunny, Math.min(1, .45 + dy * .32 + dx * .12 + scatterLeaves() * .34)))
    }
  }

  for (const [x, z, h, dye] of trees) {
    const old = z === -14.67, width = old ? 1.18 : .32 + random() * .13, s = Math.sign(x)
    const trunk = lock([[x, -.25, z], [x + .14, h * .29, z], [x - s * .24, h * .58, z + .12], [x - s * .6, h, z]],
      [width * 1.28, width, width * .72, .1], { steps: 8, sides: old ? 52 : 14, flat: 1 })
    art.add(trunk, (p, c) => {
      bark(p, c)
      const a = Math.atan2(p.x - x - p.y * .065, p.z - z)
      c.multiplyScalar(1 + .27 * Math.sin(a * (old ? 16 : 5) + p.y) + .18 * Math.sin(7 * a - p.y * 2))
    })
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4, u = Math.cos(a), v = Math.sin(a), r = (old ? 2.15 : 1.55) * (.76 + .39 * random())
      const reach = z < -21 ? 6.4 : z < -16 ? 5.02 : z < -9 ? 4.24 : z < -2 ? 3.03 : 1.23
      const dx = s * Math.max(reach - Math.abs(x), i ? u * (2.22 + random()) - .94 : -1.16), dz = i ? v * 2.2 : 0
      const y = h + (i ? random() * 1.36 - .87 : 1.56)
      const tip: P3 = [x + dx, y, z + dz]
      limb([[x, h * .39, z], [x + dx * .32, h * .59, z + dz * .54], [x + dx * .8, y - .57, z + dz * .74], tip], [width * .39, width * .23, .072, .024])
      if (i < 5 || old) limb([[x + .12, width * 1.52, z], [x + u * width * .91, .24, z + v * width], [x + u * width * 1.42, -.05, z + v * width * 1.42]], [width * .45, width * .29, .043])
      crown(tip, r, palette[dye], .54, true)
    }
  }
  for (const [x, z] of [[7.5, 1.8], [-10.5, -8.95], [7, -15.1], [-7.74, -20.9], [6.78, 13]]) {
    limb([[x, -.1, z], [x - .44, 1.9, z], [x + .26, 3.17, z], [x, 5.6, z]], [.29, .18, .16, .052])
    for (let i = 0; i < 6; i++) {
      const y = 2.3 + i * .64, tip: P3 = [x + Math.cos(i * 3) * (1.9 - .32 * i), y, z + .45 * Math.sin(i)]
      const base = i < 2 ? -.4 : i === 2 ? 0 : .15
      limb([[x + base, y - .86, z], [tip[0] * .52 + x * .48, y - .27, z], tip], [.131, .087, .04])
      crown(tip, 1.38, green, .39)
      forest.add(leaflets(1.28, 38, .26, random, .37), '#50874d', { at: tip })
    }
  }
  for (const [x, z] of [[6, 3], [7.6, -7], [-8.3, -12], [6.7, -19]]) {
    for (let j = 0; j < 10; j++) {
      const u = x + random() * 1.88 - .94, v = z + j * .31 - 1.55, h = 4.2 + random() * 2
      art.add(rod(.077, h, 7), fade('#cdda61', '#476336', h, 0), { at: [u, h / 2, v] })
      for (let k = 1; k < 8; k++) art.add(rod(.087, .048, 6), '#d7c77b', { at: [u, h * k / 8, v] })
      forest.add(leaflets(.51, 23, .41, random, 1.59), '#86a33f', { at: [u, h - .47, v] })
    }
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 66; j++) {
      const x = s * (17 + random() * 14), z = random() * 55 - 33, r = 1.5 + random() * 2.2
      crown([x, random() * 2.7, z], r, j % 6 ? palette[j % 4] : green, 1.17)
    }
    for (let j = 0; j < 46; j++) {
      const z = -27 + j
      if (s < 0 && z > -17 && z < 11) continue
      if (s > 0 && z >= -11 && z <= -8) continue
      const y = z < -12 ? .96 : z < -4 ? .53 : .25
      crown([s * (5.52 + random()), y, z], .72 + random() * .68, j % 7 ? green : palette[1], .87)
    }
  }
  for (let j = 0; j < 44; j++) {
    const x = random() * 44 - 22
    crown([x, 7 + random() * 11, -46 + random() * 5], 4.7, palette[j % 4], 1)
    if (j % 3 === 0) crown([x, 1, 28], 3, palette[j % 4], 1.3)
  }
  for (let j = 0; j < 15; j++) crown([-13.28, random() * .96, -10.4 + j * .87], 1.24, j % 5 ? green : palette[1], 1)
  for (let j = 0; j < 8; j++) crown([-5.2 - random() * 2, .18, 10.23 + .51 * j], .94, green, .88)
  art.add(box(82, .22, 88), '#a89c48', { at: [0, -.14, 0] })
  leaves.count = count
  scene.add(leaves, new Mesh(forest.build()!, new MeshBasicMaterial({ vertexColors: true })))
}
