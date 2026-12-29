import { BufferAttribute, BufferGeometry, CylinderGeometry } from 'three'
import { scatter } from '../../engine/scenery'
import { ball, fade, lock, plate, Sculpt, smoothNormals, star, turned, type P3 } from '../../engine/sculpt'

type Random = () => number
export type Leaves = [light: string, dark: string]

const onSphere = (random: Random): P3 => {
  const y = random() * 1.7 - .7, a = random() * Math.PI * 2, r = Math.sqrt(Math.max(0, 1 - y * y))
  return [Math.cos(a) * r, y, Math.sin(a) * r]
}

/** A crown of leaves: tufts swell out of a ball, and the gaps between them are darker. */
export function foliage(radius: number, random: Random, tall = .86, tufts = 26, segments = 28) {
  const geometry = ball(radius, radius, radius, 2, segments)
  const at = geometry.attributes.position.array as Float32Array
  const centers = Array.from({ length: tufts }, () => onSphere(random))
  const shade = new Float32Array(at.length / 3 * 2)
  for (let i = 0; i < at.length; i += 3) {
    const x = at[i] / radius, y = at[i + 1] / radius, z = at[i + 2] / radius
    let swell = 0
    for (const [a, b, c] of centers) swell = Math.max(swell, 1 - ((x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2) / .3)
    const grow = .8 + .3 * Math.sqrt(swell)
    at[i] *= grow
    at[i + 1] *= grow * tall
    at[i + 2] *= grow
    shade[i / 3 * 2] = .66 + .4 * swell
  }
  geometry.setAttribute('shade', new BufferAttribute(shade, 2))
  return smoothNormals(geometry)
}

/** Single leaves around a crown, so its edge looks like a tree and not like a cloud. */
export function leaflets(radius: number, count: number, size: number, random: Random, tall = .86) {
  const points: number[] = [], normals: number[] = [], shade: number[] = [], faces: number[] = []
  for (let i = 0; i < count; i++) {
    const [x, y, z] = onSphere(random)
    const a = random() * Math.PI * 2, long = size * (.8 + random() * .6), wide = long * .42
    // Two directions in the plane that touches the crown.
    const flat = Math.hypot(x, z) || 1
    const u = [-z / flat, 0, x / flat], v = [-x * y / flat, flat, -z * y / flat]
    const along = u.map((value, k) => value * Math.cos(a) + v[k] * Math.sin(a))
    const across = u.map((value, k) => -value * Math.sin(a) + v[k] * Math.cos(a))
    const base = [x * radius * 1.02, y * radius * tall * 1.02, z * radius * 1.02]
    const out = [x, y, z]
    const tone = .8 + random() * .36, first = points.length / 3
    const corners: [number, number, number][] = [[0, 0, 0], [.5, .5, .1], [1, 0, .34], [.5, -.5, .1]]
    for (const [l, w, lift] of corners) {
      points.push(...base.map((value, k) => value + along[k] * l * long + across[k] * w * wide * 2 + out[k] * lift * long))
      normals.push(x, y, z)
      shade.push(tone, 0)
    }
    faces.push(first, first + 1, first + 2, first, first + 2, first + 3, first, first + 2, first + 1, first, first + 3, first + 2)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3))
  geometry.setAttribute('shade', new BufferAttribute(new Float32Array(shade), 2))
  geometry.setIndex(faces)
  geometry.userData.under = true
  return geometry
}

function crown(art: Sculpt, [x, y, z]: P3, radius: number, [light, dark]: Leaves, random: Random, tall = .86, leaves = 54, size = .24) {
  const paint = fade(light, dark, y + radius * .75, y - radius * .8)
  art.add(foliage(radius, random, tall, 26, radius < .7 ? 20 : 26), paint, { at: [x, y, z] })
  art.add(leaflets(radius, leaves, size, random, tall), paint, { at: [x, y, z] })
}

function trunk(art: Sculpt, path: P3[], widths: number[], color: Leaves) {
  art.add(lock(path, widths, { flat: 1, steps: 12, sides: 10 }), fade(color[0], color[1], path[path.length - 1][1], 0))
  // Roots flare out where the tree meets the ground.
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26 + .3, r = widths[0]
    art.add(lock([[Math.cos(a) * r * .5, r * 1.3, Math.sin(a) * r * .5], [Math.cos(a) * r * 1.3, .1, Math.sin(a) * r * 1.3], [Math.cos(a) * r * 2, -.08, Math.sin(a) * r * 2]], [r * .42, r * .3, .02], { flat: 1, steps: 5, sides: 6 }), color[1])
  }
}

const bark: Leaves = ['#a9785a', '#6f4a40']

/** Wide and round, like an old camphor tree. */
export function broadleaf(leaves: Leaves[], seed: number, wood = bark) {
  const art = new Sculpt()
  const random = scatter(seed)
  trunk(art, [[0, -.2, 0], [.08, .9, 0], [-.05, 1.8, .04], [.04, 2.7, 0]], [.34, .24, .19, .13], wood)
  for (const [x, y, z] of [[-1.05, 2.75, .15], [1.1, 2.85, -.1], [.25, 3, .8], [-.2, 3, -.7]]) art.add(lock([[0, 1.5, 0], [x * .5, 2.15, z * .5], [x, y, z]], [.14, .09, .05], { flat: 1, steps: 7, sides: 8 }), wood[1])
  const places: [number, number, number, number][] = [[0, 3.75, 0, 1.22], [-1.12, 3.05, .15, .92], [1.16, 3.15, -.1, .95], [.2, 3.05, .85, .82], [-.35, 4.55, -.05, .8], [.65, 4.35, .1, .78]]
  places.forEach(([x, y, z, r], i) => crown(art, [x, y, z], r, leaves[i % leaves.length], random))
  return art
}

/** Tall and airy: branches fan out from low on the trunk. */
export function zelkova(leaves: Leaves[], seed: number) {
  const art = new Sculpt()
  const random = scatter(seed)
  trunk(art, [[0, -.2, 0], [0, 1, 0], [.03, 2, 0]], [.27, .2, .17], ['#b08f78', '#7c5e52'])
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05, r = 1 + (i % 2) * .5
    art.add(lock([[0, 1.5, 0], [Math.cos(a) * r * .45, 2.9, Math.sin(a) * r * .4], [Math.cos(a) * r, 4.3, Math.sin(a) * r * .85]], [.12, .075, .03], { flat: 1, steps: 8, sides: 7 }), '#8a6a5b')
    crown(art, [Math.cos(a) * r, 4.35 + (i % 3) * .3, Math.sin(a) * r * .85], .82, leaves[i % leaves.length], random, .8, 40, .2)
  }
  crown(art, [0, 5.4, 0], 1.02, leaves[0], random, .8, 48, .2)
  return art
}

/** A straight cedar: layers of drooping branches. */
export function cedar(leaves: Leaves, seed: number) {
  const art = new Sculpt()
  const random = scatter(seed)
  trunk(art, [[0, -.2, 0], [0, 2, 0], [0, 5.6, 0]], [.24, .17, .04], ['#a06a50', '#75473c'])
  for (let layer = 0; layer < 7; layer++) {
    const y = 1.5 + layer * .72, reach = 1.45 * (1 - layer / 7.6), count = 9 - Math.floor(layer * .7)
    for (let i = 0; i < count; i++) {
      const a = i / count * Math.PI * 2 + layer * .7 + random() * .3, r = reach * (.86 + random() * .28)
      art.add(lock([[0, y + .5, 0], [Math.cos(a) * r * .55, y + .3, Math.sin(a) * r * .55], [Math.cos(a) * r, y - .18, Math.sin(a) * r]], [.26, .32 * (1 - layer / 11), .03], { flat: .5, steps: 7, sides: 8, around: [0, y - 6, 0] }),
        fade(leaves[0], leaves[1], y + .55, y - .35))
    }
    art.add(leaflets(reach * .8, 16, .2, random, .4), leaves[layer % 2], { at: [0, y + .1, 0] })
  }
  art.add(lock([[0, 6.1, 0], [0, 6.6, 0], [0, 7.15, 0]], [.3, .17, .01], { flat: 1, steps: 6, sides: 9 }), leaves[0])
  return art
}

/** A garden pine: a leaning trunk that carries flat pads of needles. */
export function pine(leaves: Leaves, seed: number) {
  const art = new Sculpt()
  const random = scatter(seed)
  trunk(art, [[0, -.2, 0], [.35, .9, .05], [-.15, 1.9, 0], [.4, 2.9, .05], [.25, 3.7, 0]], [.26, .2, .17, .11, .06], ['#a86f55', '#6d463f'])
  const pads: [number, number, number, number][] = [[1.25, 1.95, .1, .78], [-1.15, 2.4, -.05, .84], [1.35, 3.05, 0, .72], [-.5, 3.35, .3, .66], [.3, 3.95, 0, .86]]
  for (const [x, y, z, r] of pads) {
    art.add(lock([[.05, y - .55, 0], [x * .55, y - .2, z], [x, y - .08, z]], [.09, .065, .04], { flat: 1, steps: 6, sides: 7 }), '#7d5145')
    crown(art, [x, y + .06, z], r, leaves, random, .42, 62, .18)
  }
  return art
}

export function bamboo(seed: number) {
  const art = new Sculpt()
  const random = scatter(seed)
  for (let i = 0; i < 9; i++) {
    const x = random() * 2.4 - 1.2, z = random() * 1.6 - .8, high = 4.6 + random() * 1.8, bend = random() * .9 - .45
    art.add(lock([[x, 0, z], [x + bend * .2, high * .5, z], [x + bend, high, z]], [.075, .065, .03], { flat: 1, steps: 12, sides: 8 }), fade('#b6da72', '#6fae55', high, 0))
    for (let k = 1; k < 8; k++) art.add(new CylinderGeometry(.086, .086, .035, 8), '#d6eda0', { at: [x + bend * (k / 8) ** 2 * .95, high * k / 8, z] })
    art.add(leaflets(.62, 26, .34, random, 1.3), i % 2 ? '#7cc45c' : '#96d468', { at: [x + bend * .82, high * .9, z] })
  }
  return art
}

export function palm() {
  const art = new Sculpt()
  art.add(ball(.95, .2, .8, 2.4, 20), '#f7dcae', { at: [0, .02, 0] })
  for (let i = 0; i < 9; i++) art.add(lock([[Math.cos(i * .7) * .3, .1, Math.sin(i * .7) * .3], [Math.cos(i * .7) * .5, .42, Math.sin(i * .7) * .5], [Math.cos(i * .7) * .85, .5, Math.sin(i * .7) * .85]], [.05, .05, .006], { flat: .4, steps: 4, sides: 5 }), i % 2 ? '#7cc96a' : '#5cb163')
  art.add(lock([[0, 0, 0], [.2, 1.6, 0], [.65, 3.6, 0]], [.25, .17, .13], { flat: 1, steps: 12 }), fade('#c99a68', '#94643f', 3.6, 0))
  for (let i = 1; i < 9; i++) art.add(new CylinderGeometry(.21 - i * .008, .19 - i * .008, .05, 10), '#83573a', { at: [.02 + .009 * i * i, i * .39, 0], turn: [0, 0, -.12] })
  for (let i = 0; i < 9; i++) {
    const a = i * Math.PI * 2 / 9, c = Math.cos(a), s = Math.sin(a)
    // Leaflets on both sides of a curved rib.
    for (let k = 1; k < 9; k++) {
      const t = k / 9, r = t * 2.1, y = 3.62 + .62 * Math.sin(t * 2.6) - t * t * 1.05
      for (const side of [-1, 1]) art.add(lock([[.65 + c * r, y, s * r], [.65 + c * (r + .22) - s * side * .3, y - .1, s * (r + .22) + c * side * .3], [.65 + c * (r + .38) - s * side * .58 * (1.1 - t), y - .34, s * (r + .38) + c * side * .58 * (1.1 - t)]], [.05, .075, .008], { flat: .22, steps: 4, sides: 5 }), (i + k) % 2 ? '#5fc46d' : '#46ac68')
    }
  }
  for (const a of [0, 2.1, 4.2]) art.add(ball(.17), '#8a5a3a', { at: [.65 + Math.cos(a) * .22, 3.4, Math.sin(a) * .22] })
  return art
}

export function hedge(leaves: Leaves, seed: number, flower?: string) {
  const art = new Sculpt()
  const random = scatter(seed)
  for (const [x, y, z, r] of [[0, .42, 0, .62], [-.68, .3, .1, .48], [.7, .32, -.05, .5]]) crown(art, [x, y, z], r, leaves, random, .84, 26, .15)
  if (flower) for (let i = 0; i < 12; i++) {
    const x = random() * 2 - 1, y = .45 + random() * .42, z = .42 + random() * .16
    art.add(plate(star(.1, 5, .55), .02, 0), flower, { at: [x, y, z], turn: [0, 0, i] })
    art.add(plate(star(.04, 4, .75), .02, 0), '#ffe27a', { at: [x, y, z + .02] })
  }
  return art
}

export function sunflowers(seed: number) {
  const art = new Sculpt()
  const random = scatter(seed)
  for (let i = 0; i < 8; i++) {
    const x = i * .42 - 1.5 + random() * .2, z = random() * .9 - .45, high = 1.3 + random() * .7
    art.add(lock([[x, 0, z], [x + .04, high * .6, z], [x, high, z + .04]], [.04, .035, .03], { flat: 1, steps: 6, sides: 6 }), '#5aa24f')
    for (const side of [-1, 1]) art.add(lock([[x, high * .45, z], [x + side * .2, high * .56, z + .05], [x + side * .38, high * .46, z + .08]], [.02, .1, .01], { flat: .2, steps: 5, sides: 6 }), '#6fbd58')
    for (const layer of [0, 1]) art.add(plate(star(.35 - layer * .03, 13, .56), .02, 0), layer ? '#ffcf3f' : '#ffb82e', { at: [x, high, z + .08 + layer * .025], turn: [0, 0, layer * .24] })
    art.add(ball(.14, .14, .06, 2, 12), '#7d4a2c', { at: [x, high, z + .1] })
  }
  return art
}

/** A flooded field with rows of young rice. */
export function paddy(seed: number) {
  const art = new Sculpt()
  const random = scatter(seed)
  art.add(ball(4.6, .1, 3.9, 9, 26), '#8a6a4d', { at: [0, -.03, 0] })
  art.add(ball(4.3, .1, 3.6, 9, 26), fade('#a9e3ee', '#7cc8dc', .1, 0), { at: [0, .025, 0] })
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) {
    const x = i - 4 + random() * .14, z = j - 3 + random() * .14
    for (let k = 0; k < 5; k++) {
      const a = k * 1.26 + random(), high = .42 + random() * .22
      art.add(lock([[x, .08, z], [x + Math.cos(a) * .05, high * .7, z + Math.sin(a) * .05], [x + Math.cos(a) * .2, high, z + Math.sin(a) * .2]], [.035, .028, .004], { flat: .4, steps: 2, sides: 3 }), k % 2 ? '#86cc58' : '#a4dd66')
    }
  }
  return art
}

export function sheaf() {
  const art = new Sculpt()
  for (let i = 0; i < 16; i++) {
    const a = i * .7, r = .2 + (i % 3) * .07
    art.add(lock([[Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * .09, .6, Math.sin(a) * .09], [Math.cos(a) * r * 1.5, 1.05 + (i % 4) * .05, Math.sin(a) * r * 1.5]], [.08, .06, .012], { flat: 1, steps: 6, sides: 5 }), i % 2 ? '#f7cf6b' : '#e9ae4a')
  }
  art.add(turned([[.2, .06], [.22, 0], [.2, -.06]], { segments: 12 }), '#e8505b', { at: [0, .55, 0] })
  return art
}
