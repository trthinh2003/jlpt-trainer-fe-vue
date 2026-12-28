import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'
import general from '../src/shared/i18n/en.json' with { type: 'json' }
import translations from '../src/shared/i18n/path.en.json' with { type: 'json' }

let vite, path, outlines, lessonLinks, buildQuestions
const lessons = []
before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  path = await vite.ssrLoadModule('/src/features/path/progress.ts')
  ;({ outlines, lessonLinks } = await vite.ssrLoadModule('/src/features/path/outline.ts'))
  ;({ buildQuestions } = await vite.ssrLoadModule('/src/features/path/questions.ts'))
  const { loadLesson } = await vite.ssrLoadModule('/src/features/path/content/index.ts')
  for (const [level, units] of Object.entries(outlines)) {
    for (const unit of units) {
      for (const { id } of unit.lessons) lessons.push({ level, unit: unit.id, id, content: await loadLesson(level, unit.id, id) })
    }
  }
})
after(async () => { await vite?.close() })

const kanji = /\p{Script=Han}/u
const vietnamese = /[À-ỹ]/u
const kanaLine = (text, where) => assert.doesNotMatch(text.replace(/々/g, ''), kanji, `${where}: ${text}`)
const pair = (value, where) => assert.ok(value.length === 2 && value.every(text => text.trim()), `${where}: ${value}`)

test('every lesson exists once, with words, kanji and examples written consistently', () => {
  for (const level of Object.keys(outlines)) {
    const ids = lessonLinks(level).map(({ id }) => id)
    assert.equal(new Set(ids).size, ids.length)
  }
  for (const { id, content } of lessons) {
    assert.ok(content, id)
    pair(content.guide, id)
    for (const [text, reading, vi, en, polite] of content.words ?? []) {
      kanaLine(reading, id)
      pair([vi, en], `${id} ${text}`)
      if (!kanji.test(text)) assert.equal(text, reading, id)
      if (polite) assert.match(polite, /ます$/, `${id} ${text}`)
    }
    const words = content.words?.map(([text, reading]) => text + reading) ?? []
    assert.equal(new Set(words).size, words.length, id)
    for (const [character, , , vi, en, sample, reading] of content.kanji ?? []) {
      assert.match(character, kanji)
      assert.ok(sample.includes(character), `${id} ${character}`)
      kanaLine(reading, id)
      pair([vi, en], `${id} ${character}`)
    }
    for (const { pattern, note, examples, table = [] } of content.points ?? []) {
      pair(note, `${id} ${pattern}`)
      for (const text of [pattern, ...table.flat()]) {
        const [, english] = text.split('|')
        if (vietnamese.test(text)) assert.ok(english && !vietnamese.test(english), `${id} ${text}`)
      }
      checkExamples(examples, `${id} ${pattern}`)
    }
    checkExamples(content.passage ?? [], id)
  }
})

function checkExamples(examples, where) {
  for (const [ja, reading, vi, en] of examples) {
    pair([vi, en], `${where} ${ja}`)
    if (kanji.test(ja) || reading) {
      kanaLine(reading, `${where} ${ja}`)
      assert.ok(reading, `${where} ${ja}`)
      // The kana line follows the sentence, so the parts already in kana must appear in it.
      for (const part of ja.split(/[\p{Script=Han}々0-9]+/u)) assert.ok(reading.includes(part), `${where} ${ja}: ${part}`)
    }
  }
}

test('every question has one right answer, whatever words a replay picks', () => {
  for (const { id, content } of lessons) {
    for (const drill of content.drills) {
      if (drill.kind === 'fill') {
        assert.equal(drill.ja.split('＿').length, 2, `${id} ${drill.ja}`)
        if (drill.kana) {
          assert.equal(drill.kana.split('＿').length, 2, `${id} ${drill.kana}`)
          kanaLine(drill.kana, id)
        } else assert.doesNotMatch(drill.ja, kanji, `${id} ${drill.ja}`)
      }
      if (drill.kind === 'reading' || drill.kind === 'writing') assert.match(drill.ja, /^[^【】]*【[^【】]+】[^【】]*$/)
      if (drill.kind === 'passage') assert.ok(content.passage, id)
      if (drill.kind === 'order') {
        const letters = text => [...text].sort().join('')
        for (const sentence of drill.also) {
          assert.ok(sentence.startsWith(drill.parts[0]), `${id} ${sentence}`)
          assert.equal(letters(sentence), letters(drill.parts.join('')), `${id} ${sentence}`)
        }
      }
    }
    for (const round of [0, 1, 2]) {
      const questions = buildQuestions(content, `${id}:${round}`)
      assert.ok(questions.length >= 6, id)
      assert.deepEqual(questions, buildQuestions(content, `${id}:${round}`))
      for (const { task, options, answer, order, hint, heard, audio } of questions) {
        assert.ok(translations[task] ?? general[task], task)
        assert.ok(options.length >= 3, `${id} ${task}`)
        assert.ok(options[answer], id)
        pair(hint, id)
        if (heard) assert.ok(audio, id)
        const labels = options.map(option => Array.isArray(option) ? option[0] : option.ja)
        if (!order) assert.equal(new Set(labels).size, labels.length, `${id} ${task} ${labels}`)
      }
    }
  }
})

test('interface text keeps its parameters in both languages', () => {
  const params = text => (text.match(/\{\d+\}/g) ?? []).sort()
  for (const [key, value] of Object.entries(translations)) assert.deepEqual(params(key), params(value), key)
})

test('retries count one mistake, and skipping ahead keeps the earlier lessons available', () => {
  const [first, second, third] = lessonLinks('n5').map(({ id }) => id)
  const progress = path.restoreProgress('n5', null)
  assert.equal(path.nextLesson('n5', progress), first)
  assert.equal(path.isStarted(progress), false)
  progress.active = second
  const state = progress.lessons[second] = path.newLesson()
  path.recordAnswer(state, true, 3)
  assert.equal(state.step, -1)
  state.step = 0
  path.recordAnswer(state, false, 3)
  path.recordAnswer(state, false, 3)
  assert.equal(path.nextLesson('n5', progress), second)
  for (let i = 0; i < 4; i++) path.recordAnswer(state, true, 3)
  assert.deepEqual(state, { step: 3, missed: [0], round: 0, recap: true, completed: true })
  assert.equal(path.nextLesson('n5', progress), third)
  assert.deepEqual(path.restoreProgress('n5', JSON.stringify(progress)), progress)
  for (const { id } of lessonLinks('n5').slice(1)) progress.lessons[id] = { ...state }
  assert.equal(path.nextLesson('n5', progress), first)
  progress.lessons[first] = { ...state }
  assert.equal(path.nextLesson('n5', progress), undefined)
})

test('invalid bookmarks cannot open nonexistent lessons or exercises', () => {
  const empty = path.restoreProgress('n5', null)
  assert.deepEqual(path.restoreProgress('n5', '{'), empty)
  assert.deepEqual(path.restoreProgress('n5', '{"active":"nowhere","lessons":{"nowhere":{"step":2},"k":7}}'), empty)
  const { lessons } = path.restoreProgress('n5', '{"lessons":{"k":{"step":1.5,"missed":[0,-1,"2"],"round":-2,"recap":true}}}')
  assert.deepEqual(lessons.k, path.newLesson())
})

function withStorage(value, run) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get: value })
  try { run() } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  }
}

test('the path reopens at the last level, and starts from the quiz result', () => {
  const saved = new Map()
  withStorage(() => ({ getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) }), () => {
    assert.equal(path.currentLevel('d'), 'n5')
    saved.set('jlpt_placement_plan:d', '{"primary":{"route":"grammar","level":4}}')
    assert.equal(path.currentLevel('d'), 'n4')
    saved.set('jlpt_placement_plan:d', '{"primary":{"route":"grammar","level":3}}')
    assert.equal(path.currentLevel('d'), 'n3')
    path.rememberLevel('n5', 'd')
    assert.equal(path.currentLevel('d'), 'n5')
    assert.equal(path.currentLevel('e'), 'n5')
  })
  withStorage(() => { throw new Error('blocked') }, () => assert.equal(path.currentLevel('d'), 'n5'))
})

test('saving one lesson keeps what another tab did in the others', () => {
  const saved = new Map()
  withStorage(() => ({ getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) }), () => {
    const first = path.loadProgress('n3', 'f')
    const second = path.loadProgress('n3', 'f')
    first.lessons.while = { ...path.newLesson(120), step: 4, missed: [2] }
    path.saveProgress('n3', 'f', first)
    second.lessons.while = path.newLesson()
    second.active = 'instant'
    second.lessons.instant = path.newLesson(0, true)
    path.saveProgress('n3', 'f', second)
    assert.deepEqual(path.loadProgress('n3', 'f').lessons, { while: { ...path.newLesson(120), step: 4, missed: [2] }, instant: path.newLesson(0, true) })
    first.active = 'instant'
    first.lessons.instant = path.newLesson()
    path.saveProgress('n3', 'f', first)
    assert.equal(path.loadProgress('n3', 'f').lessons.instant.completed, true)
  })
})

test('an old tab cannot take back what another tab did in the same lesson', () => {
  const saved = new Map()
  withStorage(() => ({ getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) }), () => {
    const study = (tab, state) => {
      tab.active = 'while'
      tab.lessons.while = { ...path.newLesson(), ...state }
      path.saveProgress('n3', 'h', tab)
      return path.loadProgress('n3', 'h').lessons.while
    }
    const ahead = path.loadProgress('n3', 'h')
    const old = path.loadProgress('n3', 'h')
    study(ahead, { step: 5, missed: [2, 4] })
    assert.deepEqual(study(old, { step: 1 }), { ...path.newLesson(), step: 5, missed: [2, 4] })
    assert.equal(old.lessons.while.step, 1)
    assert.deepEqual(study(old, { step: 5, missed: [1] }).missed, [1, 2, 4])
    study(ahead, { round: 1, step: 0 })
    assert.deepEqual(study(old, { step: 8, completed: true, recap: true }), { ...path.newLesson(1, true), step: 0 })
  })
})

test('what a tab kept while storage was full joins what another tab saved', () => {
  const saved = new Map()
  let full = false
  withStorage(() => ({ getItem: key => saved.get(key) ?? null, setItem: (key, value) => { if (full) throw new Error('full'); saved.set(key, value) } }), () => {
    const study = (id, state) => {
      const tab = path.loadProgress('n3', 'i')
      tab.active = id
      tab.lessons[id] = { ...path.newLesson(), ...state }
      return path.saveProgress('n3', 'i', tab)
    }
    const elsewhere = lessons => saved.set('jlpt.path.n3.v1:i', JSON.stringify({ active: 'while', lessons }))
    full = true
    assert.equal(study('while', { step: 1 }), false)
    assert.equal(study('instant', { step: 3, missed: [0] }), false)
    elsewhere({ while: { ...path.newLesson(), step: 5, missed: [1, 3] }, instant: { ...path.newLesson(), step: 2 } })
    full = false
    assert.equal(study('while', { step: 2 }), true)
    assert.deepEqual(JSON.parse(saved.get('jlpt.path.n3.v1:i')).lessons,
      { while: { ...path.newLesson(), step: 5, missed: [1, 3] }, instant: { ...path.newLesson(), step: 3, missed: [0] } })
  })
})

test('devices agree on a lesson whichever copy arrives first', () => {
  const lesson = (step, missed, round, completed = false, recap = false) => ({ step, missed, round, recap, completed })
  const copies = [
    lesson(-1, [], 0), lesson(3, [0], 0), lesson(3, [1, 2], 0), lesson(8, [2], 0, true, true),
    lesson(-1, [], 1, true), lesson(3, [1], 1, true), lesson(3, [0], 1),
  ]
  const merge = path.mergeLesson
  for (const a of copies) {
    assert.deepEqual(merge(a, undefined), a)
    assert.deepEqual(merge(a, a), a)
    assert.equal(path.isAhead(a, undefined), true)
    assert.equal(path.isAhead(a, a), false)
    for (const b of copies) {
      const both = merge(a, b)
      assert.deepEqual(merge(b, a), both)
      assert.equal(path.isAhead(a, both), false)
      for (const c of copies) assert.deepEqual(merge(merge(a, b), c), merge(a, merge(b, c)))
    }
  }
  assert.deepEqual(copies.reduce((a, b) => merge(a, b)), lesson(3, [0, 1], 1, true))
})

test('progress from the account opens where another device stopped, unless this one has more', () => {
  const saved = new Map()
  withStorage(() => ({ getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) }), () => {
    const account = { active: 's', lessons: { k: path.newLesson(0, true), s: { ...path.newLesson(), step: 4 } } }
    path.receiveProgress('n5', 'g', account)
    assert.deepEqual(path.loadProgress('n5', 'g'), account)
    const progress = path.loadProgress('n5', 'g')
    progress.active = 't'
    progress.lessons.t = { ...path.newLesson(), step: 1 }
    path.saveProgress('n5', 'g', progress)
    path.receiveProgress('n5', 'g', account)
    assert.equal(path.loadProgress('n5', 'g').active, 't')
    path.receiveProgress('n5', 'g', { active: 's', lessons: { ...account.lessons, t: progress.lessons.t } })
    assert.equal(path.loadProgress('n5', 'g').active, 's')
  })
})

test('the server accepts every lesson name and anything this device restores', () => {
  for (const links of Object.keys(outlines).map(lessonLinks)) {
    assert.ok(links.length <= 100)
    for (const { id } of links) assert.match(id, /^[A-Za-z0-9]{1,40}$/)
  }
  const { lessons } = path.restoreProgress('n5', '{"lessons":{"k":{"step":100,"round":10000},"s":{"step":4,"missed":[3,1,3,5],"round":9999}}}')
  assert.deepEqual(lessons, { k: path.newLesson(), s: { ...path.newLesson(9999), step: 4, missed: [1, 3] } })
})

test('progress stays separate by account even with unavailable storage', () => {
  withStorage(() => { throw new Error('blocked') }, () => {
    const progress = path.loadProgress('n5', 'a')
    progress.active = 'k'
    assert.equal(path.saveProgress('n5', 'a', progress), false)
    assert.equal(path.loadProgress('n5', 'a').active, 'k')
    assert.equal(path.loadProgress('n5', 'b').active, 'vowels')
  })
})

test('the first lessons finished on the earlier path stay finished', () => {
  const saved = new Map([['jlpt.n5.v1:c', '{"active":4,"stages":[{"completed":true},{"completed":true},{"completed":true}]}']])
  withStorage(() => ({ getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) }), () => {
    const progress = path.loadProgress('n5', 'c')
    assert.deepEqual(Object.keys(progress.lessons), ['vowels', 'k'])
    assert.equal(path.nextLesson('n5', progress), 's')
    path.saveProgress('n5', 'c', progress)
    saved.delete('jlpt.n5.v1:c')
    assert.equal(path.loadProgress('n5', 'c').lessons.k.completed, true)
  })
})

test('adds a long lesson to the deck in batches the server accepts', async t => {
  const { addCards, lessonCards } = await vite.ssrLoadModule('/src/features/path/cards.ts')
  const cards = lessonCards({ words: lessons.find(({ id }) => id === 'calendar').content.words }, 5)
  assert.ok(cards.length > 20)
  const batches = []
  t.mock.method(globalThis, 'fetch', async (url, { body }) => {
    if (body) {
      const { referenceIds } = JSON.parse(body)
      batches.push(referenceIds.length)
      return Response.json({ addedIds: referenceIds, alreadyAddedIds: [], missingIds: [] })
    }
    const word = new URL(url, 'http://test.invalid').searchParams.get('search')
    const items = cards.filter(card => card.text === word).map(({ text, reading }) => ({ id: text + reading, word: text, reading }))
    return Response.json({ items, totalPages: 1 })
  })
  assert.deepEqual(await addCards(cards), { added: cards.length, existing: 0, missing: [] })
  assert.deepEqual(batches, [20, cards.length - 20])
})
