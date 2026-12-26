import { ball, lock, petal, plate, smoothNormals, surface, turned, type P3, type Sculpt } from '../../engine/sculpt'

export const gold = '#ffcf55'

export function flower(sculpt: Sculpt, at: P3, turn: P3, size: number, color: string) {
  for (let i = 0; i < 5; i++) {
    sculpt.add(plate(petal(size), .025, .01).rotateZ(Math.PI * 2 * i / 5), color, { at, turn })
  }
  sculpt.add(ball(size * .28, size * .28, size * .2), '#ffe08a', { at: [at[0], at[1], at[2] + size * .16], turn })
}

export function bow(sculpt: Sculpt, at: P3, turn: P3, size: number, color: string, center = gold) {
  const loop = () => ball(size * .62, size * .42, size * .24, 2.6, 16)
  for (const side of [-1, 1]) {
    sculpt.add(loop().rotateZ(side * .32).translate(side * size * .6, size * .06, 0), color, { at, turn })
    sculpt.add(lock([[0, 0, 0], [side * size * .3, -size * .5, 0], [side * size * .5, -size * 1.1, size * .1]], [size * .12, size * .2, size * .22], { flat: .3, around: [0, 0, -5] }), color, { at, turn })
  }
  sculpt.add(ball(size * .24, size * .28, size * .3, 2.6, 14), center, { at, turn }, surface.gem)
}

/** Thin sheet hanging around the back, from angle `spread` on each side. `open` leaves the front free, like a coat. */
export function drape(profile: [number, number][], spread: number, thickness = .02, open = false) {
  const outer = turned([...profile, ...[...profile].reverse().map(([r, y]): [number, number] => [r - thickness, y])], { segments: 36, square: 2.3 })
  const p = outer.attributes.position
  if (open) {
    const side = (i: number) => Math.atan2(p.getX(i), -p.getZ(i))
    const faces = outer.index!.array
    const kept: number[] = []
    for (let i = 0; i < faces.length; i += 3) {
      const angles = [side(faces[i]), side(faces[i + 1]), side(faces[i + 2])]
      if (Math.max(...angles) - Math.min(...angles) < Math.PI) kept.push(faces[i], faces[i + 1], faces[i + 2])
    }
    outer.setIndex(kept)
  }
  // Squeeze the open front together by remapping the angle toward the back.
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getX(i), -p.getZ(i))
    const r = Math.hypot(p.getX(i), p.getZ(i))
    p.setXYZ(i, Math.sin(a * spread) * r, p.getY(i), -Math.cos(a * spread) * r)
  }
  smoothNormals(outer)
  return outer
}

/** The right hand wraps around the weapon grip. An open hand is a small tapered mitten with a thumb. */
export function buildHand(fore: Sculpt, s: number, grips: boolean, skin: string) {
  if (!grips) {
    fore.add(lock([[0, -.165, 0], [0, -.205, .002], [s * -.004, -.25, .006], [s * -.016, -.292, .01], [s * -.026, -.318, .01]],
      [.032, .044, .043, .034, .012], { flat: .56, sides: 14, steps: 12, around: [s * -9, -.25, 0] }), skin, {}, surface.skin)
    fore.add(lock([[0, -.185, .026], [s * -.008, -.215, .056], [s * -.016, -.248, .062]], [.018, .019, .009], { flat: .9, sides: 10, steps: 8 }), skin, {}, surface.skin)
    return
  }
  const finger = (path: P3[], width = .0165) =>
    fore.add(lock(path, [width, width * 1.05, width, width * .45], { flat: 1, sides: 8, steps: 6 }), skin, {}, surface.skin)
  fore.add(ball(.034, .046, .046, 2.4, 14), skin, { at: [0, -.205, 0] }, surface.skin)
  for (let i = 0; i < 4; i++) {
    const z = (i - 1.5) * .025
    finger([[s * .024, -.225, z], [s * .02, -.258, z], [s * -.014, -.264, z], [s * -.034, -.236, z]])
  }
  finger([[s * -.01, -.19, .036], [s * -.034, -.214, .046], [s * -.036, -.24, .034]], .018)
}

/** An open hand with four soft fingers and a thumb. */
export function fingers(hand: Sculpt, side: number, skin: string) {
  hand.add(ball(.046, .059, .026, 2.3, 14), skin, { at: [0, -.202, .002] }, surface.skin)
  for (const [i, length] of [.06, .071, .064, .048].entries()) {
    const x = (i - 1.5) * .021
    hand.add(ball(.0115, length * .62, .012, 2.2, 10), skin,
      { at: [x * 1.21, -.235 - length * .35, .006], turn: [-.14, 0, x * 7] }, surface.skin)
  }
  hand.add(ball(.017, .037, .016, 2, 12), skin, { at: [-side * .048, -.212, .018], turn: [-.32, 0, -side * .77] }, surface.skin)
}
