import { Group, TorusGeometry, type Object3D } from 'three'
import { fabrics, isBoy, presets, type Hero, type Look } from '@/features/characters/avatars'
import { createDoll, type Puppet } from '@/features/characters/doll/doll'
import { blinking, type Pose } from '@/features/characters/doll/poses'
import { createDetail } from '@/shared/engine/coarse'
import { clamp, smooth } from '@/shared/engine/math'
import { createInk, inked } from '@/shared/engine/toon'
import { ball, fade, heart, lock, plate, Sculpt, star, surface, turned } from '@/shared/engine/sculpt'

const rubber = '#3b3450'
const cream = '#fff6e9'

function tire(radius: number, width: number, hub: string) {
  const w = width / 2
  const quarter = Math.PI / 2
  const art = new Sculpt()
  art.add(turned([[radius * .5, w * .8], [radius * .86, w], [radius, w * .55], [radius, -w * .55], [radius * .86, -w], [radius * .5, -w * .8]], { segments: 26 }), rubber, { turn: [0, 0, quarter] })
  for (const side of [-1, 1]) {
    art.add(turned([[0, .02], [radius * .58, .015], [radius * .6, -.03], [0, -.03]], { segments: 22 }), cream, { at: [side * w * .82, 0, 0], turn: [0, 0, -side * quarter] })
    art.add(plate(star(radius * .46, 5, .55), .03, .01), hub, { at: [side * w * .98, 0, 0], turn: [0, quarter, 0] }, surface.gem)
  }
  // Small treads show that the wheel is turning.
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5
    art.add(ball(w * .8, .03, .045, 4, 8), '#554c70', { at: [0, Math.cos(a) * radius, Math.sin(a) * radius], turn: [a, 0, 0] })
  }
  return art
}

function body(dark: string, light: string, accent: string) {
  const art = new Sculpt()
  const paint = fade(light, dark, .72, .2)
  art.add(ball(.66, .19, 1.2, 4, 34), paint, { at: [0, .4, .02] }, surface.gem)
  // A round nose with a sleepy cat face.
  art.add(ball(.56, .27, .52, 2.6, 34), paint, { at: [0, .5, 1.02] }, surface.gem)
  art.add(ball(.66, .1, .2, 3.4, 28), cream, { at: [0, .3, 1.42] })
  for (const side of [-1, 1]) {
    art.add(turned([[0, .2], [.05, .13], [.12, 0], [0, -.02]], { segments: 18, depth: .6 }), light, { at: [side * .34, .7, .98], turn: [-.15, 0, -side * .28] })
    art.add(turned([[0, .12], [.03, .08], [.065, 0]], { segments: 14, depth: .4 }), '#ffb3c8', { at: [side * .34, .72, 1.03], turn: [-.15, 0, -side * .28] })
    art.add(ball(.125, .135, .07, 2.2, 20), '#fffdf4', { at: [side * .25, .54, 1.46], turn: [-.12, side * .22, 0] }, surface.gem)
    art.add(ball(.062, .08, .03, 2, 14), '#33264a', { at: [side * .24, .53, 1.525], turn: [-.12, side * .22, 0] }, surface.gem)
    art.add(ball(.065, .035, .02, 2, 12), '#ff9db6', { at: [side * .43, .42, 1.42], turn: [0, side * .6, 0] })
    // Side pods, fenders and foot rests.
    art.add(ball(.17, .15, .52, 3, 24), cream, { at: [side * .7, .38, -.02] })
    art.add(plate(star(.1), .03, .012), accent, { at: [side * .875, .42, .02], turn: [0, side * Math.PI / 2, 0] }, surface.gem)
    art.add(ball(.2, .06, .3, 3, 20), paint, { at: [side * .8, .72, .82] }, surface.gem)
    art.add(ball(.23, .07, .36, 3, 20), paint, { at: [side * .84, .82, -.82] }, surface.gem)
  }
  art.add(lock([[-.06, .43, 1.53], [-.03, .41, 1.545], [0, .43, 1.55], [.03, .41, 1.545], [.06, .43, 1.53]], [.012, .012, .012, .012]), '#33264a')
  // Seat.
  art.add(ball(.44, .1, .42, 3, 24), dark, { at: [0, .56, -.24] })
  art.add(ball(.42, .5, .11, 3.2, 26), dark, { at: [0, .98, -.63], turn: [-.12, 0, 0] })
  art.add(ball(.33, .4, .08, 3.2, 24), cream, { at: [0, .98, -.555], turn: [-.12, 0, 0] })
  art.add(plate(heart(.085), .03, .012), accent, { at: [0, 1.13, -.79], turn: [.12, Math.PI, 0] }, surface.gem)
  // Engine, pipes, tail lights and the spoiler.
  art.add(ball(.5, .2, .3, 3, 26), '#6a5f86', { at: [0, .58, -1.0] })
  art.add(ball(.62, .1, .16, 3.6, 26), cream, { at: [0, .34, -1.24] })
  for (const side of [-1, 1]) {
    art.add(turned([[.06, .02], [.105, 0], [.09, -.03], [.075, -.32], [0, -.34]], { segments: 18 }), fade('#fff3d0', '#d9a65a', .8, .5), { at: [side * .3, .58, -1.5], turn: [-Math.PI / 2, 0, 0] }, surface.gem)
    art.add(plate(heart(.075), .04, .014), '#ff4f72', { at: [side * .48, .44, -1.36], turn: [0, Math.PI, 0] }, surface.gem)
    art.add(lock([[side * .4, .62, -1.08], [side * .46, .95, -1.24], [side * .48, 1.12, -1.3]], [.04, .032, .032], { flat: 1, steps: 8 }), dark)
    art.add(ball(.035, .17, .2, 4, 18), accent, { at: [side * .86, 1.2, -1.32] })
  }
  art.add(ball(.86, .04, .19, 4.5, 28), paint, { at: [0, 1.15, -1.32], turn: [-.16, 0, 0] }, surface.gem)
  return art
}

/** Hands follow the `wheel`, hips and head lean into the bend. */
export function drive(hero: Hero, time: number, steer: number, speed: number, wheel = steer): Pose {
  steer = clamp(steer, -1, 1)
  wheel = clamp(wheel, -1, 1)
  const hum = .012 * Math.sin(time * 21) * Math.min(1, speed / 20)
  const wind = Math.min(1, speed / 40)
  // Check the neighbouring karts on the grid, then look into each turn ahead of the wheel.
  const phase = time % 3.6
  const glance = smooth(.6, .72, phase) * (1 - smooth(1.65, 1.78, phase))
    * (Math.floor(time / 3.6) % 2 ? -1 : 1) * (1 - smooth(0, 6, speed))
  // The girls have narrow shoulders and need to reach further for the wheel.
  const [reach, spread] = isBoy(hero) ? [-1.36, .06] : [-1.52, .2]
  return {
    torso: [.06 - .1 * wind, -.12 * steer, -.1 * steer + hum], head: [.02 + .05 * Math.sin(time * 1.6), -.3 * steer, -.13 * steer + .03 * Math.sin(time * 1.1)],
    armL: [reach, 0, spread], foreL: [Math.min(0, -.3 - .42 * wheel), 0, -.04],
    armR: [reach, 0, -spread], foreR: [Math.min(0, -.3 + .42 * wheel), 0, .04],
    legL: [-1.34, .06, .06], shinL: [.42, 0, 0], legR: [-1.34, -.06, -.06], shinR: [.42 + .08 * wind, 0, 0],
    skirt: [-.3, 0, 0], cape: [.35 + .5 * wind, 0, 0], mane: [.1 * wind, 0, -.12 * steer], tail: [.5, .3 * Math.sin(time * 5), 0],
    tailL: [.35 * wind, 0, .1 * wind - .2 * steer], tailR: [.35 * wind, 0, -.1 * wind - .2 * steer], earL: [-.25 * wind, 0, 0], earR: [-.25 * wind, 0, 0],
    eyes: [.032 * glance - .035 * steer, -.006 * Math.abs(glance) + .007 * wind], mood: blinking(time) ?? undefined,
  }
}

/** One hand waves, the other punches the air a moment later. */
export function cheer(pose: Pose, time: number, age: number): Pose {
  const wave = Math.sin(time * 7.5), punch = Math.max(0, Math.sin(time * 5.2))
  const next: Pose = { ...pose, fingersL: 'open', armL: [-.5, -.6, 1.5 + .05 * wave], foreL: [-.5, 0, .5 + .26 * wave], head: [-.1, .06 * Math.sin(time * 1.3), .1 * Math.sin(time * 3.7)] }
  return age < .13 ? next : { ...next, fingersR: 'fist', armR: [-.55, .55, -1.42 - .16 * punch], foreR: [-.75 + .3 * punch, 0, -.6] }
}

const seat = -.05
export interface Racer {
  hero: Hero
  color: string
  /** Doll and kart as one body. Its origin is on the road, facing +z. */
  puppet: Puppet
  roll: (angle: number) => void
  /** Turns the front wheels and the steering wheel, as fast as the arms follow. */
  steer: (amount: number, dt?: number) => void
  flame: (power: number, special: boolean, time: number) => void
  /** From the seat only the arms are in sight. */
  showBody: (visible: boolean) => void
  /** The light version is for everybody the camera only sees from a few meters behind. Its hands always hold the wheel. */
  detail: (full: boolean, hands?: boolean) => void
  simplify: () => void
}

/** `grain` is the size of the smallest details in the light version. */
export function createRacer(hero: Hero, look: Look, grain = .02): Racer {
  const doll = createDoll(hero, { ...look, attack: 'palm' })
  for (const hand of Object.values(doll.hands!)) hand.hold()
  const [, dark, light] = fabrics[look.fabric]
  const accent = presets[hero].color
  const root = new Group()
  const ink = createInk(.012)
  const fire = createInk(0)
  root.add(inked(body(dark, light, accent).build()!, ink))
  const wheels = [[-.76, .33, .8], [.76, .33, .8], [-.84, .38, -.84], [.84, .38, -.84]].map(([x, y, z], i) => {
    const pivot = new Group()
    const wheel = inked(tire(i < 2 ? .33 : .38, i < 2 ? .26 : .34, accent).build()!, ink)
    pivot.position.set(x, y, z)
    pivot.add(wheel)
    root.add(pivot)
    return { pivot, wheel }
  })
  const column = new Group()
  column.position.set(0, 1.02, .27)
  column.rotation.x = -.62
  const rim = new Sculpt().add(new TorusGeometry(.2, .032, 10, 30), rubber)
    .add(ball(.07, .07, .03, 2.4, 16), accent, {}, surface.gem)
  for (let i = 0; i < 3; i++) {
    const a = Math.PI / 2 + i * Math.PI * 2 / 3
    rim.add(lock([[0, 0, 0], [Math.cos(a) * .1, Math.sin(a) * .1, 0], [Math.cos(a) * .19, Math.sin(a) * .19, 0]], [.026, .02], { flat: .7, steps: 4 }), cream)
  }
  const handle = inked(rim.build()!, ink)
  column.add(handle)
  root.add(column, inked(new Sculpt().add(lock([[0, .62, .76], [0, .84, .52], [0, 1, .31]], [.045, .04], { flat: 1, steps: 6 }), rubber).build()!, ink))
  const jets = [-.3, .3].map(x => {
    const jet = inked(new Sculpt()
      .add(lock([[0, 0, 0], [0, .02, -.45], [0, .06, -1.1]], [.12, .17, .001], { flat: 1, steps: 12, sides: 12 }), '#ff8a3c')
      .add(lock([[0, .01, .02], [0, .02, -.3], [0, .04, -.72]], [.07, .1, .001], { flat: 1, steps: 10, sides: 10 }), '#fff3a8').build()!, fire)
    jet.position.set(x, .58, -1.52)
    jet.visible = false
    root.add(jet)
    return jet
  })
  fire.body.uniforms.shade.value.set('#ffffff')
  doll.root.position.set(0, seat, -.2)
  root.add(doll.root)
  const detail = createDetail(root, grain, [{ hand: doll.joints.handL, arm: doll.joints.foreL }, { hand: doll.joints.handR, arm: doll.joints.foreR }])
  const trunk: Object3D[] = []
  const { armL, armR } = doll.joints
  doll.root.traverse(part => {
    let owner: Object3D | null = part
    while (owner && owner !== armL && owner !== armR) owner = owner.parent
    if (!owner) trunk.push(part)
  })
  const puppet: Puppet = {
    ...doll, root,
    dispose() {
      detail.dispose()
      root.remove(doll.root)
      doll.dispose()
      root.traverse(node => { if ('geometry' in node) (node.geometry as { dispose(): void }).dispose() })
      for (const material of [ink.body, ink.outline, fire.body]) material?.dispose()
    },
  }
  let turned = 0
  return {
    hero, color: accent, puppet,
    roll(angle) { for (const { wheel } of wheels) wheel.rotation.x = angle },
    steer(amount, dt = 0) {
      turned += (clamp(amount, -1, 1) - turned) * (dt > 0 ? 1 - Math.exp(-12 * dt) : 1)
      for (const { pivot } of wheels.slice(0, 2)) pivot.rotation.y = -turned * .42
      // The short arms cannot follow a bigger turn.
      handle.rotation.z = turned * .24
    },
    flame(power, special, time) {
      fire.body.uniforms.flash.value.set(special ? '#7df3ff' : '#ff8a3c')
      fire.body.uniforms.flashAmount.value = special ? .62 : .12
      jets.forEach((jet, i) => {
        jet.visible = power > .03
        jet.scale.set(.7 + .5 * power, .7 + .5 * power, power * (1.05 + .25 * Math.sin(time * 47 + i * 2)))
      })
    },
    detail: detail.show,
    simplify: () => detail.simplify(grain * 2),
    showBody(visible) { for (const part of trunk) part.layers.set(visible ? 0 : 1) },
  }
}
