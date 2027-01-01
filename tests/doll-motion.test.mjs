import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { Group, Vector2, Vector3 } from 'three'
import { createServer } from 'vite'

let vite, motion, jointNames, drive, order
before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  const load = path => vite.ssrLoadModule('/src/' + path + '.ts')
  motion = await load('features/characters/doll/poses')
  jointNames = (await load('features/characters/doll/doll')).jointNames
  drive = (await load('features/battle/games/race/kart')).drive
  order = (await load('features/characters/yokai/manners')).order
})
after(async () => { await vite?.close() })

function puppet() {
  return {
    root: new Group(),
    joints: Object.fromEntries(jointNames.map(name => [name, new Group()])),
    gaze: new Vector2(),
    ink: { bend: { value: new Vector3() }, breeze: { value: 0 } },
  }
}

test('a glance leads the head, then the eyes return to the opponent', () => {
  const rest = [.024, 0]
  const frames = Array.from({ length: 205 }, (_, i) => motion.idle(i / 60, 'calm', rest))
  const dart = frames.findIndex(pose => pose.eyes[0] < -.03)
  assert.ok(dart > 0)
  assert.ok(frames[dart].head[1] > 0)
  assert.ok(frames[dart + 30].head[1] < -.05)
  assert.deepEqual(frames.at(-1).eyes, rest)
  assert.equal(motion.idle(0, 'calm').eyes, undefined)
  assert.equal(motion.blinking(0), null)
})

test('the driver looks into the turn and a guest looks down while pointing', () => {
  assert.ok(drive('Lyra', 1, 1, 25).eyes[0] < -.025)
  assert.ok(drive('Lyra', 1, -1, 25).eyes[0] > .025)
  assert.ok(order('kappa', 1).eyes[1] < order('kappa', 0).eyes[1])
})

test('blinks vary in timing and pass through a half-closed lid on both sides', () => {
  const lids = Array.from({ length: 3600 }, (_, frame) => motion.blinking(frame / 60))
  const changes = lids.filter((mood, i) => mood !== lids[i - 1])
  const starts = []
  for (const [i, mood] of changes.entries()) {
    if (mood === 'blink') assert.deepEqual(changes.slice(i - 1, i + 2), ['half', 'blink', 'half'])
  }
  lids.forEach((mood, i) => { if (mood === 'blink' && lids[i - 1] !== mood) starts.push(i) })
  assert.ok(starts.length >= 12)
  assert.ok(new Set(starts.slice(1).map((frame, i) => frame - starts[i])).size > 3)
})

test('joints follow at different speeds and a still frame snaps into place', () => {
  const doll = puppet()
  const pose = { hips: [1, 0, 0], torso: [1, 0, 0], head: [1, 0, 0], eyes: [1, -1] }
  motion.settle(doll, pose, 1 / 60, 12)
  const { hips, torso, head } = doll.joints
  assert.ok(hips.rotation.x > torso.rotation.x && torso.rotation.x > head.rotation.x)
  motion.settle(doll, pose, -1, 12)
  assert.equal(head.rotation.x, 1)
  assert.ok(doll.gaze.x > 0 && doll.gaze.x < .04 && doll.gaze.y > -.02)
  assert.equal(doll.ink.bend.value.lengthSq(), 0)
})

test('a one-second frame gives loose hair the same result as sixty short frames', () => {
  const run = frames => {
    const doll = puppet()
    for (let i = 0; i < frames; i++) motion.settle(doll, { mane: [.6, 0, 0] }, 1 / frames, 14)
    return doll.joints.mane.rotation.x
  }
  assert.ok(Math.abs(run(1) - .6) < .01)
  assert.ok(Math.abs(run(1) - run(60)) < 1e-7)
})
