import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'
import { effectScope } from 'vue'

let vite, createBattle, makeQuestions, createMotion, summarize, useBattleSession, elapsed, clock
before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  const rules = await vite.ssrLoadModule('/src/features/battle/shared/battle.ts')
  createBattle = rules.createBattle
  elapsed = rules.elapsed
  summarize = rules.summarize
  makeQuestions = rules.makeQuestions
  clock = (await vite.ssrLoadModule('/src/features/battle/shared/limit.ts')).clock
  createMotion = (await vite.ssrLoadModule('/src/features/battle/games/versus/strikes.ts')).createMotion
  useBattleSession = (await vite.ssrLoadModule('/src/features/battle/shared/useBattleSession.ts')).useBattleSession
})
after(() => vite.close())

test('attack choices survive reload, preserve outfits and upgrade legacy settings', async () => {
  const { presets, readAvatar } = await vite.ssrLoadModule('/src/features/battle/characters/avatars.ts')
  const avatar = readAvatar(JSON.stringify({styles:{ Noa:{cut:'cape'}, Hina:{attack:'constructor'} }}))
  assert.equal(avatar.styles.Noa.attack, 'staff')
  assert.equal(avatar.styles.Lyra.attack, 'sound')
  assert.equal(avatar.styles.Hina.attack, 'classic')
  // Settings saved before Mochi was added.
  assert.deepEqual(avatar.styles.Mochi, presets.Mochi)
  avatar.styles.Noa.attack = 'bubble'
  avatar.styles.Mikan.attack = 'palm'
  assert.deepEqual(readAvatar(JSON.stringify(avatar)), avatar)
  assert.equal(avatar.styles.Noa.cut, 'cape')
})

test('wardrobe preserves existing motion settings and isolates outfits for each hero', async () => {
  const { readAvatar } = await vite.ssrLoadModule('/src/features/battle/characters/avatars.ts')
  const avatar = readAvatar(JSON.stringify({hero:'Hina', styles:{ Hina:{ jump:17 }, Lyra:{ pin:'__proto__', cut:42 } }}))
  assert.equal(avatar.styles.Hina.jump, 17)
  assert.equal(avatar.styles.Hina.cut, 'original')
  assert.equal(avatar.styles.Lyra.pin, 'none')
  assert.equal(avatar.styles.Lyra.cut, 'original')
  Object.assign(avatar.styles.Noa, { cut:'cape', fabric:'rose', pin:'flower', print:'stars' })
  assert.deepEqual(readAvatar(JSON.stringify(avatar)), avatar)
  assert.equal(avatar.styles.Lyra.print, 'plain')
})

test('the boys join saved settings and wear their own version of each cut', async () => {
  const { cuts, cutsFor, heroes, isBoy, presets, readAvatar } = await vite.ssrLoadModule('/src/features/battle/characters/avatars.ts')
  const boys = heroes.filter(isBoy)
  assert.deepEqual(boys, ['Ryu', 'Kuro', 'Hayate', 'Shion'])
  // Settings saved before the boys were added.
  const avatar = readAvatar(JSON.stringify({ hero: 'Noa', styles: { Noa: { cut: 'lace' } } }))
  for (const name of boys) {
    assert.deepEqual(avatar.styles[name], presets[name])
    assert.deepEqual(Object.keys(cutsFor(name)), Object.keys(cuts))
    assert.equal(cutsFor(name).lace, 'Vest lịch lãm')
  }
  assert.equal(cutsFor('Noa').lace, 'Váy bèo')
  Object.assign(avatar, { hero: 'Kuro' })
  Object.assign(avatar.styles.Kuro, { cut: 'sailor', fabric: 'onyx', color: '#ff6a4d' })
  assert.deepEqual(readAvatar(JSON.stringify(avatar)), avatar)
})

test('avatar settings round-trip per hero and reject invalid browser data', async () => {
  const { readAvatar, presets, colors } = await vite.ssrLoadModule('/src/features/battle/characters/avatars.ts')
  const edited = readAvatar(null)
  edited.hero = 'Momo'
  edited.styles.Momo.jump = 0
  edited.styles.Momo.color = colors[4]
  edited.styles.Sora.tilt = -20
  assert.deepEqual(readAvatar(JSON.stringify(edited)), edited)
  assert.equal(readAvatar('{').hero, 'Hina')
  const broken = readAvatar(JSON.stringify({ hero:'unknown', styles:{ Sora:{ jump:99, tilt:-21, color:'url(x)' } } }))
  assert.equal(broken.hero, 'Hina')
  assert.deepEqual(broken.styles.Sora, presets.Sora)
  assert.equal(presets.Momo.jump, 24)
})

test('duel snapshots reject stale or foreign updates and only reset time on phase changes', async () => {
  const { duelDeadline } = await vite.ssrLoadModule('/src/features/battle/games/versus/duelClock.ts')
  const state = { code: 'ABC234', sequence: 3, phase: 'playing', remainingMs: 58000 }
  const deadline = patch => duelDeadline(state, { ...state, ...patch }, 60000, 2400)
  assert.equal(deadline({ sequence: 2 }), null)
  assert.equal(deadline({ code: 'XYZ789' }), null)
  assert.equal(deadline({ sequence: 4 }), 60000)
  assert.equal(deadline({ remainingMs: 57000 }), 59400)
  assert.equal(deadline({ phase: 'won', sequence: 5, remainingMs: 0 }), 2400)
  assert.equal(duelDeadline({ ...state, phase: 'countdown' }, { ...state, remainingMs: null }, 60000, 2400), Infinity)
})

test('short due battle keeps its mode on resume and ends without grading a card', async t => {
  const scope = effectScope()
  t.after(() => scope.stop())
  const game = scope.run(useBattleSession)
  const row = { id:'short', level:3, dueOnly:true, phase:'playing', health:[100,100], remainingMs:60000,
    combo:0, answers:[], question:{ id:'q1', prompt:'空', choices:['Bầu trời','Mưa','Cây','Biển'] } }
  const send = t.mock.method(globalThis, 'fetch', async () => Response.json(row))
  game.level.value = 3
  game.dueOnly.value = true
  await game.start()
  assert.deepEqual(JSON.parse(send.mock.calls[0].arguments[1].body), { level:3, dueOnly:true, limitSeconds:null })
  game.dueOnly.value = false
  await game.start('short')
  assert.equal(game.dueOnly.value, true)
  send.mock.mockImplementationOnce(async () => Response.json({ ...row, phase:'completed', question:null,
    answers:[{ prompt:'空', meaning:'Bầu trời', choice:'Mưa', right:false, reviewVocabId:'source' }] }))
  assert.equal(await game.submit('q1','Mưa'), true)
  assert.equal(game.state.value.phase, 'completed')
  assert.equal(game.state.value.last.reviewVocabId, 'source')
  assert.equal(send.mock.calls.length, 3)
  assert.ok(send.mock.calls.every(call => call.arguments[0].includes('/battles')))
})

test('PvE uses server answers, blocks double taps and recovers after a lost response', async t => {
  const scope = effectScope()
  t.after(() => scope.stop())
  const game = scope.run(useBattleSession)
  const initial = { id:'round', level:4, phase:'playing', health:[100,100], remainingMs:59000,
    combo:0, answers:[], question:{ id:'q', prompt:'猫', choices:['Chó','Mèo','Cá','Hoa'] } }
  const send = t.mock.method(globalThis, 'fetch', async () => Response.json(initial))
  game.level.value = 4
  assert.equal(await game.start(), true)
  assert.deepEqual(JSON.parse(send.mock.calls[0].arguments[1].body), { level:4, dueOnly:false, limitSeconds:null })
  send.mock.mockImplementationOnce(async () => { throw new Error('offline') })
  const pending = game.submit('q','Mèo')
  assert.equal(await game.submit('q','Cá'), false)
  assert.equal(await pending, false)
  assert.ok(game.error.value)
  const [url, options] = send.mock.calls[1].arguments
  assert.ok(url.endsWith('/battles/round/answers'))
  const payload = JSON.parse(options.body)
  assert.equal(payload.choiceId, 1)
  assert.equal(payload.questionId, 'q')
  assert.ok(payload.requestId)
  assert.equal(send.mock.calls.length, 2)
  send.mock.mockImplementationOnce(async () => Response.json({ ...initial, health:[100,90],
    question:{ ...initial.question, id:'next' }, combo:1 }))
  assert.equal(await game.reload(), true)
  assert.equal(game.error.value, '')
  assert.equal(game.state.value.health[1], 90)
  assert.equal(await game.submit('q','Mèo'), false)
})

test('insufficient catalog data requires explicit selection of sample mode', async t => {
  const scope = effectScope()
  t.after(() => scope.stop())
  const game = scope.run(useBattleSession)
  const send = t.mock.method(globalThis, 'fetch', async () => Response.json({ error:'Thiếu từ' }, { status:422 }))
  assert.equal(await game.start(), false)
  assert.equal(game.state.value.phase, 'ready')
  assert.equal(game.error.value, 'Thiếu từ')
  game.level.value = 0
  assert.equal(await game.start(), true)
  assert.equal(game.state.value.phase, 'playing')
  assert.equal(send.mock.calls.length, 1)
})

test('summary preserves wrong choices, response times and highest streak across misses', () => {
  let time = 0
  const game = createBattle(() => time)
  game.start()
  answer(game)
  time += 800
  answer(game)
  const q = game.tick().question
  const wrong = q.choices.find(text => text !== q.meaning)
  time += 1200
  game.submit(q.id, wrong)
  game.submit(q.id, wrong)
  answer(game)
  const result = summarize(game.tick().answers)
  assert.deepEqual([result.correct, result.total, result.best], [3,4,2])
  assert.deepEqual(result.mistakes, [{ prompt:q.prompt, choice:wrong, meaning:q.meaning,
    responseMs:1200, right:false, special:false }])
  assert.deepEqual(game.start().answers, [])
})

test('timeout without choices leaves an empty summary', () => {
  let time = 0
  const game = createBattle(() => time)
  game.start(60)
  time = 60000
  assert.equal(game.tick().phase, 'timeout')
  assert.equal(elapsed(game.tick()), 60)
  assert.deepEqual(summarize(game.tick().answers), { total:0, correct:0, best:0, mistakes:[] })
})

test('a round without a limit lasts until someone falls', () => {
  let time = 0
  const game = createBattle(() => time)
  assert.equal(game.start().seconds, Infinity)
  time = 86_400_000
  assert.equal(game.tick().phase, 'playing')
  while (game.tick().question) {
    const { question } = game.tick()
    time += 1000
    game.submit(question.id, question.choices.find(text => text !== question.meaning))
  }
  assert.equal(game.tick().phase, 'lost')
  assert.equal(elapsed(game.tick()), 86_405)
})

test('the clock grows from seconds to minutes and hours', () => {
  assert.deepEqual([0, 59, 60, 125, 3600, 86_405].map(clock), ['0s', '59s', '1:00', '2:05', '1:00:00', '24:00:05'])
})

test('a server battle without a limit never asks for a timeout', async t => {
  const scope = effectScope()
  t.after(() => scope.stop())
  const game = scope.run(useBattleSession)
  const row = { id:'endless', level:5, dueOnly:false, phase:'playing', health:[100,100], limitSeconds:null, remainingMs:null,
    combo:0, answers:[], question:{ id:'q', prompt:'猫', choices:['Chó','Mèo','Cá','Hoa'] } }
  const send = t.mock.method(globalThis, 'fetch', async () => Response.json(row))
  await game.start()
  await game.tick()
  assert.equal(game.state.value.seconds, Infinity)
  assert.equal(send.mock.calls.length, 1)
})

function timeline() {
  let time = 0
  let task
  const hits = []
  const motion = createMotion((hit, forward) => {
    if (forward) hits.push(hit)
  }, () => time, (callback, ms) => {
    task = { at: time + ms, callback }
    return () => { task = undefined }
  })
  function advance(ms) {
    const end = time + ms
    while (task && task.at <= end) {
      time = task.at
      const { callback } = task
      task = undefined
      callback()
    }
    time = end
  }
  return { motion, hits, advance }
}

test('fast chain includes both special strikes, 700 ms or a miss breaks it', () => {
  const { motion, hits, advance } = timeline()
  const game = createBattle()
  game.start()
  for (let i = 0; i < 6; i++) {
    motion.strike(true, answer(game).last.special)
    advance(350)
  }
  assert.deepEqual(hits.map(h => h.fast), [false, true, true, true, true, true])
  assert.deepEqual(hits.filter(h => h.special).map(h => h.serial), [3, 6])
  assert.equal(game.tick().health[1], 20)
  advance(350)
  motion.strike(true, false)
  assert.equal(hits.at(-1).fast, false)
  advance(350)
  motion.strike(false, false)
  advance(300)
  motion.strike(true, false)
  assert.equal(hits.at(-1).fast, false)
})

test('burst coalesces visuals only, keeping final hit and terminal score', () => {
  const { motion, hits, advance } = timeline()
  const game = createBattle()
  game.start()
  for (let i = 0; i < 8; i++) motion.strike(true, answer(game).last.special)
  assert.equal(game.tick().phase, 'won')
  assert.equal(game.tick().combo, 8)
  advance(1000)
  assert.deepEqual(hits.map(h => h.serial), [1, 8])
})

test('reset cancels pending attacks and clears combo timing', () => {
  const { motion, hits, advance } = timeline()
  motion.strike(true, false)
  motion.strike(false, false)
  motion.clear()
  motion.strike(true, false)
  advance(1000)
  assert.deepEqual(hits.map(h => [h.actor, h.fast]), [[0, false], [0, false]])
})

function answer(game, right = true) {
  const { question: q } = game.tick()
  return game.submit(q.id, q.choices.find(text => (text === q.meaning) === right))
}

test('sample questions are distinct and have exactly one correct choice', () => {
  const deck = makeQuestions(() => .33)
  assert.deepEqual(makeQuestions(() => .33), deck)
  assert.equal(new Set(deck.map(q => q.prompt)).size, 16)
  for (const { meaning, choices } of deck) {
    assert.equal(choices.length, 4)
    assert.equal(new Set(choices).size, 4)
    assert.ok(choices.includes(meaning))
  }
})

for (const interval of [350, 1500]) {
  test('8 hits win with combos at 3 and 6 at interval ' + interval, () => {
    let now = 0
    const game = createBattle(() => now)
    game.start()
    for (const hp of [90,80,60,50,40,20,10,0]) {
      now += interval
      const state = answer(game)
      assert.deepEqual(state.health, [100,hp])
      assert.equal(state.phase, hp ? 'playing' : 'won')
    }
    assert.equal(game.tick().question, null)
  })
}

test('wrong answers reset combo and 5 mistakes end the battle', () => {
  const game = createBattle()
  game.start()
  answer(game)
  answer(game)
  assert.equal(answer(game, false).combo, 0)
  assert.equal(answer(game).combo, 1)
  for (let i = 0; i < 4; i++) answer(game, false)
  assert.equal(game.tick().phase, 'lost')
  assert.equal(game.start().combo, 0)
  assert.deepEqual(game.tick().health, [100,100])
})

test('invalid, duplicate and previous game choices cannot score', () => {
  const game = createBattle()
  const { question } = game.start()
  assert.equal(game.submit(question.id, 'invalid'), null)
  answer(game)
  assert.equal(game.submit(question.id, question.meaning), null)
  assert.deepEqual(game.tick().health, [100,90])
  game.start()
  assert.equal(game.submit(question.id, question.meaning), null)
  assert.deepEqual(game.tick().health, [100,100])
})

test('deadline is exclusive even after a suspended timer', () => {
  let now = 100
  const game = createBattle(() => now)
  game.start(60)
  now += 59999
  const { question } = answer(game)
  now++
  assert.equal(game.submit(question.id, question.meaning), null)
  assert.equal(game.tick().phase, 'timeout')
  assert.deepEqual(game.tick().health, [100,90])
  now += 5000
  assert.equal(game.tick().seconds, 0)
  assert.equal(game.start(60).seconds, 60)
})

test('a climb follows the battle result: one rung per hit, two per combo, one heart per mistake', async () => {
  const { hearts, heartsOf } = await vite.ssrLoadModule('/src/features/battle/games/climb/climb.ts')
  const { stepOf, topStep } = await vite.ssrLoadModule('/src/features/battle/shared/battle.ts')
  const battle = createBattle(() => 0, () => .4)
  let state = battle.start()
  assert.deepEqual([stepOf(state.health), heartsOf(state.health)], [0, hearts])
  const meanings = new Map(makeQuestions().map(q => [q.prompt, q.meaning]))
  const reply = right => {
    const { id, prompt, choices } = state.question
    state = battle.submit(id, choices.find(choice => (choice === meanings.get(prompt)) === right))
    return [stepOf(state.health), heartsOf(state.health)]
  }
  assert.deepEqual([true, true, true, false, true, true, true, true, true].map(reply),
    [[1, 5], [2, 5], [4, 5], [4, 4], [5, 4], [6, 4], [8, 4], [9, 4], [topStep, 4]])
  assert.equal(state.phase, 'won')

  state = battle.start()
  assert.deepEqual([1, 2, 3, 4, 5].map(() => reply(false)[1]), [4, 3, 2, 1, 0])
  assert.equal(state.phase, 'lost')
})
