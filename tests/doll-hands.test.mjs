import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'

let vite, createHand, handShapes
before(async () => {
  vite = await createServer({ server: { middlewareMode: true, watch: null }, appType: 'custom', logLevel: 'error' })
  ;({ createHand, handShapes } = await vite.ssrLoadModule('/src/features/battle/characters/doll/hands.ts'))
})
after(() => vite.close())

const points = (side, shape) => {
  const hand = createHand(side, '#ffe1d0')
  hand.reach(handShapes[shape])
  return hand.geometry.attributes.position.array.slice()
}
const lowest = array => Math.min(...array.filter((_, i) => i % 3 === 1))

test('every shape gives a finite mesh that is closed', () => {
  for (const shape of Object.keys(handShapes)) assert.ok(points(1, shape).every(Number.isFinite), shape)
  const index = createHand(1, '#ffe1d0').geometry.index.array
  const edges = new Map()
  for (let i = 0; i < index.length; i += 3) for (let k = 0; k < 3; k++) {
    const a = index[i + k], b = index[i + (k + 1) % 3]
    const key = Math.min(a, b) + ':' + Math.max(a, b)
    edges.set(key, (edges.get(key) ?? 0) + (a < b ? 1 : -1))
  }
  assert.ok([...edges.values()].every(sum => sum === 0))
})

test('the right hand mirrors the left one', () => {
  const left = points(1, 'point'), right = points(-1, 'point')
  assert.ok(left.every((value, i) => Math.abs(value - (i % 3 ? right[i] : -right[i])) < 1e-6))
})

test('a fist pulls the fingers in and pointing leaves one out', () => {
  const [open, fist, point] = ['open', 'fist', 'point'].map(shape => lowest(points(1, shape)))
  assert.ok(fist > open + .04)
  assert.ok(point < fist - .03)
})

test('fingers travel to a shape over time and end there', () => {
  const hand = createHand(1, '#ffe1d0')
  hand.reach(handShapes.open)
  const start = lowest(hand.geometry.attributes.position.array)
  hand.reach(handShapes.fist, 1 / 60, 12)
  const early = lowest(hand.geometry.attributes.position.array)
  for (let i = 0; i < 240; i++) hand.reach(handShapes.fist, 1 / 60, 12)
  const end = lowest(hand.geometry.attributes.position.array)
  assert.ok(early >= start - 1e-4 && early < end)
  assert.ok(Math.abs(end - lowest(points(1, 'fist'))) < .002)
})

test('steps too small for one frame still add up', () => {
  const hand = createHand(1, '#ffe1d0')
  const start = lowest(hand.geometry.attributes.position.array)
  const shape = handShapes.relax.map(finger => [...finger])
  for (let i = 0; i < 40; i++) {
    for (const finger of shape) finger[0] += .0003
    hand.reach(shape)
  }
  assert.ok(lowest(hand.geometry.attributes.position.array) - start > .0002)
})

test('in the light kart a hand is one piece with its arm until it lets go', async () => {
  const { createDetail } = await vite.ssrLoadModule('/src/features/battle/engine/coarse.ts')
  const { Group, Mesh } = await import('three')
  const held = createHand(1, '#ffe1d0')
  held.reach(handShapes.grip)
  const sleeve = new Mesh(createHand(1, '#ffe1d0').geometry)
  const arm = new Group(), hand = new Group()
  hand.position.y = -1
  hand.add(new Mesh(held.geometry))
  arm.add(sleeve, hand)
  const bottom = () => lowest(sleeve.geometry.attributes.position.array)
  const detail = createDetail(arm, .02, [{ hand, arm }])
  held.reach(handShapes.open)
  detail.show(false)
  detail.simplify(.04)
  assert.equal(hand.visible, false)
  assert.ok(Math.abs(bottom() + 1 - lowest(points(1, 'grip'))) < .02)
  detail.show(false, true)
  assert.equal(hand.visible, true)
  assert.ok(bottom() > -.5)
})
