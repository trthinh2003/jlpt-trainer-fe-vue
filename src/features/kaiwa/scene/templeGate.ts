import { BoxGeometry } from 'three'
import { fade, lock, type Sculpt } from '@/shared/engine/sculpt'
import { box, rod } from './kit'

const cedar = '#9f3821', dark = '#482233', gold = '#efa743', tile = '#384057'

export function roof(art: Sculpt, x: number, y: number, z: number, w: number, d: number, h: number) {
  const lift = (u: number) => h * .34 * u ** 6
  // Hip rafters meet a short ridge. The eaves rise at the corners.
  const shell = new BoxGeometry(2, .2, 2, 24, 1, 10), p = shell.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), v = p.getZ(i), t = 1 - Math.abs(v)
    p.setXYZ(i, w * u * (1 - .48 * t), p.getY(i) + lift(u) + h * t ** 1.7, d * v)
  }
  shell.computeVertexNormals()
  art.add(shell, tile, { at: [x, y, z] })
  const ridge = (length: number, height: number, depth: number, ink: string, dy: number, dz: number) => {
    const beam = new BoxGeometry(2, height, depth, 20), b = beam.attributes.position
    for (let i = 0; i < b.count; i++) b.setXYZ(i, b.getX(i) * length, b.getY(i) + lift(b.getX(i)), b.getZ(i))
    beam.computeVertexNormals()
    art.add(beam, ink, { at: [x, y + dy, z + dz] })
  }
  ridge(w * .556, .23, .34, tile, h + .15, 0)
  ridge(w * .57, .082, .38, '#828799', h + .296, 0)
  for (const s of [-1, 1]) {
    ridge(w, .16, .15, dark, -.118, s * d)
    ridge(w, .067, .16, '#ffbf68', -.074, s * d)
    ridge(w, .125, .16, '#778299', .035, s * d)
    for (const k of [-1, 1]) {
      art.add(lock([[x + k * w * .52, y + h * 1.34 + .16, z], [x + k * w * .76, y + h * .65 + .17, z + s * d * .5],
        [x + k * w, y + h * .34 + .17, z + s * d]], [.111, .117], { flat: 1, sides: 7, steps: 6 }), '#6a7185')
    }
    const count = Math.round(w * 4)
    for (let i = -count; i <= count; i++) {
      const u = i / count, edge = x + w * u, bottom = y + lift(u)
      art.add(rod(.074, .26, 8), '#59647a', { at: [edge, bottom + .115, z + s * (d - .013)], turn: [1.57, 0, 0] })
      art.add(box(.098, .092, .4), '#ffdc95', { at: [edge, bottom - .215, z + s * (d - .24)] })
      if (s > 0) art.add(lock([[edge, bottom + .11, z + d], [x + w * u * .76, bottom + h * .31 + .11, z + d * .5],
        [x + w * u * .52, bottom + h + .1, z]], [.041, .03], { flat: 1, steps: 5, sides: 5 }), '#616980')
    }
  }
}

export function gate(art: Sculpt) {
  for (let i = 0; i < 12; i++) {
    const y = (i + 1) * .164, z = -19.98 - i * .386
    art.add(box(9, y, .397), i % 2 ? '#ada299' : '#b3a597', { at: [0, y / 2, z] })
    art.add(box(8.8, .044, .414), '#e2c9a4', { at: [0, y, z] })
    for (let j = -2; j <= 2; j++) art.add(box(.022, .176, .024), '#786365', { at: [j * 1.37 + (i % 2 - .5) * .63, y - .084, z + .199] })
    for (const s of [-1, 1]) {
      art.add(box(.62, y + .21, .4), '#878084', { at: [s * 3.7, y / 2 + .1, z] })
      if (i % 3 === 0) art.add(box(.22, .86, .22), cedar, { at: [s * 3.68, y + .6, z] })
    }
  }
  for (const s of [-1, 1]) art.add(box(.19, .14, 5.23), dark, { at: [s * 3.68, 2.09, -22.11], turn: [.4, 0, 0] })
  art.add(box(24, 2, 17), '#b29581', { at: [0, 1, -32.9] })
  for (const x of [-3.23, -1.54, 1.54, 3.23]) {
    for (const z of [-28, -25.1]) {
      art.add(rod(.222, 3.66, 14), fade('#ed592b', '#932128', 5.4, 2), { at: [x, 3.83, z] })
      art.add(rod(.332, .23), '#756877', { at: [x, 2.107, z] })
      for (const y of [2.28, 2.43, 4.89]) art.add(rod(.24, .065), gold, { at: [x, y, z] })
      for (let j = 0; j < 3; j++) {
        art.add(box(.62 + j * .27, .165, .58 + j * .43), j === 1 ? '#fff0b9' : cedar, { at: [x, 5 + j * .17, z] })
        art.add(box(.22, .136, .614 + j * .44), dark, { at: [x, 5 + j * .17, z] })
      }
    }
    art.add(box(.185, 2.18, .24), cedar, { at: [x * .96, 7.14, -25.18] })
    for (let j = 0; j < 3; j++) {
      art.add(box(.48 + j * .193, .121, 1.31 + j * .367), j === 1 ? '#ffe1a7' : cedar, { at: [x * .96, 7.85 + .124 * j, -24.72] })
    }
  }
  for (const s of [-1, 1]) {
    art.add(box(1.83, 2.88, .25), dark, { at: [s * 2.37, 3.53, -25.58] })
    for (let i = 0; i < 8; i++) art.add(box(.093, 2.61, .16), '#b44326', { at: [s * (1.66 + i * .201), 3.54, -25.4] })
    for (const y of [2.42, 3.06, 4.59]) art.add(box(1.82, .134, .23), cedar, { at: [s * 2.37, y, -25.31] })
    art.add(box(6, 2.37, .33), '#f6d294', { at: [s * 6.4, 3.16, -26] })
    art.add(box(6.2, .26, .65), tile, { at: [s * 6.4, 4.39, -26] })
    for (const y of [2.29, 2.5, 4.16]) art.add(box(6.2, .097, .372), '#814030', { at: [s * 6.4, y, -26] })
    for (let j = 0; j < 5; j++) art.add(box(.118, 2.44, .393), cedar, { at: [s * (3.6 + 1.33 * j), 3.15, -26] })
  }
  for (const y of [4.79, 5.43, 6.31, 8]) art.add(box(7.9, .21, 3.52), cedar, { at: [0, y, -26.57] })
  art.add(box(6.43, 2.32, 2.48), '#ffdfa1', { at: [0, 7.03, -26.65] })
  for (let i = -3; i <= 3; i++) {
    art.add(box(.69, 1.36, .13), dark, { at: [i * .84, 7.12, -25.33] })
    for (let k = -1; k <= 1; k++) art.add(box(.05, 1.36, .08), cedar, { at: [i * .84 + .185 * k, 7.12, -25.24] })
  }
  for (const y of [6.39, 6.7, 7.12]) art.add(box(7.72, .088, .115), y > 7 ? dark : '#ee582a', { at: [0, y, -24.71] })
  for (let i = -12; i <= 12; i++) {
    const big = i % 4 === 0
    art.add(box(big ? .134 : .059, big ? .987 : .71, .11), '#d53017', { at: [i * .31, 6.77, -24.72] })
    if (big) art.add(box(.159, .087, .153), gold, { at: [i * .31, 7.26, -24.72] })
  }
  roof(art, 0, 5.83, -26.53, 4.78, 2.61, .78)
  roof(art, 0, 8.34, -26.53, 5.02, 3, 1.86)
  for (let i = 0; i < 6; i++) {
    art.add(box(10, .144, .456), '#c8906e', { at: [0, 2.06 + .14 * i, -29.81 - .44 * i] })
  }
  art.add(box(15, 4.81, 6), dark, { at: [0, 4.38, -36] })
  for (let i = -5; i <= 5; i++) {
    art.add(box(1.19, 3.34, .11), fade('#ffbe50', '#ffb169', 6, 2), { at: [i * 1.32, 4.43, -32.9] })
    for (let k = -2; k <= 2; k++) art.add(box(.055, 3.33, .12), dark, { at: [i * 1.32 + k * .232, 4.43, -32.78] })
    art.add(rod(.124, 4.73), cedar, { at: [i * 1.32, 4.32, -32.22] })
  }
  for (const y of [3.17, 5.8, 6.4]) art.add(box(15, .18, .29), cedar, { at: [0, y, -32.17] })
  roof(art, 0, 6.89, -35.77, 8.56, 4.61, 3.3)
}
