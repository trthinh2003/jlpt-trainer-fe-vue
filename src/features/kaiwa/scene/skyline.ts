import type { Scene } from 'three'
import { cloud, scatter } from '@/shared/engine/scenery'
import { fade, lock, Sculpt, turned } from '@/shared/engine/sculpt'
import { inked } from '@/shared/engine/toon'
import { box, rod, sceneInk, stand } from './kit'

/** The city behind the station. The tower is made up, not a real one. */
export function skyline(scene: Scene) {
  const far = new Sculpt(), near = new Sculpt(), random = scatter(77)
  for (let i = 0; i < 46; i++) {
    const w = 3 + random() * 4, h = 9 + random() * 19, x = (i - 22.5) * 3.4 + random() * 2
    far.add(box(w, h, 3), fade('#c6d9f2', '#dfe9f8', h, 0), { at: [x, h / 2, -78 - random() * 14] })
  }
  // Plain blocks close the other three sides.
  for (let i = 0; i < 34; i++) {
    const w = 5 + random() * 4, h = 8 + random() * 15, turn = (i / 33 - .5) * Math.PI * 1.2, away = 46 + random() * 14
    far.add(box(w, h, w), fade('#c6d9f2', '#dfe9f8', h, 0), { at: [Math.sin(turn) * away, h / 2, 2 + Math.cos(turn) * away] })
  }
  for (let i = 0; i < 26; i++) {
    const w = 3.6 + random() * 3, h = 7 + random() * 11, x = (i - 12.5) * 4.1 + random() * 1.6, z = -42 - random() * 12
    if (Math.abs(x - 5) < 4) continue
    near.add(box(w, h, 4), fade('#a9c0e2', '#c8d7ee', h, 0), { at: [x, h / 2, z] })
    for (let y = 1.4; y < h - .8; y += 1.15) for (let k = -w / 2 + .5; k < w / 2 - .3; k += .82) if (random() < .7) near.add(box(.44, .6, .05), random() < .18 ? '#fff0bd' : '#d8e8fa', { at: [x + k, y, z + 2.02] })
  }
  const t = new Sculpt(), legs = (y: number) => 3.4 * Math.exp(-y / 9) + .16
  const coral = '#f08a78', white = '#fbf3f2'
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) for (let y = 0; y < 30; y += 3) t.add(lock([[sx * legs(y), y, sz * legs(y)], [sx * legs(y + 1.5), y + 1.5, sz * legs(y + 1.5)], [sx * legs(y + 3), y + 3, sz * legs(y + 3)]], [.16, .15], { flat: 1, steps: 4, sides: 5 }), (y / 3) % 2 ? white : coral)
  for (let y = 1.5; y < 29; y += 1.5) { const r = legs(y); for (const s of [-1, 1]) { t.add(box(r * 2, .12, .12), (Math.floor(y / 3)) % 2 ? white : coral, { at: [0, y, s * r] }); t.add(lock([[-r, y, s * r], [legs(y + 1.5), y + 1.5, s * legs(y + 1.5)]], [.06, .06], { flat: 1, steps: 2, sides: 4 }), coral) } }
  t.add(turned([[0, .8], [1.5, .7], [1.7, .2], [1.5, -.5], [0, -.7]], { segments: 24 }), white, { at: [0, 13.4, 0] }).add(turned([[0, .5], [.8, .4], [.8, -.3], [0, -.4]], { segments: 20 }), white, { at: [0, 22.5, 0] }).add(rod(.09, 7, 8), coral, { at: [0, 33, 0] })
  const sky = new Sculpt()
  for (const [x, y, z, s] of [[-30, 25, -98, 5.4], [18, 32, -104, 7], [46, 22, -96, 4.6], [-58, 34, -104, 6.4]] as const) cloud(sky, [x, y, z], s)
  const flat = sceneInk(0)
  flat.body.uniforms.shade.value.set('#cfd6ee')
  const tower = stand(t, 0)
  tower.position.set(5, 0, -60)
  scene.add(inked(far.build()!, flat), inked(near.build()!, flat), inked(sky.build()!, flat), tower)
}
