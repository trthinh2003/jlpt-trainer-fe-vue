import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'

let vite, talks, conversation, plan, keys, progress, ruby
before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  const load = path => vite.ssrLoadModule(`/src/${path}`)
  ;[{ talks }, conversation, plan, keys, progress, ruby] = await Promise.all([
    load('features/kaiwa/talks.ts'), load('features/kaiwa/conversation.ts'), load('features/kaiwa/scene/plan.ts'), load('features/kaiwa/keys.ts'), load('features/kaiwa/progress.ts'), load('shared/ruby.ts')])
})
after(() => vite.close())

test('each turn has one natural answer among three, in both languages', () => {
  for (const [id, talk] of Object.entries(talks)) {
    for (const { say, ask, choices } of talk.turns) {
      assert.equal(choices.length, 3, id)
      assert.equal(new Set(choices.map(({ ja }) => ja)).size, 3, id)
      assert.equal(choices.filter(({ fit }) => fit === 2).length, 1, `${id}: ${choices[0].ja}`)
      for (const pair of [ask, say?.meaning, ...choices.flatMap(({ meaning, why }) => [meaning, why])]) if (pair) assert.ok(pair.length === 2 && pair.every(Boolean), id)
    }
    assert.equal(talk.keep.length, 2)
  }
})

test('every kanji in a conversation has a reading', () => {
  for (const talk of Object.values(talks)) {
    const lines = [talk.name, talk.end.ja, ...talk.keep.map(([ja]) => ja), ...talk.turns.flatMap(({ say, choices }) => [say?.ja ?? '', ...choices.map(({ ja }) => ja)])]
    for (const line of lines) for (const { base, reading } of ruby.pieces(line)) assert.ok(reading || !/\p{Script=Han}/u.test(base), line)
  }
})

test('a conversation repeats a question until the answer sounds natural', () => {
  const talk = conversation.createConversation(talks.clerk, () => 0)
  const natural = () => talk.snapshot().choices.find(({ fit }) => fit === 2)
  const clumsy = talk.snapshot().choices.find(({ fit }) => fit < 2)
  assert.equal(talk.next(), null)
  assert.equal(talk.pick(clumsy).phase, 'judged')
  assert.equal(talk.pick(natural()), null)
  const again = talk.next()
  assert.deepEqual([again.phase, again.turn, again.slips, again.tried], ['asking', talks.clerk.turns[0], 1, [clumsy]])
  assert.equal(talk.pick(clumsy), null)
  for (const turn of talks.clerk.turns) {
    assert.equal(talk.snapshot().turn, turn)
    talk.pick(natural())
    talk.next()
  }
  assert.deepEqual([talk.snapshot().phase, talk.snapshot().slips], ['done', 1])
  assert.equal(talk.next(), null)
})

test('walkers stay out of walls and out of each other', () => {
  const wall = [1, 2, -1, 1]
  const beside = { x: .9, z: 0 }
  plan.pushOut(beside, [wall], [])
  assert.ok(beside.x < .65 && beside.z === 0)
  const inside = { x: 1.9, z: 0 }
  plan.pushOut(inside, [wall], [])
  assert.ok(inside.x > 2.3)
  const crowded = { x: 0, z: .1 }
  plan.pushOut(crowded, [], [{ x: 0, z: 0 }])
  assert.ok(Math.abs(plan.gap(crowded, { x: 0, z: 0 }) - .85) < 1e-9)
  const lost = { x: 99, z: -99 }
  plan.pushOut(lost, [], [])
  assert.deepEqual(lost, { x: plan.bounds.x, z: plan.bounds.far })
})

test('there is room to talk to everybody', () => {
  for (const [id, spot] of Object.entries(plan.people)) {
    const seat = plan.seat(spot), moved = { ...seat }
    plan.pushOut(moved, [], Object.values(plan.people))
    assert.deepEqual(moved, seat, id)
  }
})

test('walking keys work with a Vietnamese typing tool', () => {
  const walking = keys.createWalkingKeys()
  // Unikey replaces W with ư and sends it without a key code.
  assert.equal(walking.press({ code: '', key: 'ư' }, 0), true)
  assert.deepEqual(walking.direction(300), [0, 1])
  assert.deepEqual(walking.direction(900), [0, 0])
  walking.press({ code: 'KeyD', key: 'đ' }, 0)
  walking.press({ code: 'ArrowUp', key: 'ArrowUp' }, 0)
  assert.deepEqual(walking.direction(60_000), [1, 1])
  walking.release({ code: 'KeyD' })
  assert.deepEqual(walking.direction(60_000), [0, 1])
  assert.equal(walking.press({ code: 'KeyQ', key: 'q' }, 0), false)
})

test('odd saved progress is ignored', () => {
  assert.deepEqual(progress.readProgress('{oops'), { slips: {}, posted: false })
  assert.deepEqual(progress.readProgress('{"slips":{"clerk":2,"granny":-1,"ghost":0,"officer":"1"},"posted":1}'), { slips: { clerk: 2 }, posted: false })
})
