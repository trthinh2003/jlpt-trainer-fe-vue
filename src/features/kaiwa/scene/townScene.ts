import { Mesh, Vector3, type Material, type MeshBasicMaterial } from 'three'
import type { Hero, Look } from '@/features/characters/avatars'
import { designs } from '@/features/characters/doll/designs'
import { createDoll } from '@/features/characters/doll/doll'
import { blinking, type Pose } from '@/features/characters/doll/poses'
import { createDetail } from '@/shared/engine/coarse'
import { createShadow } from '@/shared/engine/effects'
import { clamp } from '@/shared/engine/math'
import { createView } from '@/shared/engine/view'
import type { PersonId } from '../cast'
import type { PlaceId } from '../places'
import type { Manner } from '../talks'
import { keyLight, lightActor } from './kit'
import { manners, residentPose } from './manners'
import { createPerson, type Person } from './people'
import { gap, onTheWay, pushOut, seat, type Goal, type Point, type Spot } from './plan'
import { loadLetters } from './signs'
import { stages } from './stages'
import { createBody } from './walk'

/** Somebody to talk to, or the place where an errand ends. */
export type Target = PersonId | 'errand'
export interface Tag { x: number; y: number; size: number; depth: number; far: boolean }
/** The part of the stage that the dialogue hides, from 0 to 1. */
export interface Cover { below: number; right: number }
interface Hooks {
  /** Where a name belongs on the screen, or null while it is out of sight. */
  tag: (id: PersonId, at: Tag | null) => void
  near: (target: Target | null) => void
  arrive: (target: Target) => void
  step: () => void
  /** How loud a passing train is now, from 0 to 1. */
  rumble: (level: number) => void
  lost: () => void
}

const pace = 2.3, stroll = 1.3, reach = 2.6
const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))
const toward = (from: number, to: number, k: number) => from + wrap(to - from) * k
/** A negative `dt` is a still frame, which jumps to its target. */
const ease = (rate: number, dt: number) => dt < 0 ? 1 : 1 - Math.exp(-rate * dt)
/** Lets the page breathe between two heavy steps. */
const pause = () => new Promise(resolve => setTimeout(resolve))
/** From here on, the light copy of a figure looks the same. */
const afar = 7.5

interface Actor extends Point { detail?: ReturnType<typeof createDetail>; body: ReturnType<typeof createBody>; shadow: ReturnType<typeof createShadow>; yaw: number; speed: number; clock: number }
interface Resident extends Actor { id: PersonId; spot: Spot; manner: Manner; since: number }
interface Passer extends Actor { from: number; to: number; way: number }

export async function createTownScene(canvas: HTMLCanvasElement, place: PlaceId, hero: Hero, look: Look, hooks: Hooks) {
  const { plan: { people, start, bounds, strolls, errandAt }, load } = stages[place]
  const [build] = await Promise.all([load(), loadLetters()])
  let ready = false
  const view = createView(canvas, { frame: { width: 4.6, height: 4.1, distance: 5.4 }, stride: 1, update: dt => { if (ready) update(dt) }, relieve, lost: hooks.lost })
  const { scene, camera } = view
  scene.visible = false
  camera.near = .25
  camera.far = 170
  camera.updateProjectionMatrix()
  const street = build(scene)

  function actor({ doll, stance, gait, carries }: Omit<ReturnType<typeof createPerson>, 'carries'> & { carries?: boolean }, at: Point & { yaw: number }): Actor {
    lightActor(doll.ink)
    street.light?.(doll.ink)
    const shadow = createShadow(1.25)
    scene.add(doll.root, shadow.mesh)
    return { body: createBody(doll, stance, gait, carries), shadow, x: at.x, z: at.z, yaw: at.yaw, speed: 0, clock: Math.random() * 9 }
  }
  async function person(who: Person, at: Point & { yaw: number }) {
    await pause()
    const one = actor(createPerson(who), at)
    one.detail = createDetail(one.body.doll.root, .045)
    return one
  }
  const me = actor({ doll: createDoll(hero, { ...look, attack: 'palm' }), stance: designs[hero].stance, gait: {} }, start)
  const residents: Resident[] = []
  for (const [id, spot] of Object.entries(people) as [PersonId, Spot][]) {
    residents.push({ ...await person(id, { ...spot, yaw: spot.facing }), id, spot, manner: spot.waits, since: 0 })
  }
  const passers: Passer[] = []
  for (const { who, x, from, to } of strolls) passers.push({ ...await person(who, { x, z: from, yaw: to > from ? 0 : Math.PI }), from, to, way: Math.sign(to - from) })
  const crowd: Actor[] = [...residents, ...passers]

  const input = { x: 0, y: 0 }
  const eye = { yaw: 0, pitch: .2, lift: 0, shift: 0 }
  let calm = false
  /** A slow device gets light figures nearby as well. */
  let near = afar
  let mouse = false
  /** Seconds since the player last turned the camera. */
  let looked = 9
  let time = 0
  let goal: Goal & { target: Target } | undefined
  let stuck = 0
  let partner: Resident | undefined
  let cover: Cover = { below: 0, right: 0 }
  let speaking = false
  let errand = false
  let nearby: Target | null = null
  let steps = me.body.steps

  const from = new Vector3(), focus = new Vector3(), aim = new Vector3(start.x, 1.42, start.z), spot = new Vector3()

  function arrive() {
    const target = goal!.target
    goal = undefined
    hooks.arrive(target)
  }

  function walk(dt: number) {
    let vx = 0, vz = 0
    const size = Math.hypot(input.x, input.y)
    if (!partner && size > .12) {
      goal = undefined
      const k = Math.min(1, size) / size, ahead = [-Math.sin(eye.yaw), -Math.cos(eye.yaw)]
      vx = (ahead[0] * input.y - ahead[1] * input.x) * k
      vz = (ahead[1] * input.y + ahead[0] * input.x) * k
    } else if (!partner && goal) {
      const left = gap(goal, me)
      if (left < .1) arrive()
      else {
        const next = onTheWay(me, goal, strolls), k = Math.min(1, left * 1.6 + .18) / gap(next, me)
        vx = (next.x - me.x) * k
        vz = (next.z - me.z) * k
      }
    }
    const push = Math.hypot(vx, vz), want = push * pace
    me.speed += (want - me.speed) * ease(want > me.speed ? 7 : 11, dt)
    const before = { x: me.x, z: me.z }
    if (want > .02) {
      me.yaw = toward(me.yaw, Math.atan2(vx, vz), ease(9, dt))
      // Without a mouse, the camera comes around by itself.
      const behind = wrap(me.yaw + Math.PI)
      if (!mouse && looked > 2) eye.yaw = toward(eye.yaw, behind, ease(.15 + .9 * Math.abs(Math.sin(behind - eye.yaw)), dt))
      if (dt > 0) {
        me.x += vx / push * me.speed * dt
        me.z += vz / push * me.speed * dt
      }
    }
    pushOut(me, bounds, street.solids, crowd)
    // Feet slow down against a wall.
    if (dt > 0) me.speed = Math.min(me.speed, gap(before, me) / dt + .25)
    if (me.speed < .06) me.speed = 0
    if (!goal) return
    stuck = me.speed < .3 ? stuck + Math.max(0, dt) : 0
    if (gap(goal, me) < .7 && stuck > .1) arrive()
    else if (stuck > 2.5) goal = undefined
  }

  function pose(one: Actor, dt: number, rest?: Pose, extra?: Partial<Pose>) {
    const { doll } = one.body
    doll.root.position.x = one.x
    doll.root.position.z = one.z
    doll.root.rotation.y = one.yaw
    const { mood } = one.body.step(one.clock, dt, one.speed, rest, extra)
    doll.express(blinking(one.clock) ?? mood ?? 'calm')
    one.shadow.follow(one.x, 0, one.z, 0)
  }
  /** Eyes that turn to somebody before the head does. */
  function glance(one: Actor, at: Point): [number, number] {
    const { torso, head } = one.body.doll.joints
    return [clamp(wrap(Math.atan2(at.x - one.x, at.z - one.z) - one.yaw - torso.rotation.y - head.rotation.y) * .06, -.036, .036), .002]
  }

  function update(dt: number) {
    const passed = Math.max(0, dt)
    time += passed
    looked += passed
    for (const one of [me, ...crowd]) one.clock += passed
    walk(dt)
    if (!calm) street.drift(time)
    if (street.rumble) hooks.rumble(calm ? 0 : street.rumble())

    const viewer = partner?.spot.facing
    if (partner) {
      // Both turn partly to each other and partly to the camera.
      const across = Math.atan2(me.x - partner.x, me.z - partner.z)
      partner.yaw = toward(partner.yaw, toward(across, viewer!, .395), ease(7, dt))
      me.yaw = toward(me.yaw, toward(across + Math.PI, viewer!, .395), ease(7, dt))
    }
    pose(me, dt, partner && manners[speaking ? 'talk' : 'rest'](me.clock), partner && { viewer, eyes: glance(me, partner) })
    if (me.body.steps !== steps) {
      steps = me.body.steps
      if (me.speed > .5) hooks.step()
    }
    for (const one of residents) {
      const close = gap(one, me) < 4.2
      const shy = one !== partner && one.manner === 'hello' && !close
      pose(one, dt, residentPose(one.spot.waits, shy ? 'serve' : one.manner, one.clock - one.since, one === partner), one === partner ? { viewer, eyes: glance(one, me) } : close ? { eyes: glance(one, me) } : undefined)
      if (one === partner) continue
      const home = one.spot.facing
      one.yaw = toward(one.yaw, close ? toward(home, Math.atan2(me.x - one.x, me.z - one.z), .45) : home, ease(3, dt))
    }
    for (const one of passers) {
      const ahead = (me.z - one.z) * one.way, meets = Math.abs(me.x - one.x) < .9 && ahead > 0 && ahead < 1.7
      // Two people who both wait would stand there for good, so this one turns back.
      if (meets && goal && stuck > .3) one.way = -one.way
      const aimed = one.way > 0 ? 0 : Math.PI
      one.yaw = toward(one.yaw, aimed, ease(4, dt))
      const waits = meets || Math.abs(wrap(one.yaw - aimed)) > .5
      one.speed += ((waits ? 0 : stroll) - one.speed) * ease(6, dt)
      if (one.speed < .05) one.speed = 0
      one.z += Math.cos(one.yaw) * one.speed * passed
      const [low, high] = one.from < one.to ? [one.from, one.to] : [one.to, one.from]
      if (one.z > high) one.way = -1
      else if (one.z < low) one.way = 1
      pose(one, dt)
    }
    film(dt)
    for (const one of crowd) {
      // Nobody blocks the lens or walks through a conversation.
      const room = partner ? 2 : 1.5
      const inWay = one !== partner && (gap(one, { x: camera.position.x, z: camera.position.z }) < room || !!partner && 'way' in one && Math.abs(one.z - partner.z) < 3.4)
      one.body.doll.root.visible = one.shadow.mesh.visible = !inWay
      one.detail?.show(one === partner || lens(one) < near)
    }
    notice()
  }

  function film(dt: number) {
    const hidden = partner ? cover : { below: 0, right: 0 }
    if (partner) {
      // The rest of the stage has to hold both people, from head to hips.
      const { facing, side } = partner.spot
      const slope = 2 * Math.tan(camera.fov * Math.PI / 360)
      const far = clamp(Math.max(2.12 / ((1 - hidden.below) * slope), 2.9 / ((1 - hidden.right) * camera.aspect * slope)), 3.9, 6.3)
      const outX = Math.sin(facing), outZ = Math.cos(facing)
      const midX = (partner.x + me.x) / 2, midZ = (partner.z + me.z) / 2
      from.set(midX + outX * far - outZ * side * .25, 1.72, midZ + outZ * far + outX * side * .25)
      focus.set(midX, 1.33, midZ)
    } else {
      const far = 5.1, flat = Math.cos(eye.pitch) * far
      focus.set(me.x, 1.42, me.z)
      from.set(me.x + Math.sin(eye.yaw) * flat, 1.55 + Math.sin(eye.pitch) * far, me.z + Math.cos(eye.yaw) * flat)
      const wall = bounds.x - .7
      from.x = clamp(from.x, -wall, wall)
      from.z = Math.max(bounds.far + .3, from.z)
    }
    // The camera follows a mouse at once and glides to a conversation.
    const k = calm ? 1 : ease(partner ? 5 : mouse ? 22 : 9, dt)
    camera.position.lerp(from, k)
    aim.lerp(focus, k)
    camera.lookAt(aim)
    eye.lift += (hidden.below / 2 - eye.lift) * k
    eye.shift += (hidden.right / 2 - eye.shift) * k
    const { clientWidth: w, clientHeight: h } = canvas
    if (eye.lift + eye.shift > .002) camera.setViewOffset(w, h, Math.round(eye.shift * w), Math.round(eye.lift * h), w, h)
    else if (camera.view?.enabled) camera.clearViewOffset()
    const turn = Math.atan2(camera.position.x - aim.x, camera.position.z - aim.z) + .45
    keyLight.lerp(spot.set(Math.sin(turn) * .85, .75, Math.cos(turn) * .85), ease(3, dt)).normalize()
  }

  const lens = (one: Point) => Math.hypot(one.x - camera.position.x, one.z - camera.position.z)
  function relieve() {
    near = 0
    for (const one of passers.splice(0)) {
      crowd.splice(crowd.indexOf(one), 1)
      remove(one)
    }
  }
  function remove(one: Actor) {
    scene.remove(one.body.doll.root, one.shadow.mesh)
    one.detail?.dispose()
    one.body.doll.dispose()
    one.shadow.dispose()
  }
  function notice() {
    let closest: Target | null = null, least = reach
    if (!partner) {
      for (const one of residents) {
        const away = gap(one, me)
        if (away < least) { least = away; closest = one.id }
      }
      if (errand && errandAt && gap(errandAt, me) < Math.min(least, 2)) closest = 'errand'
    }
    if (closest !== nearby) hooks.near(nearby = closest)
    const shown: [x: number, y: number][] = []
    for (const one of [...residents].sort((a, b) => lens(a) - lens(b))) {
      spot.set(one.x, 2.32, one.z).project(camera)
      const x = (spot.x + 1) / 2, y = (1 - spot.y) / 2
      const hidden = partner || spot.z > 1 || Math.abs(spot.x) > 1.05 || Math.abs(spot.y) > 1.1
        // A name behind a nearer name only makes both hard to read.
        || shown.some(other => Math.abs(other[0] - x) * canvas.clientWidth < 84 && Math.abs(other[1] - y) * canvas.clientHeight < 40)
      if (hidden) {
        hooks.tag(one.id, null)
        continue
      }
      shown.push([x, y])
      hooks.tag(one.id, { x, y, size: clamp(7 / lens(one), .72, 1), depth: Math.round(200 - lens(one)), far: gap(one, me) > 10 })
    }
  }

  await pause()
  await view.prepare()
  scene.visible = ready = true
  view.draw()
  return {
    /** Right and ahead, each from -1 to 1. */
    walk(x: number, y: number) {
      input.x = x
      input.y = y
    },
    turn(yaw: number, pitch: number) {
      if (partner) return
      eye.yaw = wrap(eye.yaw - yaw)
      eye.pitch = clamp(eye.pitch + pitch, -.2, .75)
      looked = 0
    },
    /** A mouse turns the camera all the time, so it never turns by itself. */
    setMouse(on: boolean) { mouse = on },
    setCalm(on: boolean) { calm = on },
    setErrand(on: boolean) { errand = on },
    goTo(target: Target) {
      stuck = 0
      const to = target === 'errand' ? errandAt && { x: errandAt.x - Math.sign(errandAt.x) * .72, z: errandAt.z } : people[target] && seat(people[target])
      if (to) goal = { ...to, target }
    },
    setCover(next: Cover) { cover = next },
    /** Starts a conversation, or ends it. */
    talk(id: PersonId | null) {
      if (id === (partner?.id ?? null)) return
      if (partner) {
        partner.manner = partner.spot.waits === 'hello' ? 'serve' : partner.spot.waits
        partner.since = partner.clock
        eye.yaw = wrap(me.yaw + Math.PI)
      }
      partner = residents.find(one => one.id === id)
      input.x = input.y = 0
      goal = undefined
    },
    act(manner: Manner, answering: boolean) {
      speaking = answering
      if (!partner) return
      partner.manner = manner
      partner.since = partner.clock
    },
    dispose() {
      view.dispose()
      for (const one of [me, ...crowd]) remove(one)
      scene.traverse(node => {
        if (!(node instanceof Mesh)) return
        node.geometry.dispose()
        for (const material of [node.material].flat() as Material[]) {
          ;(material as MeshBasicMaterial).map?.dispose()
          material.dispose()
        }
      })
    },
  }
}
export type TownScene = Awaited<ReturnType<typeof createTownScene>>
