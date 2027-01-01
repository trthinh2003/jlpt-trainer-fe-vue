import { BoxGeometry, Color, CylinderGeometry, Mesh, MeshBasicMaterial, PlaneGeometry, type Scene } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { foliage, leaflets } from '@/shared/engine/plants'
import { scatter } from '@/shared/engine/scenery'
import { box, rod } from './kit'
import { ball, fade, lock, Sculpt, smoothNormals, turned, type P3 } from '@/shared/engine/sculpt'
import { night, paving } from './festivalNight'
import { counter, stalls } from './festivalPlan'
import { lit, yatai } from './festivalStalls'
import type { Solid, Stage } from './plan'
import { wire } from './props'
import { fonts, painted } from './signs'

const red = '#f23b21', gold = '#ffbb50', lacquer = '#271933', gate = -17.8
type Glow = ReturnType<typeof night>['glow']

function shrine(art: Sculpt, glow: Glow, solids: Solid[]) {
  const beam = (w: number, h: number, y: number, color: string) => {
    const g = new BoxGeometry(w, h, .68, 24, 1, 1)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + .4 * (p.getX(i) * 2 / w) ** 4)
    g.computeVertexNormals()
    art.add(g, color, { at: [0, y, gate] })
  }
  for (const s of [-1, 1]) {
    const x = s * 2.54
    solids.push([x - .46, x + .46, gate - .46, gate + .46])
    art.add(new CylinderGeometry(.262, .338, 4.91, 20), fade('#ff5023', '#bd1f21', 2, 0), { at: [x - s * .084, 2.45, gate], turn: [0, 0, s * .04] })
    for (const [radius, y, h, color] of [[.469, .125, .25, '#65516a'], [.378, .61, .88, lacquer], [.393, 1.077, .055, gold], [.363, 4.67, .161, lacquer]] as const)
      art.add(rod(radius, h, 16), color, { at: [x - y * .04 * s, y, gate] })
    glow([x, .42, gate + .5], 2.6, '#ff5b18', .5)
  }
  art.add(box(7.3, .28, .34), red, { at: [0, 3.84, gate] })
  art.add(box(5.34, .19, .65), red, { at: [0, 4.755, gate] })
  beam(7.98, .245, 4.84, red)
  beam(8.25, .225, 5.065, lacquer)
  beam(8.29, .043, 5.193, gold)
  art.add(box(.57, .96, .45), gold, { at: [0, 4.32, gate] })
  art.add(box(.48, .87, .46), lacquer, { at: [0, 4.32, gate] })
  for (let i = 0; i < 5; i++) art.add(ball(.072, .108, .02, 2, 8), gold, { at: [.1 * Math.sin(1.257 * i), 4.32 + .1 * Math.cos(1.257 * i), gate + .24], turn: [0, 0, -1.257 * i] })
  art.add(lock([[-2.36, 3.68, gate], [0, 3.19, gate], [2.36, 3.68, gate]], [.047, .097, .047], { flat: 1, steps: 24 }), '#dc9242')
  for (let i = -3; i <= 3; i++) {
    const x = i * .57
    for (let k = 0; k < 3; k++) art.add(box(.117, .184, .028), '#fff4da', { at: [x + k % 2 * .061, 3.067 + .091 * x * x - k * .135, gate], turn: [0, 0, .5] })
  }

  art.add(box(12, 4.15, 5), '#682332', { at: [0, 2.074, -28] })
  for (let i = 0; i < 6; i++) art.add(box(9, .16, .53), '#71607d', { at: [0, .08 + i * .16, -22.6 - i * .5] })
  for (let j = -3; j <= 3; j++) {
    const x = j * 1.59
    art.add(box(1.53, 2.86, .14), fade('#fff4ae', '#ed642b', 3.4, .4), { at: [x, 2.49, -25.39] })
    for (let k = -2; k <= 2; k++) art.add(box(.047, 2.85, .09), lacquer, { at: [x + k * .26, 2.49, -25.284] })
    for (let k = 0; k < 5; k++) art.add(box(1.54, .055, .09), lacquer, { at: [x, 1.26 + .54 * k, -25.28] })
  }
  for (let i = -4; i < 4; i++) art.add(rod(.129, 3.55), red, { at: [(i + .5) * 1.59, 2.38, -24.62] })
  for (const y of [3.86, 4.14]) art.add(box(13.2, .144, .36), red, { at: [0, y, -24.54] })
  const roof = turned([[2, 1.69], [4.4, .67], [7.32, 0], [7.33, -.23], [5, -.19]], { square: 9, segments: 48, depth: .54 })
  const pos = roof.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setY(i, pos.getY(i) + .61 * (pos.getX(i) / 7.3) ** 6)
  art.add(smoothNormals(roof), fade('#655685', '#1c193a', 6.9, 4.21), { at: [0, 4.47, -27.4] })
  art.add(box(5.3, .34, 1.86), lacquer, { at: [0, 6.19, -27.4] })
}
function grove() {
  const art = new Sculpt(), random = scatter(992)
  const tree = (x: number, z: number, h: number) => {
    art.add(rod(.29, h), '#2a1a36', { at: [x, h / 2, z] })
    for (let i = 0; i < 4; i++) {
      const r = 1.52 + random(), y = h + random() * 1.56
      const at: P3 = [x + Math.cos(i * 2) * 1.34, y, z + Math.sin(i * 2) * 1.48]
      const paint = fade(i % 2 ? '#294668' : '#21536a', '#14152e', y + r, y - .6)
      art.add(foliage(r, random, .9, 17, 12), paint, { at })
      art.add(leaflets(r, 49, .3, random, .87), paint, { at })
    }
  }
  for (const s of [-1, 1]) {
    art.add(box(.34, 2.47, 54), '#312342', { at: [s * 7.4, 1.22, -6] })
    for (let i = 0; i < 12; i++) tree(s * (10.2 + random() * 1.5), -27 + i * 4, 2.7 + random() * 3.7)
    for (let i = 0; i < 3; i++) tree(s * (4.6 + i * 4), -31, 2.6 + random() * 1.2)
    for (let i = 0; i < 8; i++) {
      const z = -24 + i * 1.32
      art.add(box(.195, 1.16, .19), '#b73530', { at: [s * 4.49, .58, z] })
      art.add(box(.235, .087, .231), lacquer, { at: [s * 4.49, 1.18, z] })
    }
    for (const y of [.46, .95]) art.add(box(.14, .104, 10.5), red, { at: [s * 4.49, y, -19.4] })
  }
  for (let i = -2; i <= 2; i++) tree(i * 3.4, 20, 3.65 + random() * 2)
  art.add(box(25, 2.69, .43), '#332747', { at: [0, 1.35, 19] })
  return new Mesh(art.build()!, new MeshBasicMaterial({ vertexColors: true }))
}

export function createFestival(scene: Scene): Stage {
  const solids: Solid[] = []
  const { glow, finish } = night(scene)
  const art = new Sculpt(), lamps = new Sculpt()
  const labels: PlaneGeometry[] = []
  const map = painted(1, 1, (pen, w, h) => {
    pen.font = `bold ${w * .94}px ${fonts.brush}`
    pen.textAlign = 'center'
    pen.textBaseline = 'middle'
    pen.fillStyle = '#341325'
    pen.fillText('祭', w / 2, h * .54)
  }, 160)
  scene.add(paving(), grove())
  shrine(art, glow, solids)
  const lamp = (x: number, y: number, z: number, r: number, cream: boolean, mark = false) => {
    const at: P3 = [x, y, z]
    const edge = cream ? '#ff9229' : '#f32225', center = cream ? '#fff4a4' : '#ff8145'
    const light = new Color(center), dark = new Color(edge)
    lamps.add(turned([[.63, 1.25], [.89, .98], [1, .5], [1, -.5], [.89, -.98], [.63, -1.25]], { segments: 14 }),
      (p, c) => c.lerpColors(light, dark, Math.abs(p.y - y) / (r * 1.26)), { at, scale: r })
    for (const s of [-1, 1]) {
      art.add(rod(.69 * r, .235 * r, 12), lacquer, { at: [x, y + 1.29 * s * r, z] })
      for (const k of [.39, .76]) art.add(rod((k > .5 ? .965 : 1.008) * r, .042 * r, 14), edge, { at: [x, y + k * s * r, z] })
      if (!mark) continue
      const word = new PlaneGeometry(r * 1.48, r * 1.58, 10, 4)
      const uv = word.attributes.position
      for (let i = 0; i < uv.count; i++) {
        const a = uv.getX(i) / r, radius = 1.024 * r - .21 * Math.max(0, Math.abs(uv.getY(i)) - r * .5)
        uv.setXYZ(i, radius * Math.sin(a), uv.getY(i), radius * Math.cos(a))
      }
      const turn = y < 2.2 ? -Math.sign(x) * .88 : 0
      labels.push(word.rotateY(turn + (s === 1 ? 0 : Math.PI)).translate(x, y, z))
    }
    glow(at, r * 4.75, cream ? '#ffaf50' : '#ff632c', .46)
  }
  for (const stall of stalls) {
    const { side, z, title } = stall
    const group = yatai(stall)
    group.rotation.y = -side * Math.PI / 2
    group.position.set(side * (counter + .75), 0, z)
    scene.add(group)
    solids.push(side > 0 ? [counter, 7, z - 2.29, z + 2.29] : [-7, -counter, z - 2.29, z + 2.29])
    if (title === 'だんご' || title === 'ラーメン') solids.push([2.36, 3.2, z - 1.74, z - .32])
    for (const s of [-1, 1]) {
      lamp(3.6 * side, 2.079, z + s * 1.79, .239, s < 0, s > 0)
      art.add(rod(.016, .31, 6), lacquer, { at: [3.6 * side, 2.53, z + s * 1.79] })
      glow([side * 4.49, 2.47, z + s], 1.84, '#ffac4a', .48)
    }
  }
  for (const [z, height] of [[15.8, 5.1], [9.04, 4.78], [3.51, 5.18], [-2.6, 6.3], [-8.43, 7.73], [-14.13, 9]]) {
    const span = 3.81
    for (const s of [-1, 1]) {
      const x = s * span
      art.add(rod(.065, height + .19), '#62333a', { at: [x, height / 2, z] })
      art.add(rod(.093, .073), gold, { at: [x, height + .082, z] })
      solids.push([x - .087, x + .087, z - .087, z + .087])
    }
    wire(art, [-span, height, z], [span, height, z], .75)
    for (let i = -4; i <= 4; i++) {
      const x = i * .81, y = height - .75 * (1 - (x / span) ** 2)
      art.add(rod(.014, .18, 5), lacquer, { at: [x, y - .08, z] })
      lamp(x, y - .429, z, .203, !!(i % 2), !i)
    }
  }
  for (const s of [-1, 1]) {
    lamp(s * 1.827, 3.013, gate, .317, false, true)
    art.add(rod(.02, .3), lacquer, { at: [s * 1.827, 3.56, gate] })
    art.add(rod(.024, .52), lacquer, { at: [s * 2.9, 3.62, -24.19] })
    lamp(s * 2.9, 2.85, -24.19, .42, false, true)
    for (const z of [-16, -19.96, -22.6]) {
      const x = s * 3.67
      art.add(turned([[0, 1.49], [.403, 1.21], [.306, 1.104], [.137, 1], [.126, .27], [.384, .148], [.4, 0]], { segments: 8 }), '#665576', { at: [x, 0, z] })
      lamps.add(box(.432, .52, .432), '#ffdf84', { at: [x, 1.468, z] })
      art.add(turned([[0, .51], [.103, .409], [.09, .3], [.522, .03], [.478, -.036], [0, -.069]], { segments: 8, square: 5 }), '#463953', { at: [x, 1.77, z] })
      glow([x, 1.47, z], 1.42, '#ff9933', .63)
      solids.push([x - .41, x + .41, z - .41, z + .41])
    }
  }
  scene.add(new Mesh(mergeGeometries(labels), new MeshBasicMaterial({ map, transparent: true, depthWrite: false })))
  scene.add(lit(art), new Mesh(lamps.build()!, new MeshBasicMaterial({ vertexColors: true })))
  return {
    solids, drift: finish(),
    light({ body }) {
      body.uniforms.flash.value = new Color('#f2773c')
      body.uniforms.flashAmount.value = .047
      body.uniforms.hairGlow.value.multiply(new Color('#ffd5ac'))
    },
  }
}
