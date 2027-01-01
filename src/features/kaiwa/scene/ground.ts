import { Mesh, MeshBasicMaterial, PlaneGeometry } from 'three'
import { scatter } from '@/shared/engine/scenery'
import { poles, trees } from './stationPlan'
import { fonts, painted } from './signs'

/** Ground floor and height of a building, for the shadow it casts. */
export interface Lot { x: number; z: number; w: number; h: number; d: number }
const area = { x: 9, top: -32, bottom: 17 }
/** Road, crosswalk, green lanes, paving and the shadows of the houses, painted once. */
export function ground(lots: Lot[]) {
  const scale = 82, wide = area.x * 2, long = area.bottom - area.top
  const map = painted(wide, long, (pen, w, h) => {
    const X = (x: number) => (x + area.x) * scale, Z = (z: number) => (z - area.top) * scale
    const random = scatter(9)
    pen.fillStyle = '#8d8a9b'; pen.fillRect(0, 0, w, h)
    const rect = (x0: number, z0: number, x1: number, z1: number, c: string) => { pen.fillStyle = c; pen.fillRect(X(x0), Z(z0), (x1 - x0) * scale, (z1 - z0) * scale) }
    for (let i = 0; i < 26000; i++) { pen.fillStyle = `rgb(${random() < .5 ? '255 255 255' : '40 32 70'} / ${.03 + random() * .07})`; pen.fillRect(random() * w, random() * h, 1 + random() * 3, 1 + random() * 3) }
    for (let i = 0; i < 16; i++) { pen.fillStyle = `rgb(60 54 84 / ${.05 + random() * .06})`; pen.beginPath(); pen.ellipse(random() * w, random() * h, 40 + random() * 150, 30 + random() * 90, random() * 3, 0, 7); pen.fill() }
    const tiles = (x0: number, z0: number, x1: number, z1: number) => {
      rect(x0, z0, x1, z1, '#c9bfc4')
      for (let z = z0, r = 0; z < z1; z += .3, r++) for (let x = x0 - (r % 2 ? .3 : 0); x < x1; x += .6) {
        const a = Math.max(x0, x), b = Math.min(x1, x + .6)
        if (b <= a) continue
        pen.fillStyle = ['#d3c8cb', '#c9bdc2', '#d9cfd0', '#c5b9c0', '#d6c4bf'][Math.floor(random() * 5)]
        pen.fillRect(X(a) + 1.2, Z(z) + 1.2, (b - a) * scale - 2.4, .3 * scale - 2.4)
      }
    }
    const end = -13.2, far = -18.6
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-area.x, -3.5] : [3.5, area.x]
      tiles(a, end, b, area.bottom)
      rect(s < 0 ? -3.58 : 3.42, end, s < 0 ? -3.42 : 3.58, area.bottom, '#e9e4ea')
      rect(s < 0 ? -3.42 : 3.34, end, s < 0 ? -3.34 : 3.42, area.bottom, '#6f6b7e')
    }
    tiles(-area.x, area.top, area.x, far)
    rect(-area.x, far - .08, area.x, far + .08, '#e9e4ea')
    for (const s of [-1, 1]) {
      rect(s < 0 ? -3.34 : 2.3, end, s < 0 ? -2.3 : 3.34, area.bottom, 'rgb(86 158 128 / .62)')
      rect(s < 0 ? -2.3 : 2.18, end, s < 0 ? -2.18 : 2.3, area.bottom, '#f4f2f6')
    }
    for (let x = -3; x < 3.1; x += .86) rect(x, far + .5, x + .46, end - .7, '#f6f4f8')
    rect(-2.1, end + .25, 2.1, end + .5, '#f6f4f8')
    for (let x = -area.x; x < area.x; x += 1.5) if (Math.abs(x + .4) > 3.9) rect(x, (end + far) / 2 - .06, x + .8, (end + far) / 2 + .06, '#f6f4f8')
    const guide = (x0: number, z0: number, x1: number, z1: number) => {
      rect(x0, z0, x1, z1, '#f2c53d')
      pen.fillStyle = '#d9a524'
      for (let x = x0 + .06; x < x1; x += .12) for (let z = z0 + .06; z < z1; z += .12) { pen.beginPath(); pen.arc(X(x), Z(z), 2.6, 0, 7); pen.fill() }
    }
    guide(-3, end - .02, 3, end + .0); guide(-3.2, end - .42, 3.2, end - .1); guide(-3.2, far - .55, 3.2, far - .2); guide(-.2, area.top, .2, far - .55)
    for (const s of [-1, 1]) guide(s < 0 ? -4.05 : 3.75, end + .4, s < 0 ? -3.75 : 4.05, area.bottom)
    pen.save(); pen.translate(X(.95), Z(-9.7)); pen.scale(1, 1.75); pen.fillStyle = '#f4f2f6'; pen.textAlign = 'center'; pen.textBaseline = 'middle'; pen.font = `900 ${1.05 * scale}px ${fonts.gothic}`
    ;['止', 'ま', 'れ'].forEach((c, i) => pen.fillText(c, 0, (i - 1) * 1.02 * scale)); pen.restore()
    for (const [x, z] of [[-1, 4.6], [1.1, -4.2], [-.7, -11.8]]) {
      pen.fillStyle = '#6d697c'; pen.beginPath(); pen.arc(X(x), Z(z), .42 * scale, 0, 7); pen.fill()
      pen.strokeStyle = '#a5a1b3'; pen.lineWidth = 3
      for (const r of [.38, .27, .15]) { pen.beginPath(); pen.arc(X(x), Z(z), r * scale, 0, 7); pen.stroke() }
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; pen.beginPath(); pen.moveTo(X(x) + Math.cos(a) * 12, Z(z) + Math.sin(a) * 12); pen.lineTo(X(x) + Math.cos(a) * 31, Z(z) + Math.sin(a) * 31); pen.stroke() }
    }
    for (let z = -12; z < 16; z += 4.4) for (const s of [-1, 1]) { rect(s * 3.2 - .11, z, s * 3.2 + .11, z + .8, '#6d697c'); pen.fillStyle = '#4a465a'; for (let k = 0; k < 7; k++) pen.fillRect(X(s * 3.2 - .08), Z(z + .06 + k * .105), .16 * scale, 3) }
    const shadow = document.createElement('canvas'); shadow.width = w; shadow.height = h
    const ink = shadow.getContext('2d')!
    ink.fillStyle = ink.strokeStyle = '#3d3470'
    const [dx, dz] = [-.467, -1.067]
    for (const { x, z, w: lw, h: lh, d } of lots) {
      const [x0, x1, z0, z1] = [x - d / 2, x + d / 2, z - lw / 2, z + lw / 2], [sx, sz] = [dx * lh, dz * lh]
      ink.beginPath()
      ;([[x1, z1], [x1, z0], [x1 + sx, z0 + sz], [x0 + sx, z0 + sz], [x0 + sx, z1 + sz], [x0, z1]] as const).forEach(([a, b], i) => i ? ink.lineTo(X(a), Z(b)) : ink.moveTo(X(a), Z(b)))
      ink.fill()
    }
    for (const [x, z] of poles) { ink.lineWidth = .24 * scale; ink.beginPath(); ink.moveTo(X(x), Z(z)); ink.lineTo(X(x + dx * 8.4), Z(z + dz * 8.4)); ink.stroke() }
    for (const [x, z] of trees) for (let i = 0; i < 150; i++) { const a = random() * 7, r = Math.sqrt(random()) * 1.7; ink.beginPath(); ink.ellipse(X(x + dx * 3 + Math.cos(a) * r), Z(z + dz * 3 + Math.sin(a) * r * 1.3), 9 + random() * 15, 8 + random() * 13, random() * 3, 0, 7); ink.fill() }
    pen.save(); pen.globalAlpha = .34; pen.filter = 'blur(2px)'; pen.drawImage(shadow, 0, 0); pen.restore()
    for (let i = 0; i < 620; i++) { const near = trees[Math.floor(random() * trees.length)], a = random() * 7, r = random() ** .7 * 4.4; pen.fillStyle = random() < .5 ? '#ffd3df' : '#ffbccd'; pen.beginPath(); pen.ellipse(X(near[0] + Math.cos(a) * r), Z(near[1] + Math.sin(a) * r), 4.4, 2.8, random() * 3, 0, 7); pen.fill() }
  }, scale)
  const mesh = new Mesh(new PlaneGeometry(wide, long), new MeshBasicMaterial({ map }))
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(0, 0, (area.top + area.bottom) / 2)
  return mesh
}
