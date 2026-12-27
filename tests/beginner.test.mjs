import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'
import general from '../src/shared/i18n/en.json' with { type: 'json' }
import beginner from '../src/shared/i18n/beginner.en.json' with { type: 'json' }

let vite, path, lessons, items
before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  path = await vite.ssrLoadModule('/src/features/beginner/progress.ts')
  ;({ lessons, items } = await vite.ssrLoadModule('/src/features/beginner/lessons.ts'))
})
after(async () => { await vite?.close() })

test('each exercise has a valid answer and translated Vietnamese text', () => {
  const translated = value => {
    if (/[À-ỹ]/u.test(value) && /[a-z]/i.test(value)) assert.ok(beginner[value] || general[value], value)
  }
  assert.equal(lessons.length, 7)
  for (const lesson of lessons) {
    translated(lesson.title)
    translated(lesson.guide)
    for (const q of lesson.questions) {
      assert.ok(q.options[q.answer])
      assert.equal(new Set(q.options).size, q.options.length)
      if (q.pictures) assert.equal(q.pictures[q.answer].reading, q.cue)
      for (const text of [q.task, q.hint, ...q.options]) translated(text)
    }
  }
  for (const item of Object.values(items)) {
    translated(item.meaning)
    translated(item.translation)
  }
  for (const [key, value] of Object.entries(beginner)) {
    const params = text => (text.match(/\{\d+\}/g) ?? []).sort()
    assert.deepEqual(params(key), params(value), key)
  }
})

test('retries count one mistake, and skipping ahead keeps the earlier lessons available', () => {
  const state = path.restoreProgress(null)
  state.active = 6
  const current = state.stages[6]
  current.step = 0
  assert.equal(path.recordAnswer(state, -1), false)
  assert.deepEqual(current.missed, [])
  for (const question of lessons[6].questions) {
    const wrong = (question.answer + 1) % question.options.length
    path.recordAnswer(state, wrong)
    path.recordAnswer(state, wrong)
    assert.equal(path.recordAnswer(state, question.answer), true)
  }
  assert.deepEqual(current.missed, [0,1,2,3,4])
  assert.equal(current.completed, true)
  assert.equal(path.nextLesson(state), 0)
  assert.deepEqual(path.restoreProgress(JSON.stringify(state)), state)
})

test('invalid bookmarks cannot select nonexistent exercises', () => {
  const empty = path.restoreProgress(null)
  assert.deepEqual(path.restoreProgress('{'), empty)
  assert.deepEqual(path.restoreProgress('{"active":99,"stages":[{"step":200,"missed":[2,4]}]}'), empty)
})

test('progress stays separate by account even with unavailable storage', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('blocked') } })
  try {
    const state = path.loadProgress('a')
    state.active = 2
    assert.equal(path.saveProgress('a', state), false)
    assert.equal(path.loadProgress('a').active, 2)
    assert.equal(path.loadProgress('b').active, 0)
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  }
})
