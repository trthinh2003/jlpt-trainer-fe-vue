import { ball, lock, petal, plate, smoothNormals, surface, turned, type P3, type Sculpt } from '@/shared/engine/sculpt'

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
