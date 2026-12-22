import assert from 'node:assert/strict'
import { setImmediate as tick } from 'node:timers/promises'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'
import { effectScope } from 'vue'

let vite, useReviewSession

before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  useReviewSession = (await vite.ssrLoadModule('/src/features/review/composables/useReviewSession.ts')).useReviewSession
})
after(async () => { await vite?.close() })

const cards = ['a', 'b', 'c'].map(id => ({ reviewCardId: id }))

function start(t, getContent) {
  const scope = effectScope()
  t.after(() => scope.stop())
  const load = t.mock.fn(getContent)
  const session = scope.run(() => useReviewSession({
    getDue: async () => [...cards],
    getContent: load,
    submit: async () => ({ nextReviewDate: '2026-12-23T00:00:00Z' }),
  }))
  return { session, scope, requested: () => load.mock.calls.map(call => call.arguments[0].reviewCardId), load }
}

test('preloads one card and reuses it', async t => {
  const { session, requested } = start(t, async card => ({ prompt: card.reviewCardId }))
  await session.loadDueCards()
  await tick()
  assert.deepEqual(requested(), ['a', 'b'])
  await session.submitGrade(2)
  await tick()
  assert.equal(session.content.value.prompt, 'b')
  assert.deepEqual(requested(), ['a', 'b', 'c'])
})

test('requests a card again when its preload failed', async t => {
  let failures = 0
  const { session, requested } = start(t, async card => {
    if (card.reviewCardId === 'b' && failures++ === 0) throw new Error('offline')
    return { prompt: card.reviewCardId }
  })
  await session.loadDueCards()
  await tick()
  session.skipCard()
  await tick()
  assert.equal(session.contentError.value, '')
  assert.equal(session.content.value.prompt, 'b')
  assert.deepEqual(requested(), ['a', 'b', 'b', 'c'])
})

test('cancels the preload when the page closes', async t => {
  const { session, scope, load } = start(t, async card => card.reviewCardId === 'b' ? new Promise(() => {}) : { prompt: 'a' })
  await session.loadDueCards()
  await tick()
  scope.stop()
  assert.equal(load.mock.calls[1].arguments[1].aborted, true)
})
