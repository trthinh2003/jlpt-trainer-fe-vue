import { Group, type Scene } from 'three'
import { smooth } from '@/shared/engine/math'
import { ball, fade, lock, releaseTree, Sculpt, surface } from '@/shared/engine/sculpt'
import { inked, type Ink } from '@/shared/engine/toon'

function face(art: Sculpt, y: number, z: number, gap: number, size: number) {
  for (const side of [-1, 1]) {
    art.add(ball(size, size * 1.25, size * .5, 2, 14), '#4a2b3c', { at: [side * gap, y, z] })
    art.add(ball(size * .36, size * .4, size * .2, 2, 8), '#ffffff', { at: [side * gap - size * .28, y + size * .45, z + size * .42] })
    art.add(ball(size * 1.05, size * .6, size * .3, 2, 12), '#ffb3c4', { at: [side * gap * 1.62, y - size * 1.5, z - size * .55] })
  }
}

function bunny() {
  const art = new Sculpt()
  const fur = fade('#ffffff', '#f1e2ea', .62, 0)
  art.add(ball(.2, .19, .2), fur, { at: [0, .18, -.04] })
  art.add(ball(.2, .175, .18, 2.2), fur, { at: [0, .44, .04] })
  for (const side of [-1, 1]) {
    art.add(lock([[side * .08, .56, .02], [side * .11, .74, 0], [side * .15, .92, -.03]], [.052, .07, .012], { flat: .5, around: [0, .7, -9] }), fur)
    art.add(lock([[side * .083, .6, .055], [side * .113, .74, .038], [side * .143, .86, .008]], [.02, .036, .004], { flat: .3, around: [0, .7, -9] }), '#ffb9cb')
    art.add(ball(.065, .045, .1), fur, { at: [side * .1, .04, .12] })
    art.add(ball(.045, .07, .045), fur, { at: [side * .06, .2, .16], turn: [-.4, 0, 0] })
  }
  art.add(ball(.075), '#ffffff', { at: [0, .17, -.25] })
  art.add(ball(.021, .015, .014, 2, 10), '#ff8fa9', { at: [0, .435, .222] })
  face(art, .47, .196, .085, .026)
  // A carrot to nibble on.
  art.add(lock([[0, .3, .2], [.03, .22, .24], [.05, .14, .25]], [.036, .03, .004], { flat: 1, around: [0, 0, -9] }), '#ff9f4d')
  for (const side of [-1, 0, 1]) art.add(lock([[0, .3, .2], [side * .025, .35, .2], [side * .05 - .01, .39, .2]], [.012, .014, .002], { flat: 1, around: [0, 0, -9], steps: 6, sides: 6 }), '#6fc067')
  return art
}

function chick() {
  const art = new Sculpt()
  art.add(ball(.13, .125, .13), fade('#ffef9a', '#ffd253', .25, 0), { at: [0, .15, 0] })
  for (const side of [-1, 1]) {
    art.add(ball(.03, .06, .08), '#ffd95f', { at: [side * .125, .14, -.01], turn: [.3, 0, side * -.25] })
    art.add(ball(.032, .013, .045, 2, 10), '#ff9d4a', { at: [side * .045, .015, .03] })
  }
  art.add(ball(.026, .017, .034, 2, 10), '#ff9d4a', { at: [0, .175, .135] }, surface.gem)
  for (const side of [-1, 1]) art.add(lock([[0, .265, 0], [side * .018, .3, 0], [side * .04, .315, 0]], [.014, .012, .002], { flat: 1, around: [0, 0, -9], steps: 6, sides: 6 }), '#ffd95f')
  face(art, .2, .118, .05, .0155)
  return art
}

/** Small visitors that hop with joy whenever a flower opens. */
export function createCritters(scene: Scene, ink: Ink) {
  const bunnyShape = bunny().build()!
  const chickShape = chick().build()!
  const crowd = [
    { shape: bunnyShape, x: 3.2, z: .78, turn: -.5, beat: 0, high: .3 },
    { shape: chickShape, x: -3.3, z: .72, turn: .6, beat: .18, high: .18 },
    { shape: chickShape, x: -2.94, z: 1.02, turn: .25, beat: .32, high: .2 },
  ].map(item => {
    const body = new Group().add(inked(item.shape, ink))
    body.position.set(item.x, 0, item.z)
    scene.add(body)
    return { ...item, body }
  })
  let joy = 0
  return {
    cheer(seconds: number) { joy = Math.max(joy, seconds) },
    update(time: number, dt: number) {
      joy = Math.max(0, joy - Math.max(0, dt))
      crowd.forEach(({ body, turn, beat, high }, i) => {
        const hop = Math.abs(Math.sin((time + beat) * 6.4)) * smooth(0, .5, joy)
        const breath = .018 * Math.sin(time * 2.6 + i * 2)
        body.position.y = high * hop
        body.scale.set(1 - breath, 1 + breath + .1 * hop, 1 - breath)
        body.rotation.y = turn + .32 * Math.sin(time * .55 + i * 2.1)
        body.rotation.z = .06 * Math.sin(time * 1.1 + i)
      })
    },
    dispose() { for (const { body } of crowd) releaseTree(body) },
  }
}
