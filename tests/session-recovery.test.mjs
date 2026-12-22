import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import { createServer } from 'vite'

let vite, session, recoverFromStaleChunk, shouldAutoSubmit
const originals = ['localStorage', 'sessionStorage'].map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)])
const local = new Map()
const tab = new Map()
const asStorage = map => ({
  getItem: key => map.get(key) ?? null,
  setItem: (key, value) => map.set(key, value),
  removeItem: key => map.delete(key),
})
const account = (userId, token) => ({ userId, token, email: 'test@example.invalid', displayName: 'Test' })

before(async () => {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: asStorage(local) })
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value: asStorage(tab) })
  vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  session = await vite.ssrLoadModule('/src/features/auth/store/session.ts')
  recoverFromStaleChunk = (await vite.ssrLoadModule('/src/app/chunkRecovery.ts')).recoverFromStaleChunk
  shouldAutoSubmit = (await vite.ssrLoadModule('/src/features/mock-test/autoSubmit.ts')).shouldAutoSubmit
})

beforeEach(() => {
  session.clearSession()
  local.clear()
  tab.clear()
})

after(async () => {
  await vite?.close()
  for (const [name, descriptor] of originals) {
    if (descriptor) Object.defineProperty(globalThis, name, descriptor)
    else delete globalThis[name]
  }
})

function saveFromAnotherTab(user) {
  local.set('jlpt_token', user.token)
  local.set('jlpt_user', JSON.stringify(user))
  return { key: 'jlpt_user', newValue: JSON.stringify(user) }
}

test('an expired tab keeps the newer session saved by another tab', () => {
  session.setSession(account('user', 'old'))
  saveFromAnotherTab(account('user', 'new'))
  session.clearSession()
  assert.equal(session.getToken(), null)
  assert.equal(local.get('jlpt_token'), 'new')
  assert.ok(local.has('jlpt_user'))
})

test('signing out removes the session saved by this tab', () => {
  session.setSession(account('user', 'token'))
  session.clearSession()
  assert.equal(local.size, 0)
})

test('a tab follows a renewed token, an account switch and a sign-out', () => {
  session.setSession(account('user', 'old'))
  assert.equal(session.applyStoredSession({ key: 'jlpt_token', newValue: 'new' }), undefined)
  assert.equal(session.getToken(), 'old')

  assert.equal(session.applyStoredSession(saveFromAnotherTab(account('user', 'new'))), undefined)
  assert.equal(session.getToken(), 'new')
  assert.equal(session.applyStoredSession(saveFromAnotherTab(account('other', 'other-token'))), 'switched')
  assert.equal(session.applyStoredSession({ key: 'jlpt_user', newValue: null }), 'signed-out')
  assert.equal(session.getToken(), null)
})

test('clearing all browser storage signs the tab out', () => {
  session.setSession(account('user', 'token'))
  assert.equal(session.applyStoredSession({ key: null, newValue: null }), 'signed-out')
})

test('a missing chunk reloads the target page once', () => {
  const opened = []
  const missing = new TypeError('Failed to fetch dynamically imported module: /assets/ReviewPage-old.js')
  const open = url => opened.push(url)
  assert.equal(recoverFromStaleChunk(missing, '/review', open), true)
  assert.equal(recoverFromStaleChunk(missing, '/review', open), false)
  assert.equal(recoverFromStaleChunk(new Error('render failed'), '/review', open), false)
  assert.deepEqual(opened, ['/review'])
})

test('an attempt is submitted in its last seconds only when something was answered', () => {
  assert.equal(shouldAutoSubmit(4, 1), false)
  assert.equal(shouldAutoSubmit(3, 1), true)
  assert.equal(shouldAutoSubmit(1, 1), true)
  assert.equal(shouldAutoSubmit(0, 1), false)
  assert.equal(shouldAutoSubmit(3, 0), false)
})
