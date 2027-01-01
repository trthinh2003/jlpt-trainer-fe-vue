import assert from 'node:assert/strict'
import { after, afterEach, before, test } from 'node:test'
import { createServer } from 'vite'

let vite, path, sync, session, server
const realFetch = globalThis.fetch
before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  path = await vite.ssrLoadModule('/src/features/path/progress.ts')
  sync = await vite.ssrLoadModule('/src/features/path/sync.ts')
  session = await vite.ssrLoadModule('/src/features/auth/store/session.ts')
  const http = await vite.ssrLoadModule('/src/shared/api/http.ts')
  http.configureHttpSession({ current: session.currentAccount, onUnauthorized: () => { server.kicked = true } })
})
afterEach(() => { globalThis.fetch = realFetch; delete globalThis.localStorage })
after(async () => { await vite?.close() })

const signIn = (userId) => session.setSession({ userId, email: '', displayName: '' })
const lesson = (step, more = {}) => ({ ...path.newLesson(), step, ...more })

/** An account that merges like the real one. */
function start() {
  server = { paths: {}, calls: [], reply: undefined }
  globalThis.fetch = async (url, { method = 'GET', headers, body }) => {
    const level = url.split('/').pop()
    server.calls.push(`${headers.get('X-Account-Id')} ${method} ${level}`)
    const status = await server.reply?.(method, level)
    if (status) return new Response(null, { status })
    if (method === 'GET') return Response.json(Object.values(server.paths).reverse())
    const { active, lessons } = JSON.parse(body)
    const kept = new Map(server.paths[`n${level}`]?.lessons.map(({ id, ...state }) => [id, state]))
    for (const { id, ...state } of lessons) kept.set(id, path.mergeLesson(state, kept.get(id)))
    delete server.paths[`n${level}`]
    server.paths[`n${level}`] = { level: Number(level), active, lessons: [...kept].map(([id, state]) => ({ id, ...state })) }
    return new Response(null, { status: 204 })
  }
}
function newDevice() {
  const saved = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true, writable: true,
    value: { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value), removeItem: key => saved.delete(key) },
  })
}
function study(level, userId, id, state) {
  const progress = path.loadProgress(level, userId)
  path.rememberLevel(level, userId)
  progress.active = id
  progress.lessons[id] = state
  path.saveProgress(level, userId, progress)
}
const pull = { pull: true }

test('what a browser had before syncing goes up once, and another device carries on from it', async () => {
  newDevice(); signIn('a'); start()
  study('n4', 'a', 'potential', lesson(3, { missed: [1] }))
  study('n5', 'a', 'k', lesson(2))
  study('n5', 'a', 's', lesson(5))
  await sync.syncProgress('a', pull)
  assert.deepEqual(server.calls, ['a GET path-progress', 'a PUT 4', 'a PUT 5'])
  await sync.syncProgress('a')
  assert.equal(server.calls.length, 3)

  newDevice(); signIn('a')
  await sync.firstSync('a')
  await sync.syncProgress('a', pull)
  assert.equal(path.currentLevel('a'), 'n5')
  assert.deepEqual(path.loadProgress('n5', 'a'), { active: 's', lessons: { k: lesson(2), s: lesson(5) } })
  assert.deepEqual(path.loadProgress('n4', 'a').lessons.potential, lesson(3, { missed: [1] }))
  assert.equal(server.calls.filter(call => call.includes('PUT')).length, 2)
})

test('a level opened on another device is followed once, and a level chosen here stays', async () => {
  newDevice(); signIn('b'); start()
  study('n5', 'b', 'k', lesson(1))
  await sync.syncProgress('b', pull)
  server.paths.n3 = { level: 3, active: 'while', lessons: [{ id: 'while', ...lesson(1) }] }
  await sync.syncProgress('b', pull)
  assert.equal(path.currentLevel('b'), 'n3')
  path.rememberLevel('n5', 'b')
  await sync.syncProgress('b', pull)
  assert.equal(path.currentLevel('b'), 'n5')
})

test('a failed send keeps everything here and goes out with the next answer', async () => {
  newDevice(); signIn('c'); start()
  const { failed } = sync.progressSync
  server.reply = method => method === 'PUT' ? 503 : undefined
  study('n5', 'c', 'k', lesson(1))
  await sync.syncProgress('c', pull)
  assert.equal(failed.value, true)
  server.reply = undefined
  study('n5', 'c', 'k', lesson(2))
  await sync.syncProgress('c')
  assert.equal(failed.value, false)
  assert.equal(server.paths.n5.lessons[0].step, 2)

  server.reply = () => 401
  study('n5', 'c', 'k', lesson(3))
  await sync.syncProgress('c')
  assert.deepEqual([failed.value, server.kicked], [true, undefined])
  await sync.syncProgress('c', { quiet: false })
  assert.equal(server.kicked, true)
})

test('trying again after a failed load asks the account, even with nothing to send', async () => {
  newDevice(); signIn('g'); start()
  const { failed } = sync.progressSync
  await sync.syncProgress('g', pull)
  server.reply = () => 503
  await sync.syncProgress('g', pull)
  await sync.syncProgress('g')
  assert.equal(failed.value, true)
  assert.equal(server.calls.length, 3)
  server.reply = undefined
  server.paths.n5 = { level: 5, active: 'k', lessons: [{ id: 'k', ...lesson(3) }] }
  await sync.syncProgress('g')
  assert.equal(failed.value, false)
  assert.equal(path.loadProgress('n5', 'g').lessons.k.step, 3)
  await sync.syncProgress('g')
  assert.equal(server.calls.length, 4)
})

test('answers given while a request runs share the next one', async () => {
  newDevice(); signIn('d'); start()
  let release
  study('n5', 'd', 'k', lesson(0))
  await sync.syncProgress('d', pull)
  server.calls = []
  server.reply = () => new Promise(resolve => { release = resolve })
  study('n5', 'd', 'k', lesson(1))
  const first = sync.syncProgress('d')
  for (let step = 2; step < 6; step++) {
    study('n5', 'd', 'k', lesson(step))
    void sync.syncProgress('d')
  }
  server.reply = undefined
  release()
  await first
  assert.deepEqual(server.calls, ['d PUT 5', 'd PUT 5'])
  assert.equal(server.paths.n5.lessons[0].step, 5)
})

test('progress never goes to the account that signed in meanwhile', async () => {
  newDevice(); signIn('e'); start()
  study('n5', 'e', 'k', lesson(4))
  server.reply = () => { signIn('f') }
  await sync.syncProgress('e', pull)
  await sync.syncProgress('e')
  assert.deepEqual(server.calls, ['e GET path-progress'])
  assert.deepEqual(server.paths, {})
})

test('what a guest tried moves into the account once and never undoes what it has', async () => {
  newDevice(); start()
  study('n5', 'guest', 'vowels', lesson(4, { completed: true }))
  path.adoptGuestPath('a')
  signIn('a')
  await sync.syncProgress('a', pull)
  assert.deepEqual(server.calls, ['a GET path-progress', 'a PUT 5'])
  assert.equal(path.loadProgress('n5', 'a').lessons.vowels.completed, true)
  assert.deepEqual(path.loadProgress('n5', 'guest').lessons, {})

  study('n5', 'guest', 'vowels', lesson(1))
  path.adoptGuestPath('a')
  assert.equal(path.loadProgress('n5', 'a').lessons.vowels.step, 4)
  path.adoptGuestPath('b')
  assert.deepEqual(path.loadProgress('n5', 'b').lessons, {})
})
