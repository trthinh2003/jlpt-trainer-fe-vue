import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import { createServer } from 'vite'

let vite, http, session, authApi
const storage = new Map()
const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
const sessionModule = '/src/features/auth/store/session.ts'

before(async () => {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key),
    },
  })

  vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  http = await vite.ssrLoadModule('/src/shared/api/http.ts')
  session = await vite.ssrLoadModule(sessionModule)
  authApi = (await vite.ssrLoadModule('/src/features/auth/api/auth.api.ts')).authApi
})

beforeEach(() => {
  session.clearSession()
  configureSession()
})

after(async () => {
  await vite?.close()
  if (originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage)
  else delete globalThis.localStorage
})

function waitForAbort(signal) {
  return new Promise((_, reject) => {
    if (signal.aborted) reject(signal.reason)
    else signal.addEventListener('abort', () => reject(signal.reason), { once: true })
  })
}

function signIn(userId) {
  session.setSession({ userId, email: 'test@example.invalid', displayName: 'Test' })
}
const signedIn = (from = session) => from.currentAccount()?.userId ?? null

function configureSession(onUnauthorized = () => {}) {
  http.configureHttpSession({
    current: session.currentAccount,
    onUnauthorized: () => {
      session.clearSession()
      onUnauthorized()
    },
  })
}

test('restores a stored session after reloading the module', async () => {
  signIn('persisted')
  const reloaded = await vite.ssrLoadModule(`${sessionModule}?reload`)
  assert.equal(signedIn(reloaded), 'persisted')
})

test('starts, signs in and signs out when browser storage is blocked', async () => {
  const availableStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() { throw new DOMException('Storage blocked', 'SecurityError') },
  })
  try {
    const blockedSession = await vite.ssrLoadModule(`${sessionModule}?blocked`)
    assert.equal(blockedSession.isAuthenticated.value, false)
    blockedSession.setSession({ userId: 'user', email: 'test@example.invalid', displayName: 'Test' })
    assert.equal(signedIn(blockedSession), 'user')
    blockedSession.clearSession()
    assert.equal(blockedSession.isAuthenticated.value, false)
  } finally {
    Object.defineProperty(globalThis, 'localStorage', availableStorage)
  }
})

test('times out while waiting for the response body', async t => {
  t.mock.method(globalThis, 'fetch', async (_url, { signal }) => {
    const response = new Response('{}')
    t.mock.method(response, 'json', () => waitForAbort(signal))
    return response
  })

  await assert.rejects(http.request('/vocabs', { timeoutMs: 20 }), { name: 'ApiError', kind: 'timeout' })
})

test('distinguishes cancellation from network errors', async t => {
  const controller = new AbortController()
  const mockedFetch = t.mock.method(globalThis, 'fetch', (_url, { signal }) => waitForAbort(signal))
  const pending = http.request('/vocabs', { signal: controller.signal })
  controller.abort()

  await assert.rejects(pending, { name: 'ApiError', kind: 'aborted' })
  mockedFetch.mock.mockImplementation(async () => { throw new TypeError('offline') })
  await assert.rejects(http.request('/vocabs'), { name: 'ApiError', kind: 'network' })
})

test('skips dispatch when the caller already cancelled', async t => {
  const controller = new AbortController()
  controller.abort()
  const mockedFetch = t.mock.method(globalThis, 'fetch')

  await assert.rejects(http.request('/vocabs', { signal: controller.signal }), { kind: 'aborted' })
  assert.equal(mockedFetch.mock.callCount(), 0)
})

test('keeps a new session when a request of the old one receives 401', async t => {
  let respond
  let redirects = 0
  const response = new Promise(resolve => { respond = resolve })
  t.mock.method(globalThis, 'fetch', (_url, { headers }) => {
    assert.equal(headers.get('X-Account-Id'), 'same-user')
    assert.equal(headers.has('Authorization'), false)
    return response
  })
  configureSession(() => { redirects++ })
  signIn('same-user')
  const pending = http.request('/vocabs')
  signIn('same-user')
  respond(new Response(null, { status: 401 }))

  await assert.rejects(pending, { kind: 'http', status: 401 })
  assert.equal(signedIn(), 'same-user')
  assert.equal(redirects, 0)
})

test('preserves the session on login failure and clears it on a protected 401', async t => {
  let redirects = 0
  t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 401 }))
  configureSession(() => { redirects++ })
  signIn('current')

  await assert.rejects(authApi.login({ email: 'test@example.invalid', password: 'wrong' }), { status: 401 })
  assert.equal(signedIn(), 'current')
  assert.equal(redirects, 0)

  await assert.rejects(http.request('/auth/me'), { status: 401 })
  assert.equal(signedIn(), null)
  assert.equal(redirects, 1)
})

test('uploads with progress keep the account, messages, cancellation and timeout', { timeout: 10_000 }, async t => {
  const uploads = []
  globalThis.XMLHttpRequest = class {
    upload = {}
    headers = new Headers()
    constructor() { uploads.push(this) }
    open(...target) { this.target = target }
    setRequestHeader(name, value) { this.headers.set(name, value) }
    send(body) { this.body = body }
    abort() { this.aborted = true; this.onabort() }
  }
  t.after(() => { delete globalThis.XMLHttpRequest })
  t.mock.method(globalThis, 'fetch', () => assert.fail('sent without progress'))
  signIn('uploader')
  const shares = []
  const body = new FormData()
  const send = options => http.request('/video-lessons', { method: 'POST', body, onProgress: share => shares.push(share), ...options })

  const saved = send()
  const [upload] = uploads
  assert.deepEqual(upload.target, ['POST', '/api/video-lessons'])
  assert.equal(upload.headers.get('X-Account-Id'), 'uploader')
  assert.equal(upload.headers.has('Content-Type'), false)
  assert.equal(upload.body, body)
  upload.upload.onprogress({ loaded: 5, total: 20 })
  upload.upload.onprogress({ loaded: 20, total: 20 })
  Object.assign(upload, { status: 201, responseText: '"lesson-1"' }).onload()
  assert.equal(await saved, 'lesson-1')
  assert.deepEqual(shares, [0.25, 1])

  const rejected = send()
  Object.assign(uploads[1], { status: 409, responseText: '{"error":"Bài này đã có."}' }).onload()
  await assert.rejects(rejected, { status: 409, message: 'Bài này đã có.' })

  const lost = send()
  uploads[2].onerror()
  await assert.rejects(lost, { kind: 'network' })

  const controller = new AbortController()
  const cancelled = send({ signal: controller.signal })
  controller.abort()
  await assert.rejects(cancelled, { kind: 'aborted' })
  await assert.rejects(send({ timeoutMs: 20 }), { kind: 'timeout' })
  assert.deepEqual(uploads.map(item => Boolean(item.aborted)), [false, false, false, true, true])
})
