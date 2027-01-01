import { Group, Vector3 } from 'three'
import type { Outfit } from './outfits'
import { hearts } from './climb'
import type { Phase } from '../../shared/battle'
import { createEffects, createShadow } from '@/shared/engine/effects'
import type { Mood } from '@/features/characters/doll/face'
import { createCoconut, createDaze, createJungle, perchAt } from './jungle'
import { bonked, climb, createMonkey, perch } from './monkey'
import { blinking, bow, cheer, settle, sit, type Pose } from '@/features/characters/doll/poses'
import { createView } from '@/shared/engine/view'
import { clamp, smooth } from '@/shared/engine/math'
import { topStep } from '../../shared/battle'

interface Action { kind: 'hop' | 'bonk' | 'fall'; from: Vector3; to: Vector3; age: number; length: number; big: boolean; done: boolean }

const fruit = ['#ffe85c', '#ffc425', '#fff6c2']
const confetti = ['#ff8fb5', '#ffe27a', '#8fe3ff', '#b6f09c', '#d3b0ff']

/** Khỉ leo cây stage. The rules decide the rung, this scene only animates toward it. */
export function createClimbScene(canvas: HTMLCanvasElement, lost: () => void, outfit: Outfit) {
  let clock = 0
  let rung = 0
  let action: Action | null = null
  let phase: Phase = 'ready'
  let endingAge = 0
  let dazed = 0
  let shake = 0
  let height = 0

  const view = createView(canvas, { frame: { width: 3.7, height: 3.3, distance: 7.4 }, update, lost })
  const jungle = createJungle(view.scene)
  const effects = createEffects(view.scene)
  let monkey = createMonkey(outfit)
  const stand = new Group()
  const shadow = createShadow(.95)
  const coconut = createCoconut()
  const daze = createDaze()
  const at = new Vector3(...perchAt(0))
  stand.add(monkey.root)
  view.scene.add(stand, shadow.mesh, coconut.node, daze.node)

  function begin(kind: Action['kind'], to: number, length: number, big = false) {
    if (action && !action.done) arrive(action)
    action = { kind, from: at.clone(), to: new Vector3(...perchAt(to)), age: 0, length, big, done: false }
    if (kind === 'bonk') action.to.copy(at)
    view.draw()
  }

  function arrive(current: Action) {
    current.done = true
    const head = current.to.clone().add(new Vector3(0, 1.35, .3))
    if (current.kind === 'hop') {
      at.copy(current.to)
      jungle.collect(rung)
      const spot = current.to.clone().add(new Vector3(0, .62, .2))
      effects.burst('star', spot, fruit, current.big ? 26 : 14, current.big ? 3.2 : 2.2)
      effects.ring(spot, '#ffe27a', current.big ? 1.2 : .8)
      if (current.big) effects.burst('heart', spot, confetti, 16, 3)
      effects.burst('leaf', current.to, ['#7ed36f', '#a5e58a'], 8, 1.5)
      effects.number(head, current.big ? '+2' : '+1', current.big ? '#ff5d8d' : '#ff9a2e', current.big)
      shake = current.big ? .05 : .02
    } else if (current.kind === 'bonk') {
      effects.flash(head, '#fff4d8', 1.4)
      effects.burst('star', head, ['#ffe27a', '#fff'], 12, 2.3)
      effects.number(head, '−1', '#ff5d6c', false)
      dazed = 1.3
      shake = .07
    } else {
      at.copy(current.to)
      effects.burst('leaf', at, ['#7ed36f', '#ffe6b0', '#a5e58a'], 20, 2.3)
      shake = .09
      dazed = 99
    }
  }

  function sync(next: number, now: Phase) {
    phase = now
    endingAge = 0
    dazed = 0
    action = null
    rung = next
    at.set(...perchAt(now === 'lost' ? 0 : next))
    if (now === 'lost') dazed = 99
    jungle.collect(next)
    height = at.y
    view.draw()
  }

  function answer(next: number, lives: number, now: Phase, fast: boolean) {
    if (now === 'timeout') return finish(now)
    endingAge = 0
    if (next > rung) {
      const big = next - rung > 1
      rung = next
      dazed = 0
      begin('hop', next, fast && !big ? .42 : big ? .74 : .6, big)
    } else if (lives < hearts) begin('bonk', rung, .62)
    finish(now)
  }

  function finish(now: Phase) {
    if (phase === now) return
    phase = now
    endingAge = 0
    view.draw()
  }

  function current(): { pose: Pose; mood: Mood; speed: number } {
    if (action) {
      const p = action.age / action.length
      if (action.kind === 'hop') return { pose: climb(p, Math.sign(action.to.x - action.from.x)), mood: action.big || p > .8 ? 'joy' : 'bold', speed: 26 }
      if (action.kind === 'bonk') return { pose: action.done ? bonked(clamp((p - .4) / .6)) : perch(clock), mood: action.done ? 'ouch' : 'calm', speed: 26 }
      return { pose: { armL: [-2.6, 0, .5], armR: [-2.6, 0, -.5], legL: [-.7, 0, .3], legR: [-.7, 0, -.3], tail: [1, 0, 0] }, mood: 'ouch', speed: 18 }
    }
    if (phase === 'won') return { pose: cheer(endingAge), mood: 'joy', speed: 16 }
    if (phase === 'lost') {
      const pose = sit(endingAge)
      return { pose: { ...pose, lift: (pose.lift ?? 0) * .5 }, mood: 'dizzy', speed: 9 }
    }
    if (phase === 'completed') return { pose: bow(endingAge), mood: 'joy', speed: 8 }
    const pose = perch(clock)
    if (phase === 'timeout') return { pose: { ...pose, torso: [.22, 0, 0], head: [.28, .1 * Math.sin(clock), 0] }, mood: 'sad', speed: 7 }
    return { pose, mood: dazed > .4 ? 'dizzy' : blinking(clock) ?? 'calm', speed: 11 }
  }

  function update(step: number) {
    const time = Math.max(0, step)
    clock += time
    let lift = 0
    let tumble = 0
    if (action && step < 0) {
      at.copy(action.to)
      if (!action.done && action.kind !== 'bonk') jungle.collect(rung)
      action = null
    }
    if (action) {
      action.age += step
      const p = clamp(action.age / action.length)
      if (action.kind === 'hop') {
        const q = smooth(.14, .8, p)
        at.lerpVectors(action.from, action.to, q)
        lift = Math.sin(q * Math.PI) * (action.big ? .62 : .34)
        at.z = action.from.z + (action.to.z - action.from.z) * q + Math.sin(q * Math.PI) * .22
        if (action.big && p > .2 && p < .75) effects.burst('star', at.clone().add(new Vector3(0, .5 + lift, 0)), fruit, 1, .6)
        if (!action.done && p >= .8) arrive(action)
      } else if (action.kind === 'bonk') {
        const head = action.from.y + 1.55
        const q = p / .4
        coconut.node.visible = true
        if (q < 1) coconut.node.position.set(action.from.x, head + 2.6 * (1 - q * q), action.from.z + .1)
        else {
          const r = p - .4
          coconut.node.position.set(action.from.x + r * 2.6, head + r * 3.4 - r * r * 13, action.from.z + .1 + r)
          if (!action.done) arrive(action)
        }
        coconut.node.rotation.set(p * 5, 0, p * 9)
      } else {
        at.lerpVectors(action.from, action.to, p * p)
        at.z += Math.sin(p * Math.PI) * .9
        tumble = Math.sin(p * Math.PI) * .9 + Math.sin(p * 12) * .16
        if (!action.done && p >= 1) arrive(action)
      }
      if (p >= 1) {
        const finished = action.kind
        action = null
        coconut.node.visible = false
        if (finished === 'bonk' && phase === 'lost') begin('fall', 0, .35 + .09 * rung)
      }
    } else {
      endingAge = step < 0 ? 3 : endingAge + time
      if (phase === 'won' && Math.floor((endingAge - time) / .4) !== Math.floor(endingAge / .4) && endingAge < 5)
        effects.burst(endingAge % .8 < .4 ? 'star' : 'heart', at.clone().add(new Vector3(Math.sin(endingAge * 8) * 1.1, 1.9, .2)), confetti, 16, 2.6)
    }

    const { pose, mood, speed } = current()
    monkey.express(mood)
    settle(monkey, pose, step, speed)
    const k = step < 0 ? 1 : 1 - Math.exp(-24 * step)
    const target = at.y + lift + (pose.lift ?? 0)
    stand.position.x = at.x
    stand.position.z = at.z
    stand.position.y += (target - stand.position.y) * (action ? 1 : k)
    stand.rotation.z = tumble
    const face = action?.kind === 'hop' ? Math.sign(action.to.x - action.from.x) * .5 * Math.sin(Math.PI * clamp(action.age / action.length)) : rung % 2 ? .18 : -.18
    monkey.root.rotation.y += ((phase === 'won' ? 0 : face) - monkey.root.rotation.y) * k
    const ground = action ? action.kind === 'hop' && action.age / action.length > .5 ? action.to.y : action.from.y : at.y
    shadow.follow(at.x, ground, at.z, Math.max(0, stand.position.y - ground))
    shadow.mesh.visible = action?.kind !== 'fall'

    dazed = Math.max(0, dazed - time)
    daze.node.visible = dazed > 0 && !action
    daze.node.position.set(at.x, stand.position.y + 1.55, at.z)
    daze.node.rotation.y = clock * 4

    if (time) effects.update(time)
    height += (Math.min(at.y + lift * .4, topStep * 1.25 + .1) - height) * (step < 0 ? 1 : 1 - Math.exp(-(action?.kind === 'fall' ? 16 : 5.5) * step))
    shake *= Math.exp(-9 * time)
    jungle.update(clock, height, phase === 'won' && !action)
    const { camera } = view
    camera.position.set(at.x * .18 + Math.sin(clock * 83) * shake, height + 1.42 + Math.sin(clock * 71) * shake, 8.7)
    camera.lookAt(at.x * .12, height + 1.2, .8)
  }

  view.setStill(false)
  return {
    sync, answer, finish, setStill: view.setStill,
    dress(next: Outfit) {
      const replacement = createMonkey(next)
      stand.remove(monkey.root)
      monkey.dispose()
      monkey = replacement
      stand.add(monkey.root)
      view.draw()
    },
    dispose() {
      effects.dispose()
      jungle.dispose()
      monkey.dispose()
      shadow.dispose()
      coconut.dispose()
      daze.dispose()
      view.dispose()
    },
  }
}
