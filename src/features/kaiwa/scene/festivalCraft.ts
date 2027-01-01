import { Shape } from 'three'
import { ball, lock, plate, smoothNormals, surface, type P3, type Place, type Sculpt } from '@/shared/engine/sculpt'
import { rod } from './kit'

const ink = '#241932', red = '#ed243a', gold = '#ffb437', white = '#fff8e6'

/** Local +z looks out of the mask. */
export function fox(art: Sculpt, place: Place, dark = false) {
  const glaze = dark ? '#302944' : white, line = dark ? gold : red
  const shell = ball(.245, .24, .102, 2.25, 18)
  const p = shell.attributes.position
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 + Math.min(0, p.getY(i) + .05) * 2.8))
  art.add(smoothNormals(shell), glaze, place)
  const dot = (x: number, y: number, z: number, w: number, h: number, color: string, tilt = 0) =>
    art.add(ball(w, h, .009, 2, 8).rotateZ(tilt).rotateY(x * 2).translate(x, y, z), color, place)
  for (const s of [-1, 1]) {
    const ear = new Shape().moveTo(s * .052, .18).lineTo(s * .226, .345).lineTo(s * .214, .075).closePath()
    art.add(plate(ear, .064, .008), glaze, place)
    art.add(plate(ear, .01, 0).scale(.67, .7, 1).translate(.061 * s, .062, .045), red, place)
    const stroke = (path: P3[], widths: number[], color: string) =>
      art.add(lock(path.map(([x, y, z]) => [s * x, y, z]), widths, { steps: 6, sides: 5, around: [0, 0, -1] }), color, place)
    stroke([[.038, -.038, .106], [.113, -.006, .099], [.178, .035, .074], [.205, .099, .045]], [.003, .036, .022, .002], line)
    stroke([[.044, -.035, .113], [.115, -.012, .11], [.166, .015, .091]], [.002, .017, .001], ink)
    stroke([[.074, -.128, .09], [.158, -.073, .077], [.217, -.009, .056]], [.002, .016, .003], red)
    dot(s * .144, -.103, .073, .039, .009, line, .65 * s)
    dot(s * .085, .088, .098, .039, .015, line, .53 * s)
    stroke([[0, -.164, .102], [.029, -.178, .094], [.07, -.155, .081]], [.004, .005, .002], red)
  }
  dot(0, .13, .096, .019, .057, line)
  dot(0, .053, .109, .013, .013, gold)
  art.add(ball(.07, .052, .042, 2, 10).translate(0, -.123, .076), glaze, place)
  dot(0, -.129, .119, .028, .018, dark ? gold : ink)
}

export function hyottoko(art: Sculpt, x: number, y: number, z: number) {
  const lump = (dx: number, dy: number, dz: number, w: number, h: number, d: number, color: string) =>
    art.add(ball(w, h, d, 2, 10), color, { at: [x + dx, y + dy, z + dz] })
  lump(0, 0, 0, .22, .25, .115, '#ffbb80')
  lump(0, .155, -.021, .23, .129, .114, '#fff6e0')
  for (let i = -2; i <= 2; i++) lump(.078 * i, .217 - .009 * i * i, .084 - .006 * i * i, .013, .013, .009, '#372953')
  for (const s of [-1, 1]) {
    const r = s < 0 ? .029 : .051
    lump(.088 * s, -.063, .064, .103, .093, .063, '#ff9469')
    lump(.084 * s, .04, .099, r, r, .022, white)
    lump(.084 * s, .036, .119, .014, .017, .009, ink)
    lump(.084 * s, .07 + r, .089, .044, .009, .013, ink)
  }
  lump(0, 0, .14, .042, .043, .046, '#ffa671')
  lump(.041, -.126, .119, .046, .043, .063, '#d6373e')
  lump(.049, -.125, .18, .022, .02, .008, ink)
}

/** Bamboo handle points along local x, with the sweets on the negative end. */
export function skewer(art: Sculpt, place: Place, sauce: boolean) {
  art.add(rod(.006, .455, 6).rotateZ(Math.PI / 2).translate(-.157, 0, 0), '#efb86b', place)
  for (let i = 0; i < 3; i++) {
    const x = -.151 - i * .091
    art.add(ball(.05, .055, .055, 2.25, 10).translate(x, 0, 0), sauce ? '#c45616' : ['#84ca64', '#fff6df', '#ff8daa'][i], place, sauce ? surface.gem : surface.matte)
    if (sauce) {
      art.add(ball(.036, .01, .029, 2, 7).translate(x, .049, 0), '#853412', place)
      art.add(ball(.015, .006, .009, 2, 6).translate(x, .042, .034), '#ffda78', place)
    }
  }
}
