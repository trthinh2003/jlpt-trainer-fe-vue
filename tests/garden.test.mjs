import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'

let vite, createGarden, sampleWords
before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  createGarden = (await vite.ssrLoadModule('/src/features/battle/games/garden/garden.ts')).createGarden
  sampleWords = (await vite.ssrLoadModule('/src/features/battle/shared/battle.ts')).sampleWords
})
after(() => vite.close())

const word = (text, meaning = 'nghĩa ' + text) => ({ id: 'id-' + text, word: text, reading: text, meaning })
const others = Array.from({ length: 12 }, (_, i) => word('k' + i))

test('due words fill the bed first and appear once', () => {
  const due = [word('a'), word('b'), word('a', 'nghĩa khác')]
  const { bed } = createGarden(due, [...others, word('b')]).snapshot()
  assert.deepEqual(bed.slice(0, 2).map(plant => plant.word), ['a', 'b'])
  assert.deepEqual(bed.map(plant => plant.due), [true, true, false, false, false, false])
  assert.equal(new Set(bed.map(plant => plant.word)).size, 6)
})

test('choices never repeat a meaning or offer another meaning of the same word', () => {
  const pool = [...others, word('x', '  Nghĩa  A '), word('y', 'nghĩa a'), word('a', 'nghĩa thứ hai')]
  for (let i = 0; i < 40; i++) {
    const { choices, bed, current } = createGarden([word('a')], pool).snapshot()
    assert.equal(bed[current].word, 'a')
    assert.equal(choices.length, 4)
    assert.equal(choices.filter(text => text.trim().replace(/\s+/g, ' ').toLowerCase() === 'nghĩa a').length, 1)
    assert.ok(!choices.includes('nghĩa thứ hai'))
  }
})

test('a missed word returns after two others and the bed ends only when all six bloom', () => {
  const garden = createGarden([], sampleWords)
  const first = garden.snapshot()
  const missed = first.current
  assert.equal(garden.next(), null)
  const told = garden.answer(first.choices.find(text => text !== first.bed[missed].meaning))
  assert.deepEqual([told.phase, told.last.right, told.bed[missed].slips], ['told', false, 1])
  assert.equal(garden.answer(first.choices[0]), null)
  const order = []
  let state = garden.next()
  while (state.phase !== 'done') {
    order.push(state.current)
    garden.answer(state.bed[state.current].meaning)
    state = garden.next()
  }
  assert.equal(order.indexOf(missed), 2)
  assert.equal(order.length, 6)
  assert.ok(state.bed.every(plant => plant.bloomed))
  assert.equal(state.bed.filter(plant => plant.slips).length, 1)
})

test('refuses a bed that cannot offer four choices', () => {
  assert.equal(createGarden([], []), null)
  assert.equal(createGarden([word('a')], [word('b'), word('c')]), null)
  assert.ok(createGarden([word('a')], [word('b'), word('c'), word('d')]))
})
