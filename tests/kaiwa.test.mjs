import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { Scene } from 'three'
import { createServer } from 'vite'

let vite, talks, findTalk, choose, cast, places, conversation, plan, stages, keys, progress, guest, ruby, fingers, orbit, pictures
before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  const load = path => vite.ssrLoadModule(`/src/${path}`)
  ;[{ talks, findTalk, choose }, { cast }, { places }, conversation, plan, { stages }, keys, progress, guest, ruby, fingers, orbit, pictures] = await Promise.all([
    load('features/kaiwa/talks/index.ts'), load('features/kaiwa/cast.ts'), load('features/kaiwa/places.ts'), load('features/kaiwa/conversation.ts'), load('features/kaiwa/scene/plan.ts'), load('features/kaiwa/scene/stages.ts'), load('features/kaiwa/keys.ts'), load('features/kaiwa/progress.ts'), load('features/kaiwa/guest.ts'), load('shared/ruby.ts'),
    load('features/kaiwa/fingers.ts'), load('features/kaiwa/scene/orbit.ts'), load('features/kaiwa/pictures.ts')])
})
after(() => vite.close())

test('each turn has one natural answer among three, in both languages', () => {
  for (const talk of talks) {
    const { id } = talk
    for (const { say, ask, choices } of talk.turns) {
      assert.equal(choices.length, 3, id)
      assert.equal(new Set(choices.map(({ ja }) => ruby.plain(ja))).size, 3, id)
      assert.equal(choices.filter(({ fit }) => fit === 2).length, 1, `${id}: ${choices[0].ja}`)
      for (const pair of [ask, say?.meaning, ...choices.flatMap(({ meaning, why }) => [meaning, why])]) if (pair) assert.ok(pair.length === 2 && pair.every(Boolean), id)
    }
    assert.equal(talk.keep.length, 2)
    const spoken = talk.turns.flatMap(({ say, choices }) => [say?.ja ?? '', ...choices.map(({ ja }) => ja)]).concat(talk.end.ja)
    for (const [word] of talk.cards.words) {
      const stem = word.replace(/[ぁ-ん]$/, '')
      assert.ok(spoken.some(ja => ja.replace(/\[([^|\]]+)\|[^\]]+\]/g, '$1').includes(stem)), `${id}: ${word}`)
    }
  }
})

test('every kanji in a conversation has a reading', () => {
  for (const talk of talks) {
    const lines = [cast[talk.who].name, talk.end.ja, ...talk.keep.map(([ja]) => ja), ...talk.turns.flatMap(({ say, choices }) => [say?.ja ?? '', ...choices.map(({ ja }) => ja)])]
    for (const line of lines) for (const { base, reading } of ruby.pieces(line)) assert.ok(reading || !/\p{Script=Han}/u.test(base), line)
  }
})

test('everybody has one conversation for each level', () => {
  assert.equal(new Set(talks.map(({ id }) => id)).size, talks.length)
  for (const { people } of Object.values(places)) for (const level of [5, 4]) {
    const visit = choose(people, level, () => false)
    assert.deepEqual(visit.map(({ who }) => who), people)
    assert.ok(visit.every(talk => talk.level === level))
  }
})

test('a mixed visit has both levels and starts with what is left', () => {
  const { people } = places.station
  const mixed = choose(people, 'mix', () => false)
  assert.deepEqual(mixed.map(({ who }) => who), people)
  assert.equal(new Set(mixed.map(({ level }) => level)).size, 2)
  const done = new Set(mixed.map(({ id }) => id))
  assert.ok(choose(people, 'mix', id => done.has(id)).every(({ id }) => !done.has(id)))
  assert.equal(choose(people, 'mix', () => true).length, people.length)
})

test('a conversation repeats a question until the answer sounds natural', () => {
  const clerk = findTalk('clerk')
  const talk = conversation.createConversation(clerk, () => 0)
  const natural = () => talk.snapshot().choices.find(({ fit }) => fit === 2)
  const clumsy = talk.snapshot().choices.find(({ fit }) => fit < 2)
  assert.equal(talk.next(), null)
  assert.equal(talk.pick(clumsy).phase, 'judged')
  assert.equal(talk.pick(natural()), null)
  const again = talk.next()
  assert.deepEqual([again.phase, again.turn, again.slips, again.tried], ['asking', clerk.turns[0], 1, [clumsy]])
  assert.equal(talk.pick(clumsy), null)
  for (const turn of clerk.turns) {
    assert.equal(talk.snapshot().turn, turn)
    talk.pick(natural())
    talk.next()
  }
  assert.deepEqual([talk.snapshot().phase, talk.snapshot().slips], ['done', 1])
  assert.equal(talk.next(), null)
})

test('walkers stay out of walls and out of each other', () => {
  const wall = [1, 2, -1, 1], { bounds } = stages.station.plan
  const beside = { x: .9, z: 0 }
  plan.pushOut(beside, bounds, [wall], [])
  assert.ok(beside.x < .65 && beside.z === 0)
  const inside = { x: 1.9, z: 0 }
  plan.pushOut(inside, bounds, [wall], [])
  assert.ok(inside.x > 2.3)
  const crowded = { x: 0, z: .1 }
  plan.pushOut(crowded, bounds, [], [{ x: 0, z: 0 }])
  assert.ok(Math.abs(plan.gap(crowded, { x: 0, z: 0 }) - .85) < 1e-9)
  const lost = { x: 99, z: -99 }
  plan.pushOut(lost, bounds, [], [])
  assert.deepEqual(lost, { x: bounds.x, z: bounds.far })
})

test('there is room to talk to everybody', () => {
  for (const [place, { people }] of Object.entries(places)) {
    const { bounds, people: spots } = stages[place].plan
    assert.deepEqual(Object.keys(spots), people)
    for (const [id, spot] of Object.entries(spots)) {
      const seat = plan.seat(spot), moved = { ...seat }
      plan.pushOut(moved, bounds, [], Object.values(spots))
      assert.deepEqual(moved, seat, id)
    }
  }
})

test('a tap on anybody leads there, whoever the player talked to before', async () => {
  // The signs are painted on canvases, and only the walls matter here.
  const pen = new Proxy(() => pen, { get: (_, key) => key === Symbol.toPrimitive ? () => 1 : pen, set: () => true })
  globalThis.document = { createElement: () => ({ getContext: () => pen }) }
  for (const { plan: { people, start, bounds, strolls }, load } of Object.values(stages)) {
    const { solids } = (await load())(new Scene())
    const others = Object.values(people), seats = Object.entries(people).map(([id, spot]) => [id, plan.seat(spot)])
    for (const [from, at] of [['start', start], ...seats]) for (const [to, seat] of seats) {
      if (from === to) continue
      const me = { x: at.x, z: at.z }, goal = { ...seat }
      // Half as long again as the straight line. The game gives up on whoever hardly moves.
      const steps = plan.gap(me, goal) / .08 * 1.5
      for (let step = 0; step < steps && plan.gap(me, goal) > .1; step++) {
        const next = plan.onTheWay(me, goal, strolls), k = Math.min(.08 / plan.gap(next, me), 1)
        me.x += (next.x - me.x) * k
        me.z += (next.z - me.z) * k
        plan.pushOut(me, bounds, solids, others)
      }
      assert.ok(plan.gap(me, goal) <= .1, `${from} to ${to}`)
    }
  }
  delete globalThis.document
})

test('the signs fetch every letter they paint', async () => {
  const { letters } = await vite.ssrLoadModule('/src/features/kaiwa/scene/signs.ts'), missing = {}
  for (const [place, { load }] of Object.entries(stages)) {
    let font = ''
    const fillText = text => {
      if (/Yuji Syuku|Dela Gothic/.test(font)) for (const letter of text.replace(/\s/g, '')) if (!letters.includes(letter)) missing[place] = (missing[place] ?? '') + letter
    }
    const pen = new Proxy(() => pen, {
      get: (_, key) => key === Symbol.toPrimitive ? () => 1 : key === 'fillText' ? fillText : pen,
      set: (_, key, value) => { if (key === 'font') font = value; return true },
    })
    globalThis.document = { createElement: () => ({ getContext: () => pen }) }
    ;(await load())(new Scene())
  }
  delete globalThis.document
  assert.deepEqual(missing, {})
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
  walking.release({ code: '', key: 'đ' })
  assert.deepEqual(walking.direction(60_000), [0, 1])
  assert.equal(walking.press({ code: 'KeyQ', key: 'q' }, 0), false)
})

test('one finger walks while the others look around', () => {
  const phone = { width: 400, height: 800 }, turns = [], zooms = []
  const held = fingers.createFingers((dx, dy) => turns.push([dx, dy]), ratio => zooms.push(ratio))
  held.press(1, 90, 600, phone)
  held.press(2, 300, 300, phone)
  held.move(1, 90, 575, phone)
  assert.equal(held.stick.tempo, 1)
  held.move(1, 90, 400, phone)
  assert.deepEqual([held.stick.dx, held.stick.dy, held.stick.tempo], [0, -fingers.ring, 3])
  held.move(2, 320, 305, phone)
  assert.deepEqual(turns, [[20, 5]])
  // A third finger comes and goes, and the second one still turns the camera.
  held.press(3, 320, 405, phone)
  held.move(3, 320, 505, phone)
  assert.deepEqual(zooms, [.5])
  // Neither of the two was a tap, not even the one that held still.
  assert.ok(held.moved(2) > 100 && held.moved(3) > 100)
  held.lift(3)
  held.move(2, 330, 305, phone)
  assert.deepEqual(turns, [[20, 5], [10, 0]])
  assert.ok(held.stick)
  // On the way to somebody the thumb may stay where it is.
  held.stay()
  held.move(1, 90, 380, phone)
  assert.equal(held.stick, undefined)

  // The phone turned: nobody walks on, and the finger that still rests there starts anew.
  held.clear()
  assert.equal(held.stick, undefined)
  held.move(2, 700, 200, { width: 800, height: 400 })
  held.move(2, 690, 200, { width: 800, height: 400 })
  assert.deepEqual(turns.at(-1), [-10, 0])
  held.clear()
  // A mouse has no side for walking.
  held.press(4, 90, 600, { width: 0, height: 0 })
  assert.equal(held.stick, undefined)
})

test('the camera turns all the way around wherever the player stands', () => {
  for (const { plan: { people, start, bounds } } of Object.values(stages)) {
    const corners = [-1, 1].flatMap(side => [bounds.near, bounds.far].map(z => ({ x: side * bounds.x, z })))
    for (const at of [start, ...corners, ...Object.values(people).map(plan.seat)]) {
      for (let yaw = -3.1; yaw < 3.2; yaw += .1) {
        const away = orbit.room(at, yaw, orbit.usual, bounds)
        assert.ok(away >= 0 && away <= orbit.usual)
        if (!away) continue
        // Only ever closer on the same line, so every swipe shows.
        assert.ok(Math.abs(at.x + Math.sin(yaw) * away) < bounds.x + 1e-6 && at.z + Math.cos(yaw) * away > bounds.far - 1e-6)
      }
    }
  }
})

test('every place has its picture from above', () => {
  for (const place of Object.keys(places)) assert.ok(pictures.picture(`${place}-map`), place)
})

test('odd saved progress is ignored', () => {
  assert.deepEqual(progress.readProgress('{oops'), { slips: {}, posted: false })
  assert.deepEqual(progress.readProgress('{"slips":{"clerk":2,"granny":-1,"ghost":0,"officer":"1"},"posted":1}'), { slips: { clerk: 2 }, posted: false })
})

test('only conversations of the last week still count for their day', () => {
  const [fresh, old] = ['3f2b8c1e-7a4d-4f6b-9c2e-1d5a8b7c6e4f', '4f2b8c1e-7a4d-4f6b-9c2e-1d5a8b7c6e4f']
  const day = 24 * 3600_000
  assert.deepEqual(progress.readUncounted(JSON.stringify({ [fresh]: 9 * day, [old]: 3 * day, ghost: 9 * day, [old.replace('4', '5')]: 'x' }), 10 * day), { [fresh]: 9 * day })
  for (const raw of [null, '{oops', '[]', '3']) assert.deepEqual(progress.readUncounted(raw), {})
})

test('what a guest tried waits for the person who signed in first', () => {
  const stored = new Map()
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value), removeItem: key => stored.delete(key),
  } })
  const take = (user) => {
    let best = progress.readProgress(null)
    guest.takeGuestTalks(user, saved => { best = progress.mergeProgress(best, progress.readProgress(saved)) })
    return best.slips
  }
  const attempt = slips => stored.set(guest.talksKey('guest'), JSON.stringify({ slips: { clerk: slips }, posted: false }))
  try {
    for (const order of [[0, 3], [3, 0]]) {
      for (const slips of order) {
        attempt(slips)
        guest.adoptGuestTalks('first')
      }
      guest.adoptGuestTalks('second')
      assert.deepEqual(take('second'), {})
      assert.deepEqual(take('first'), { clerk: 0 })
      assert.equal(stored.size, 0)
    }
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  }
})

test('results from two devices merge the same way in any order', () => {
  const here = { slips: { clerk: 2, granny: 0 }, posted: false }, there = { slips: { clerk: 1, officer: 3 }, posted: true }
  const best = { slips: { clerk: 1, granny: 0, officer: 3 }, posted: true }
  assert.deepEqual(progress.mergeProgress(here, there), best)
  assert.deepEqual(progress.mergeProgress(there, here), best)
  assert.deepEqual(progress.fromResults(progress.toResults(best)), best)
  assert.deepEqual(progress.fromResults([{ id: 'ghost', slips: 0 }, { id: 'clerk', slips: 4 }]), { slips: { clerk: 4 }, posted: false })
  assert.deepEqual(progress.unsent(here, there), [{ id: 'granny', slips: 0 }])
  assert.deepEqual(progress.unsent(there, here), [{ id: 'clerk', slips: 1 }, { id: 'officer', slips: 3 }, { id: 'postbox', slips: 0 }])
  assert.deepEqual(progress.unsent(best, best), [])
})
