import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'

let vite, newId, lastStudyDays, studyStreak

before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  newId = (await vite.ssrLoadModule('/src/shared/uuid.ts')).newId
  ;({ lastStudyDays, studyStreak } = await vite.ssrLoadModule('/src/features/dashboard/studyDays.ts'))
})
after(async () => { await vite?.close() })

test('creates version 4 ids when randomUUID is missing on plain HTTP', t => {
  t.mock.getter(globalThis, 'crypto', () => ({ getRandomValues: array => array.fill(0xff) }))
  assert.equal(newId(), 'ffffffff-ffff-4fff-bfff-ffffffffffff')
})

test('creates different ids', () => {
  assert.notEqual(newId(), newId())
})

test('starts a study day at midnight in Vietnam', () => {
  assert.deepEqual(lastStudyDays(new Date('2026-12-31T16:59:59.999Z'), 2), ['2026-12-30', '2026-12-31'])
  assert.deepEqual(lastStudyDays(new Date('2026-12-31T17:00:00Z'), 2), ['2026-12-31', '2027-01-01'])
  assert.equal(lastStudyDays(new Date('2026-03-01T00:00:00Z'), 84).length, 84)
})

test('counts days in a row, and keeps the streak open until today is over', () => {
  const days = lastStudyDays(new Date('2027-01-02T05:00:00Z'), 10)
  const streak = (...studied) => studyStreak(days, new Set(studied))
  assert.deepEqual(streak(), { current: 0, best: 0, studiedToday: false })
  assert.deepEqual(streak('2027-01-02'), { current: 1, best: 1, studiedToday: true })
  // Crosses the new year.
  assert.deepEqual(streak('2026-12-31', '2027-01-01', '2027-01-02'), { current: 3, best: 3, studiedToday: true })
  assert.deepEqual(streak('2026-12-31', '2027-01-01'), { current: 2, best: 2, studiedToday: false })
  // Missing the whole of yesterday ends it.
  assert.deepEqual(streak('2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31'), { current: 0, best: 4, studiedToday: false })
  assert.deepEqual(streak('2026-12-28', '2026-12-29', '2027-01-02'), { current: 1, best: 2, studiedToday: true })
})
