import { Color, Group, type Vector3 } from 'three'
import { inked, type Ink } from '@/shared/engine/toon'
import { ball, fade, lock, Sculpt, turned, type P3, type Paint } from '@/shared/engine/sculpt'

interface Species {
  height: number
  /** Leans the open flower toward the camera. */
  tilt: number
  colors: string[]
  leaves: number
  head: (art: Sculpt) => void
}

const green = { stem: '#6fbd62', leaf: '#8ed477', deep: '#4f9f5b' }

/** Color by distance from the middle of a flower that faces forward. */
function spread(inner: string, outer: string, reach: number, from = 0): Paint {
  const a = new Color(inner)
  const b = new Color(outer)
  return (point: Vector3, color: Color) => color.lerpColors(a, b, Math.min(1, Math.max(0, (Math.hypot(point.x, point.y) - from) / (reach - from))))
}

interface Ring { count: number; reach: number; wide: number; paint: Paint; cup?: number; lift?: number; turn?: number; start?: number; sharp?: boolean }

/** One ring of petals around the middle. */
function ring(art: Sculpt, { count, reach, wide, paint, cup = .06, lift = 0, turn = 0, start = .12, sharp = false }: Ring) {
  for (let i = 0; i < count; i++) {
    const angle = Math.PI * 2 * i / count + turn
    const at = (far: number, z: number): P3 => [Math.sin(angle) * far * reach, Math.cos(angle) * far * reach, lift + z]
    const path = sharp ? [at(start, 0), at(.42, cup), at(.76, cup * 1.15), at(1, cup * .55)]
      : [at(start, 0), at(.4, cup), at(.7, cup * 1.15), at(.91, cup * .9), at(1, cup * .7)]
    art.add(lock(path, (sharp ? [.34, .92, 1, .05] : [.34, .9, 1, .8, .04]).map(size => size * wide),
      { flat: .2, around: [0, 0, -9], steps: sharp ? 8 : 12, sides: 10 }), paint)
  }
}

function tulip(art: Sculpt) {
  for (let i = 0; i < 6; i++) {
    const angle = Math.PI / 3 * i + .3
    const inner = i % 2
    const r = inner ? .8 : 1
    const at = (far: number, y: number): P3 => [Math.sin(angle) * far * r, y, Math.cos(angle) * far * r]
    art.add(lock([at(.03, -.02), at(.21, .1), at(.24, .3), at(inner ? .1 : .19, inner ? .55 : .5)], [.05, .17, .17, .012],
      { flat: .26, around: [0, .25, 0], steps: 12 }), fade(inner ? '#ffc0d4' : '#ffb0cb', '#ff6f9f', .5, .04))
  }
}

function sunflower(art: Sculpt) {
  const paint = spread('#ffab2e', '#ffe05c', .42, .14)
  ring(art, { count: 13, reach: .46, wide: .078, paint, cup: .02, lift: -.04, turn: .24, sharp: true })
  ring(art, { count: 13, reach: .42, wide: .08, paint, cup: .07, sharp: true })
  art.add(ball(.185, .185, .085), spread('#8d5a35', '#6b3f28', .18), { at: [0, 0, .045] })
  for (let i = 1; i < 34; i++) {
    const r = .029 * Math.sqrt(i)
    art.add(ball(.0135, .0135, .012, 2, 6), i % 3 ? '#c98a4b' : '#f0b861', { at: [Math.sin(i * 2.4) * r, Math.cos(i * 2.4) * r, .128 - r * r * 1.6] })
  }
}

function camellia(art: Sculpt) {
  ring(art, { count: 6, reach: .37, wide: .165, paint: spread('#e23c5b', '#ff7c8c', .37), cup: .03, lift: -.05 })
  ring(art, { count: 5, reach: .28, wide: .14, paint: spread('#e23c5b', '#ff8b98', .28), cup: .1, turn: .5 })
  ring(art, { count: 4, reach: .185, wide: .105, paint: spread('#d92f52', '#ff97a2', .19), cup: .15, lift: .02, turn: .2 })
  art.add(ball(.062, .062, .05), '#ffd45e', { at: [0, 0, .13] })
  for (let i = 0; i < 9; i++) art.add(ball(.019, .019, .024, 2, 8), '#fff0a8', { at: [Math.sin(i * .7) * .056, Math.cos(i * .7) * .056, .172] })
}

function hydrangea(art: Sculpt) {
  const top = new Color('#c3b4ff')
  const low = new Color('#6f9df5')
  const rosy = new Color('#f3b2ec')
  art.add(ball(.3, .27, .28), '#7d8fe0')
  const count = 40
  for (let i = 0; i < count; i++) {
    const y = 1 - 2 * (i + .5) / count
    if (y < -.72) continue
    const a = i * 2.39996
    const flat = Math.sqrt(1 - y * y)
    const dir = [Math.sin(a) * flat, y, Math.cos(a) * flat]
    const paint = '#' + low.clone().lerp(top, Math.min(1, Math.max(0, y * .6 + .5))).lerp(rosy, i % 5 ? 0 : .7).getHexString()
    const place = { at: [dir[0] * .325, dir[1] * .295, dir[2] * .305] as P3, turn: [Math.atan2(-dir[1], dir[2]), Math.asin(dir[0]), 0] as P3 }
    for (let k = 0; k < 4; k++) {
      const turn = Math.PI / 2 * k + i
      art.add(ball(.049, .049, .02, 2.3, 10).translate(Math.sin(turn) * .047, Math.cos(turn) * .047, 0), paint, place)
    }
    art.add(ball(.016, .016, .016, 2, 6).translate(0, 0, .02), '#fff6cf', place)
  }
}

function cosmos(art: Sculpt) {
  const paint = spread('#f06fb0', '#ffe3f1', .42, .06)
  ring(art, { count: 8, reach: .43, wide: .135, paint, cup: .055 })
  art.add(ball(.088, .088, .055), '#ffcf4a', { at: [0, 0, .05] })
  for (let i = 0; i < 11; i++) art.add(ball(.017, .017, .02, 2, 6), '#ffe99a', { at: [Math.sin(i * .571) * .068, Math.cos(i * .571) * .068, .088] })
}

function bellflower(art: Sculpt) {
  const paint = spread('#d9c9ff', '#8b6be8', .36)
  art.add(ball(.16, .16, .07), '#b7a0f7')
  ring(art, { count: 5, reach: .43, wide: .168, paint, cup: .075, start: .04, sharp: true })
  for (let i = 0; i < 5; i++) {
    const angle = Math.PI * 2 * i / 5
    art.add(lock([[Math.sin(angle) * .06, Math.cos(angle) * .06, .1], [Math.sin(angle) * .2, Math.cos(angle) * .2, .125], [Math.sin(angle) * .33, Math.cos(angle) * .33, .112]],
      [.004, .011, .002], { flat: .5, around: [0, 0, -9], steps: 6, sides: 6 }), '#6f50cf')
  }
  art.add(ball(.05, .05, .07), '#fffbe8', { at: [0, 0, .12] })
  for (let i = 0; i < 5; i++) art.add(ball(.021, .021, .02, 2, 8), '#ffe27a', { at: [Math.sin(i * 1.257) * .043, Math.cos(i * 1.257) * .043, .18] })
}

/** In the order of the plots. The front beds hold the short ones. */
export const species: Species[] = [
  { height: .56, tilt: -.34, colors: ['#ff7c8c', '#ffd0d5', '#e23c5b'], leaves: 4, head: camellia },
  { height: .98, tilt: -.1, colors: ['#ffe05c', '#ffab2e', '#fff2b0'], leaves: 3, head: sunflower },
  { height: .78, tilt: 0, colors: ['#ff9cc0', '#ffd3e2', '#ff6f9f'], leaves: 3, head: tulip },
  { height: .86, tilt: -.16, colors: ['#a88cf5', '#e4d8ff', '#8b6be8'], leaves: 3, head: bellflower },
  { height: .8, tilt: -.2, colors: ['#ffb7db', '#fff0f7', '#f06fb0'], leaves: 3, head: cosmos },
  { height: .52, tilt: 0, colors: ['#9fb4ff', '#d9ccff', '#f3b2ec'], leaves: 4, head: hydrangea },
]

function leafy(art: Sculpt, y: number, angle: number, reach: number) {
  const at = (far: number, up: number): P3 => [Math.sin(angle) * far * reach, y + up * reach, Math.cos(angle) * far * reach]
  art.add(lock([at(.04, 0), at(.42, .3), at(.78, .34), at(1.05, .1)], [.02, .09, .078, .004], { flat: .2, around: [0, -9, 0], steps: 10 }), fade(green.leaf, green.deep, y + .36 * reach, y - .05))
}

/** One species as shared shapes. `grow` adds another plant with its own joints. */
export function createSpecies(kind: Species, ink: Ink) {
  const seedling = new Sculpt().add(lock([[0, -.04, 0], [.012, .1, 0], [0, .2, 0]], [.03, .026, .022], { flat: 1, around: [0, 0, -9] }), green.stem)
  for (const side of [-1, 1]) seedling.add(
    lock([[0, .19, 0], [side * .09, .27, .01], [side * .19, .28, .02], [side * .26, .22, .03]], [.02, .068, .066, .006], { flat: .3, around: [0, -9, 0], steps: 10 }), fade('#b6ec90', '#7ccf6b', .29, .18))
  const stem = new Sculpt().add(lock([[0, -.05, 0], [.03, kind.height * .4, .01], [0, kind.height, 0]], [.036, .03, .026], { flat: 1, around: [0, 0, -9] }), fade(green.stem, green.deep, kind.height, 0))
  for (let i = 0; i < kind.leaves; i++) leafy(stem, .05 + i * kind.height * .16, 1.1 + i * (Math.PI * 2 / kind.leaves) * 1.02, .4 - i * .05)
  const flower = new Sculpt()
  flower.add(turned([[0, .05], [.06, .03], [.05, -.04], [.02, -.07]], { segments: 12 }), green.deep, { at: [0, 0, kind.tilt ? -.06 : 0], turn: [kind.tilt ? Math.PI / 2 : 0, 0, 0] })
  kind.head(flower)
  const shapes = [seedling, stem, flower].map(art => art.build()!)

  return {
    grow() {
      const node = new Group()
      const [sprout, stalk, head] = shapes.map(shape => new Group().add(inked(shape, ink)))
      head.position.y = kind.height
      head.rotation.x = kind.tilt
      stalk.add(head)
      node.add(sprout, stalk)
      return { node, sprout, stalk, head }
    },
  }
}
