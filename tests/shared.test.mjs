import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'

let vite, newId, lastStudyDays

before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  newId = (await vite.ssrLoadModule('/src/shared/uuid.ts')).newId
  lastStudyDays = (await vite.ssrLoadModule('/src/features/dashboard/studyDays.ts')).lastStudyDays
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
