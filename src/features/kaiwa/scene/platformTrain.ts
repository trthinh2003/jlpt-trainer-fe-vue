import { ExtrudeGeometry, Mesh, MeshBasicMaterial, PlaneGeometry, Shape, type Scene } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { scatter } from '@/shared/engine/scenery'
import { Sculpt } from '@/shared/engine/sculpt'
import { box, rod, sceneInk } from './kit'
import { fonts, painted } from './signs'

const half = Math.PI / 2, length = 14.4, pitch = 14.7, cars = 6
const span = pitch * (cars - 1) + length
const navy = '#14283e', cream = '#fff8da', steel = '#c1cfdb'

function livery(reverse: boolean) {
  const line = reverse ? '#714696' : '#007e86', trim = reverse ? '#ff9d60' : '#ff6571'
  const destination = reverse ? 'あさひ' : 'みどり'
  return painted(17.4, 6, (p, w) => {
    p.scale(w / 1740, w / 1740)
    const random = scatter(918)
    const rect = (x: number, y: number, width: number, height: number, color: string | CanvasGradient, r = 0) => {
      p.fillStyle = color
      p.beginPath(); p.roundRect(x, y, width, height, r); p.fill()
    }
    const wash = (y: number, h: number, ...colors: string[]) => {
      const gradient = p.createLinearGradient(0, y, 0, y + h)
      colors.forEach((c, i) => gradient.addColorStop(i / (colors.length - 1), c))
      return gradient
    }
    const label = (word: string, x: number, y: number, size: number, color: string) => {
      p.font = `900 ${size}px ${fonts.gothic}`
      p.textAlign = 'center'; p.fillStyle = color; p.fillText(word, x, y)
    }
    function glass(x: number, width: number, door: boolean) {
      rect(x - 5, 60, width + 10, 124, '#f4fafb', 11)
      rect(x - 4, 58, width + 8, 124, navy, 10)
      rect(x, 62, width, 116, wash(62, 116, '#6ba4b1', '#fffbd2', '#ffde9a'), 6)
      p.save(); p.clip()
      for (let k = x + 19; k < x + width; k += 42) {
        rect(k - 1, 62, 2, 14, '#486079')
        p.strokeStyle = '#486079'; p.lineWidth = 2
        p.beginPath(); p.arc(k, 81, 6, 0, 7); p.stroke()
      }
      for (let i = 0; i < width / 55; i++) {
        if (random() < .23) continue
        const a = x + 21 + i * 55, b = 105 + random() * 44, color = ['#55536a', '#364665', '#406077'][i % 3]
        rect(a - 18, b - 20, 36, 42, color, 17)
        rect(a - 6, b + 15, 12, 15, color)
        rect(a - 28, b + 23, 56, 74, color, 21)
        if (random() < .45) rect(a - 24, b - 13, 14, 15, color, 7)
      }
      p.transform(1, 0, -.48, 1, 63, 0)
      for (const dx of [-31, 0, 99]) rect(x + dx, 60, dx ? 22 : 8, 121, '#e0fcff4a')
      p.restore()
      if (!door) {
        rect(x, 88, width, 3, '#344959')
        rect(x + width / 2 - 2, 62, 4, 116, '#46596b')
      }
    }
    for (let row = 0; row < 2; row++) {
      p.save(); p.translate(0, row * 300)
      rect(0, 0, 1440, 300, wash(0, 300, '#8995a8', '#fffefa', '#d8e4ed', '#fcffff', '#a3b6cb', '#65728a'))
      rect(0, 21, 1440, 9, line)
      rect(0, 193, 1440, 28, line)
      rect(0, 224, 1440, 7, trim)
      for (let i = 0; i < 6; i++) rect(0, 245 + i * 6, 1440, 2, '#e5f4ff7d')
      for (const [door, x] of [240, 720, 1200].entries()) {
        rect(x - 82, 38, 164, 246, navy, 7)
        for (const s of [-1, 1]) {
          const a = x + s * 40
          rect(a - 38, 41, 76, 239, wash(41, 239, '#bcc9d9', '#ffffff', '#acbaca'), 4)
          glass(a - 25, 50, true)
          rect(a - 38, 193, 76, 28, line)
          rect(a - 38, 224, 76, 7, trim)
          rect(x + s * 5 - 2, 45, 4, 233, '#ffb83d')
          rect(a - 25, 169, 50, 7, '#e3f4e2')
        }
        rect(x - 13, 32, 26, 4, '#fe664d', 2)
        rect(x - 112, 33, 21, 21, line, 3)
        label(String(door + 1), x - 101, 49, 16, '#ffffff')
      }
      for (const x of [345, 825]) glass(x, 266, false)
      glass(18, 90, true); glass(1310, 111, true)
      rect(408, 33, 141, 23, navy, 3)
      label('普通  ' + destination, 478, 51, 17, cream)
      label('S  2400', 968, 269, 13, navy)
      p.translate(1440, 0)
      rect(1, 1, 298, 298, wash(0, 300, '#ffffff', '#c1d4e5', '#f7ffff', '#8aa2b9'), 25)
      rect(6, 13, 288, 203, navy, 28)
      rect(14, 58, 272, 117, wash(58, 117, '#558baf', '#406183', '#19273d'), 15)
      p.save(); p.clip()
      p.transform(1, 0, -.54, 1, 52, 0)
      for (const x of [47, 78, 201]) rect(x, 58, x === 78 ? 8 : 25, 120, '#d1f6ff38')
      p.restore()
      rect(29, 151, 64, 24, '#16243bc9', 5)
      rect(212, 149, 58, 26, '#16243bc9', 5)
      rect(108, 55, 84, 149, navy, 8)
      rect(115, 61, 70, 125, wash(61, 125, '#99d5dc', '#315672'), 6)
      rect(43, 22, 58, 29, line, 4)
      label('普通', 72, 44, 20, '#ffffff')
      label(destination, 157, 46, 26, '#ffcc65')
      label('07A', 232, 44, 18, '#ff8161')
      for (const [y, h, color] of [[213, 30, line], [246, 7, trim]] as const) {
        p.fillStyle = color; p.beginPath(); p.moveTo(1, y)
        p.quadraticCurveTo(150, y + 22, 299, y); p.lineTo(299, y + h)
        p.quadraticCurveTo(150, y + h + 22, 1, y + h); p.fill()
      }
      rect(11, 268, 278, 2, '#76899c')
      rect(103, 273, 94, 29, '#354558', 8)
      for (const x of [32, 213]) for (let j = 0; j < 3; j++) rect(x, 275 + 5 * j, 55, 2.6, '#4f6171', 1)
      for (const x of [53, 247]) {
        p.save(); p.translate(x, 140); p.rotate(-.63)
        rect(-31, 0, 62, 3, navy); p.rotate(1.27); rect(-3, 0, 47, 2, navy); p.restore()
        p.shadowColor = row ? '#ff2821' : '#ffda6c'; p.shadowBlur = 22
        rect(x - 31, 184, 62, 17, row ? '#ff413f' : '#fffec4', 8)
        p.shadowBlur = 0
        for (const dx of [-18, 0, 18]) rect(x + dx - 8, 187, 16, 10, row ? '#ff9381' : '#ffffff', 5)
      }
      p.restore()
    }
  }, 140)
}

function train(scene: Scene, reverse: boolean) {
  const art = new Sculpt(), panels: PlaneGeometry[] = []
  const profile = new Shape()
  profile.moveTo(-1.5, .2).lineTo(-1.5, 2.74).quadraticCurveTo(-1.5, 3.12, -1.02, 3.12)
    .lineTo(1.02, 3.12).quadraticCurveTo(1.5, 3.12, 1.5, 2.74).lineTo(1.5, .2)
    .quadraticCurveTo(1.5, 0, 1.3, 0).lineTo(-1.3, 0).quadraticCurveTo(-1.5, 0, -1.5, .2)
  function panel(z: number, row: number, end = 0) {
    const plane = new PlaneGeometry(end ? 3 : length, 3), uv = plane.attributes.uv
    for (let i = 0; i < uv.count; i++) {
      const x = end ? length + uv.getX(i) * 3 : uv.getX(i) * length
      uv.setXY(i, x / 17.4, (uv.getY(i) + 1 - row) / 2)
    }
    panels.push(plane.rotateY(end ? end < 0 ? Math.PI : 0 : -half).translate(end ? 0 : -1.508, 1.28, z))
  }
  for (let i = 0; i < cars; i++) {
    const z = -i * pitch - length / 2
    art.add(new ExtrudeGeometry(profile, { depth: length, bevelEnabled: false, curveSegments: 5 }), steel, { at: [0, -.22, z - length / 2] })
    panel(z, i % 2)
    art.add(box(3.05, .07, length), '#f4fcff', { at: [0, 2.52, z] })
    art.add(box(2.7, .43, length - .24), '#3c465a', { at: [0, -.43, z] })
    for (const offset of [-4.8, 0, 4.8]) {
      for (const s of [-1, 1]) art.add(box(.05, 2.46, .042), steel, { at: [-1.52, 1.17, z + offset + s * .84] })
      art.add(box(.12, .055, 1.75), '#f8fafb', { at: [-1.53, .0, z + offset] })
    }
    for (const s of [-1, 1]) {
      art.add(box(1.8, .24, 3.28), '#a8b8c9', { at: [0, 2.99, z + s * 3.12] })
      art.add(box(2.18, .44, 2.4), navy, { at: [0, -.65, z + s * 5.3] })
      for (const k of [-1, 1]) art.add(rod(.34, 2.26, 12), '#303448', { at: [0, -.635, z + s * 5.3 + k * .76], turn: [0, 0, half] })
    }
    if (i) art.add(box(2.53, 2.82, .32), '#3c4056', { at: [0, 1.22, z + pitch / 2] })
    if (i === 1 || i === 4) {
      for (const s of [-1, 1]) {
        art.add(box(.06, .068, 1.29), navy, { at: [0, 3.35, z + s * .53], turn: [s * .59, 0, 0] })
        art.add(box(.06, .068, 1.29), navy, { at: [0, 4.07, z + s * .53], turn: [-s * .59, 0, 0] })
      }
      art.add(box(1.66, .064, .15), navy, { at: [0, 4.42, z] })
    }
  }
  for (const end of [1, -1]) {
    const z = end > 0 ? 0 : -span
    panel(z + end * .012, Number((end < 0) !== reverse), end)
    for (const s of [-1, 1]) {
      art.add(box(.038, 1.61, .046), '#657a92', { at: [s * .41, 1.41, z + .03 * end] })
      art.add(box(.77, .1, .16), steel, { at: [s * .94, -.24, z + .08 * end] })
      art.add(box(.14, .17, .097), '#304862', { at: [s * .39, .13, z + .03 * end] })
    }
    art.add(box(2.69, .29, .22), '#637085', { at: [0, -.33, z] })
    art.add(box(.59, .34, .47), navy, { at: [0, -.36, z + .12 * end] })
    art.add(box(.37, .14, .49), '#606e7b', { at: [0, -.33, z + .13 * end] })
  }
  const body = new Mesh(art.build()!, sceneInk(0).body)
  const windows = new Mesh(mergeGeometries(panels), new MeshBasicMaterial({ map: livery(reverse), alphaTest: .5 }))
  scene.add(body, windows)
  return (z: number) => {
    const x = reverse ? 9.78 : 6.13
    body.position.set(x, 0, reverse ? z + span : z)
    windows.position.copy(body.position)
    const distance = Math.max(0, Math.abs(body.position.z - span / 2) - span / 2)
    body.visible = windows.visible = distance < 115
    return Math.hypot(x, distance)
  }
}

export function traffic(scene: Scene) {
  const near = train(scene, false), far = train(scene, true)
  let level = 0
  function drift(t: number) {
    const a = (t + 10) % 23 - 10, b = (t + 13) % 46 - 23
    // Ease through the station, wrap beyond the vanishing point.
    const distance = Math.min(near(-1.42 + 17 * a - 22 * Math.tanh(a * .6)), far(-18 * b))
    const k = Math.max(0, Math.min(1, (44 - distance) / 38))
    level = k * k * (3 - 2 * k)
  }
  drift(0)
  return { drift, rumble: () => level }
}
