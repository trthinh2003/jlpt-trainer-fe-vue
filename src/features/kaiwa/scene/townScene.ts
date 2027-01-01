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
import type { Tempo } from '../fingers'
import type { PlaceId } from '../places'
import type { Manner } from '../talks'
import { keyLight, lightActor } from './kit'
import { manners, residentPose } from './manners'
import { farthest, nearest, room, tight, usual } from './orbit'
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
  /** Where the player stands, which way they face and which way the camera looks. */
  moved: (at: Point, facing: number, view: number) => void
  /** How loud a passing train is now, from 0 to 1. */
  rumble: (level: number) => void
  lost: () => void
}

/** Standing, walking, running and dashing. */
const paces = [0, 2.1, 3.6, 5], stroll = 1.3, reach = 2.6
const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))
const toward = (from: number, to: number, k: number) => from + wrap(to - from) * k
/** A negative `dt` is a still frame, which jumps to its target. */
const ease = (rate: number, dt: number) => dt < 0 ? 1 : 1 - Math.exp(-rate * dt)
/** Lets the page breathe between two heavy steps. */
const pause = () => new Promise(resolve => setTimeout(resolve))
/** From here on, the light copy of a figure looks the same. */
const afar = 7.5

interface Actor extends Point { detail?: ReturnType<typeof createDetail>; body: ReturnType<typeof createBody>; shadow: ReturnType<typeof createShadow>; yaw: number; speed: number; clock: number; owed: number }
interface Resident extends Actor { id: PersonId; spot: Spot; manner: Manner; since: number }
interface Passer extends Actor { from: number; to: number; way: number }

export async function createTownScene(canvas: HTMLCanvasElement, place: PlaceId, hero: Hero, look: Look, hooks: Hooks) {
  const { plan: { people, start, bounds, strolls, errandAt }, load } = stages[place]
  const [build] = await Promise.all([load(), loadLetters()])
  let ready = false
  const view = createView(canvas, { frame: { width: 4.6, height: 4.1, distance: 5.4 }, stride: 1, update: dt => { if (ready) update(dt) }, relieve, lost: hooks.lost })
  const { scene, camera, size } = view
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
    return { body: createBody(doll, stance, gait, carries), shadow, x: at.x, z: at.z, yaw: at.yaw, speed: 0, clock: Math.random() * 9, owed: Math.random() * .04 }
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

  const input: { x: number; y: number; tempo: Tempo } = { x: 0, y: 0, tempo: 0 }
  const eye = { yaw: 0, pitch: .2, far: usual, lift: 0, shift: 0 }
  /** What the camera shows now. It follows `eye` a moment later. */
  const seen = { yaw: 0, pitch: .2, far: usual, x: start.x, z: start.z }
  /** The view before a conversation, which comes back afterwards. */
  let kept = { yaw: 0, pitch: .2 }
  /** 1 while the camera shows a conversation. */
  let staged = 0
  let calm = false
  /** A slow device gets light figures nearby as well. */
  let near = afar
  let mouse = false
  /** A finger rests on the view. */
  let holding = false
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

  const from = new Vector3(), focus = new Vector3(), stageFrom = new Vector3(), stageFocus = new Vector3(), aim = new Vector3(), spot = new Vector3()

  function arrive() {
    const target = goal!.target
    goal = undefined
    hooks.arrive(target)
  }

  function walk(dt: number) {
    let vx = 0, vz = 0, pace = paces[1]
    const tilt = Math.hypot(input.x, input.y)
    if (!partner && input.tempo && tilt > .01) {
      goal = undefined
      pace = paces[input.tempo]
      const ahead = [-Math.sin(eye.yaw), -Math.cos(eye.yaw)]
      vx = (ahead[0] * input.y - ahead[1] * input.x) / tilt
      vz = (ahead[1] * input.y + ahead[0] * input.x) / tilt
      // Walking sideways slowly brings the camera along, unless the player holds the view.
      if (!mouse && !holding && looked > .6) eye.yaw = wrap(eye.yaw - input.x / tilt * .42 * me.speed / paces[2] * Math.max(0, dt))
    } else if (!partner && goal) {
      const left = gap(goal, me)
      if (left < .1) arrive()
      else {
        if (left > 3) pace = paces[2]
        const next = onTheWay(me, goal, strolls), k = Math.min(1, left * 1.6 + .18) / gap(next, me)
        vx = (next.x - me.x) * k
        vz = (next.z - me.z) * k
      }
    }
    const push = Math.hypot(vx, vz), want = push * pace
    me.speed += (want - me.speed) * ease(want > me.speed ? 8 : 12, dt)
    const before = { x: me.x, z: me.z }
    if (want > .02) {
      me.yaw = toward(me.yaw, Math.atan2(vx, vz), ease(12, dt))
      // On the way to somebody, the camera comes around by itself.
      const behind = wrap(me.yaw + Math.PI)
      if (goal && !goal.close && !mouse && !holding && looked > 1) eye.yaw = toward(eye.yaw, behind, ease(.3 + 1.2 * Math.abs(Math.sin(behind - eye.yaw)), dt))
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

  function put({ body: { doll: { root } }, shadow, x, z, yaw }: Actor) {
    root.position.x = x
    root.position.z = z
    root.rotation.y = yaw
    shadow.follow(x, 0, z, 0)
  }
  /** The time this person's limbs have to catch up with, or 0. Far away and behind the camera they move in fewer steps. */
  function due(one: Actor, dt: number) {
    if (dt <= 0) return dt
    one.owed += dt
    const away = lens(one), behind = (one.x - camera.position.x) * (aim.x - camera.position.x) + (one.z - camera.position.z) * (aim.z - camera.position.z) < 0
    if (one !== partner && one.owed < (behind ? .15 : away > 14 ? .045 : away > afar ? .03 : 0)) return 0
    const owed = one.owed
    one.owed = 0
    return owed
  }
  function pose(one: Actor, dt: number, rest?: Pose, extra?: Partial<Pose>) {
    const { doll } = one.body
    const { mood } = one.body.step(one.clock, dt, one.speed, rest, extra)
    doll.express(blinking(one.clock) ?? mood ?? 'calm')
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
    put(me)
    pose(me, dt, partner && manners[speaking ? 'talk' : 'rest'](me.clock), partner && { viewer, eyes: glance(me, partner) })
    if (me.body.steps !== steps) {
      steps = me.body.steps
      if (me.speed > .5) hooks.step()
    }
    for (const one of residents) {
      const close = gap(one, me) < 4.2
      const shy = one !== partner && one.manner === 'hello' && !close
      put(one)
      const spent = due(one, dt)
      if (spent) pose(one, spent, residentPose(one.spot.waits, shy ? 'serve' : one.manner, one.clock - one.since, one === partner), one === partner ? { viewer, eyes: glance(one, me) } : close ? { eyes: glance(one, me) } : undefined)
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
      put(one)
      const spent = due(one, dt)
      if (spent) pose(one, spent)
    }
    film(dt)
    for (const one of crowd) {
      // Nobody blocks the lens or walks through a conversation.
      const room = partner ? 2 : 1.5
      const inWay = one !== partner && (gap(one, { x: camera.position.x, z: camera.position.z }) < room || !!partner && 'way' in one && Math.abs(one.z - partner.z) < 3.4)
      one.body.doll.root.visible = one.shadow.mesh.visible = !inWay
      one.detail?.show(one === partner || lens(one) < near)
    }
    me.body.doll.root.visible = staged > .5 || Math.cos(seen.pitch) * seen.far > tight - .1
    notice()
    hooks.moved(me, me.yaw, seen.yaw)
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
      stageFrom.set(midX + outX * far - outZ * side * .25, 1.72, midZ + outZ * far + outX * side * .25)
      stageFocus.set(midX, 1.33, midZ)
    }
    const soon = (rate: number) => calm ? 1 : ease(rate, dt)
    const turning = soon(mouse ? 26 : 18), following = soon(14)
    seen.yaw = toward(seen.yaw, eye.yaw, turning)
    seen.pitch += (eye.pitch - seen.pitch) * turning
    seen.x += (me.x - seen.x) * following
    seen.z += (me.z - seen.z) * following
    // A wall brings the camera closer at once. It moves away again slowly.
    const want = room(seen, seen.yaw, Math.cos(seen.pitch) * eye.far, bounds) / Math.cos(seen.pitch)
    seen.far += (want - seen.far) * soon(want < seen.far ? 24 : 5)
    const flat = Math.cos(seen.pitch) * seen.far, dx = Math.sin(seen.yaw), dz = Math.cos(seen.yaw)
    const past = Math.max(0, tight - flat)
    from.set(seen.x + dx * flat, 1.55 + Math.sin(seen.pitch) * seen.far, seen.z + dz * flat)
    // From there a steep look would only show the ground.
    focus.set(seen.x - dx * past, 1.42 - Math.tan(seen.pitch * .4) * past, seen.z - dz * past)
    staged += ((partner ? 1 : 0) - staged) * soon(partner ? 5 : 7)
    if (!partner && staged < .002) staged = 0
    camera.position.lerpVectors(from, stageFrom, staged)
    aim.lerpVectors(focus, stageFocus, staged)
    camera.lookAt(aim)
    const k = soon(partner ? 5 : 9)
    eye.lift += (hidden.below / 2 - eye.lift) * k
    eye.shift += (hidden.right / 2 - eye.shift) * k
    const { width: w, height: h } = size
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
      const x = (spot.x + 1) / 2 * size.width, y = (1 - spot.y) / 2 * size.height
      const hidden = partner || spot.z > 1 || Math.abs(spot.x) > 1.05 || Math.abs(spot.y) > 1.1
        // A name behind a nearer name only makes both hard to read.
        || shown.some(other => Math.abs(other[0] - x) < 84 && Math.abs(other[1] - y) < 40)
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
    /** Right and ahead, as seen by the camera. */
    walk(x: number, y: number, tempo: Tempo) {
      input.x = x
      input.y = y
      input.tempo = tempo
    },
    turn(yaw: number, pitch: number) {
      if (partner) return
      eye.yaw = wrap(eye.yaw - yaw)
      eye.pitch = clamp(eye.pitch + pitch, -.2, .75)
      looked = 0
    },
    zoom(ratio: number) { if (!partner) eye.far = clamp(eye.far * ratio, nearest, farthest) },
    hold(on: boolean) { holding = on },
    /** A mouse turns the camera all the time, so it never turns by itself. */
    setMouse(on: boolean) { mouse = on },
    setCalm(on: boolean) { calm = on },
    setErrand(on: boolean) { errand = on },
    goTo(target: Target) {
      stuck = input.tempo = 0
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
        eye.yaw = kept.yaw
        eye.pitch = kept.pitch
      } else kept = { yaw: eye.yaw, pitch: eye.pitch }
      partner = residents.find(one => one.id === id)
      input.tempo = 0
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
