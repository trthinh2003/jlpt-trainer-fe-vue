import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'

let vite, createNight, mostCoins, complain, matches, dishes, plain, kana, pieces, count, recipes
before(async () => {
  vite = await createServer({ server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } })
  const load = name => vite.ssrLoadModule(`/src/features/battle/games/yatai/${name}.ts`)
  ;({ createNight, mostCoins } = await load('night'))
  ;({ complain, matches, recipes } = await load('orders'))
  ;({ dishes, count } = await load('dishes'))
  ;({ plain, kana, pieces } = await vite.ssrLoadModule('/src/shared/ruby.ts'))
})
after(() => vite.close())

function seeded(seed) {
  return () => (seed = seed * 16807 % 2147483647) / 2147483647
}
const nights = level => Array.from({ length: 150 }, (_, i) => createNight(level, seeded(i * 97 + level)).snapshot())

test('readings match the way each number changes the counter', () => {
  assert.deepEqual([1, 2, 3].map(n => kana(count('dango', n))), ['いっぽん', 'にほん', 'さんぼん'])
  assert.deepEqual([1, 3, 6].map(n => kana(count('sakana', n))), ['いっぴき', 'さんびき', 'ろっぴき'])
  assert.deepEqual([3, 4].map(n => plain(count('taiyaki', n)) + kana(count('taiyaki', n))), ['三つみっつ', '四つよっつ'])
})

test('every order can be served from the menu and reads completely in kana', () => {
  for (const level of [5, 4, 3]) for (const { menu, visits } of nights(level)) {
    assert.equal(menu.length, 8)
    assert.equal(new Set(visits.map(({ guest }) => guest)).size, 8)
    for (const { order: { text, want, meaning } } of visits) {
      const wanted = Object.entries(want)
      assert.ok(wanted.length && wanted.every(([id, n]) => menu.includes(id) && Number.isInteger(n) && n >= 1 && n <= 6), text)
      assert.doesNotMatch(kana(text), /[\p{Script=Han}|[\]]/u, text)
      assert.doesNotMatch(plain(text), /[|[\]]/, text)
      assert.equal(pieces(text).map(({ base }) => base).join(''), plain(text))
      assert.ok(meaning.every(line => line && !/undefined|NaN/.test(line)), text)
    }
  }
})

test('all recipes of a level turn up over a few nights', () => {
  for (const level of [5, 4, 3]) {
    const shapes = new Set(nights(level).flatMap(({ visits }) => visits.map(({ order }) => Object.values(dishes)
      .reduce((text, { name }) => text.replaceAll(name, 'X'), order.text).replace(/\[[一二三四五六][本杯枚個匹つ]\|[^\]]+\]/g, 'n'))))
    assert.ok(shapes.size >= recipes[level].length, `N${level}: ${shapes.size}`)
  }
})

test('following what the guest says always ends in the right tray', () => {
  const random = seeded(7)
  for (const level of [5, 4, 3]) for (const { menu, visits } of nights(level).slice(0, 40)) for (const { order: { want } } of visits) {
    let tray = Object.fromEntries(menu.filter(() => random() < .4).map(id => [id, 1 + Math.floor(random() * 6)]))
    const wrong = () => Object.keys({ ...tray, ...want }).filter(id => (tray[id] ?? 0) !== (want[id] ?? 0)).length
    for (let left = wrong(); !matches(tray, want); left--) {
      const { text, meaning } = complain(tray, want)
      assert.doesNotMatch(kana(text), /\p{Script=Han}/u)
      assert.ok(meaning.every(Boolean))
      const id = Object.keys({ ...tray, ...want }).find(id => (tray[id] ?? 0) !== (want[id] ?? 0))
      tray = { ...tray, [id]: want[id] ?? 0 }
      assert.equal(wrong(), left - 1)
    }
  }
})

test('names the mistake: a lookalike dish, a missing one, too few or too many', () => {
  const said = (tray, want) => plain(complain(tray, want).text)
  assert.equal(said({ 'tea-hot': 2 }, { 'tea-cold': 2 }), '温かいお茶じゃなくて、冷たいお茶をください。')
  assert.equal(said({ ramen: 1 }, { 'ramen-plain': 1 }), 'あれ、ねぎが入っていますよ。')
  assert.equal(said({ dango: 1, senbei: 1 }, { dango: 1 }), 'せんべいは頼んでいませんよ。')
  assert.equal(said({ dango: 1 }, { dango: 1, sakana: 2 }), '焼き魚も二匹ください。')
  assert.equal(said({ dango: 1 }, { dango: 3 }), '団子をもう二本ください。')
  assert.equal(said({ dango: 3 }, { dango: 2 }), '団子が一本多いですよ。')
})

test('pays less after a mistake, tips a quick first try and closes after eight guests', () => {
  const night = createNight(5, seeded(3))
  const fill = want => { for (const [id, n] of Object.entries(want)) for (let i = 0; i < n; i++) night.place(id, 1) }
  assert.equal(night.serve(true), null)
  assert.equal(night.next(), null)
  assert.equal(night.place('dango', -1), null)
  for (let i = 0; i < 8; i++) {
    const { visits, menu, current } = night.snapshot()
    const { want } = visits[current].order
    const extra = menu.find(id => !want[id])
    fill(want)
    if (i === 1 || i === 2) for (let k = 0; k < i; k++) {
      night.place(extra, 1)
      assert.ok(night.serve(true).reply)
      night.place(extra, -1)
    }
    const { phase, reply } = night.serve(i !== 3)
    assert.deepEqual([phase, reply], ['served', null])
    assert.equal(night.place(extra, 1), null)
    night.next()
  }
  const { phase, visits } = night.snapshot()
  assert.equal(phase, 'done')
  assert.deepEqual(visits.map(({ coins }) => coins), [4, 2, 1, 3, 4, 4, 4, 4])
  assert.equal(mostCoins, 32)
})
