import { BoxGeometry, Color, CylinderGeometry, Group, Vector3 } from 'three'
import { foliage, leaflets, type Leaves } from '@/shared/engine/plants'
import { scatter } from '@/shared/engine/scenery'
import { fade, lock, Sculpt, type P3 } from '@/shared/engine/sculpt'
import { createInk, inked, type Ink } from '@/shared/engine/toon'

export const box = (x: number, y: number, z: number) => new BoxGeometry(x, y, z)
export const rod = (radius: number, height: number, sides = 10) => new CylinderGeometry(radius, radius, height, sides)

export function sceneInk(outline = .011) {
  const ink = createInk(outline, '#aaa3cf')
  ink.body.uniforms.rim.value = new Color('#5a3c46')
  return ink
}
export function stand(art: Sculpt, outline?: number) {
  const geometry = art.build()
  return geometry ? inked(geometry, sceneInk(outline)) : new Group()
}

/** Follows the camera, so faces never turn dark. */
export const keyLight = new Vector3(.35, .75, .8).normalize()
export function lightActor(ink: Ink) { ink.body.uniforms.light = { value: keyLight } }

const crowns: [x: number, y: number, z: number, r: number][] = [
  [0, 3.5, 0, .95], [-1.15, 2.85, .2, .76], [1.2, 2.95, -.1, .8], [.25, 2.75, .95, .7], [-.3, 2.9, -.95, .7],
  [-.55, 4.05, .1, .62], [.62, 3.95, -.05, .66], [-1.75, 2.45, -.2, .46], [1.85, 2.5, .25, .5],
]
/** A cherry tree in bloom. */
export function cherry(leaves: Leaves[], seed: number, [light, dark]: [string, string]) {
  const art = new Sculpt()
  const random = scatter(seed)
  const limb = (path: P3[], widths: number[]) => art.add(lock(path, widths, { flat: 1, steps: 10, sides: 8 }), fade(light, dark, 3, 0))
  limb([[0, -.15, 0], [.1, .8, .02], [-.04, 1.55, .05], [.08, 2.3, 0]], [.27, .2, .17, .12])
  for (let i = 0; i < 5; i++) {
    const x = Math.cos(i * 1.26 + .4), z = Math.sin(i * 1.26 + .4)
    limb([[x * .12, .3, z * .12], [x * .32, .08, z * .32], [x * .55, -.06, z * .55]], [.11, .08, .02])
  }
  for (const [x, y, z] of crowns) limb([[0, 1.35, 0], [x * .42, 1.9 + y * .06, z * .42], [x * .85, y - .2, z * .85]], [.11, .07, .025])
  crowns.forEach(([x, y, z, r], i) => {
    const paint = fade(...leaves[i % leaves.length], y + r * .8, y - r * .85)
    art.add(foliage(r * .93, random, .84, 28, 16), paint, { at: [x, y, z] })
    art.add(leaflets(r * .97, Math.round(150 * r), .16, random, .84), paint, { at: [x, y, z] })
  })
  return art
}
