import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'
import { effectScope } from 'vue'

let vite, useRequest, ApiError, language

before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  ;({ useRequest } = await vite.ssrLoadModule('/src/shared/api/useRequest.ts'))
  ;({ ApiError } = await vite.ssrLoadModule('/src/shared/api/http.ts'))
  ;({ language } = await vite.ssrLoadModule('/src/shared/i18n/index.ts'))
})

after(async () => { await vite?.close() })

function setup(t) {
  const scope = effectScope()
  t.after(() => scope.stop())
  const calls = []
  const send = signal => new Promise((resolve, reject) => calls.push({ signal, resolve, reject }))
  return { scope, calls, send, request: scope.run(() => useRequest()) }
}

test('reports loading until the reply has been handled', async t => {
  const { request, calls, send } = setup(t)
  const replies = []
  const running = request.run(send, data => { replies.push([data, request.loading]) })
  assert.equal(request.loading, true)
  calls[0].resolve('page')
  await running
  assert.deepEqual(replies, [['page', true]])
  assert.equal(request.loading, false)
  assert.equal(request.error, '')
})

test('a newer request cancels the older one and keeps loading', async t => {
  for (const settle of ['resolve', 'reject']) {
    const { request, calls, send } = setup(t)
    const replies = []
    const failures = []
    const old = request.run(send, data => replies.push(data), cause => failures.push(cause))
    const latest = request.run(send, data => replies.push(data))
    assert.equal(calls[0].signal.aborted, true)
    calls[0][settle](new Error('old'))
    await old
    assert.equal(request.loading, true)
    assert.equal(request.error, '')
    calls[1].resolve('new')
    await latest
    assert.deepEqual([replies, failures], [['new'], []])
    assert.equal(request.loading, false)
  }
})

test('stops quietly when the page is left', async t => {
  for (const settle of ['resolve', 'reject']) {
    const { request, scope, calls, send } = setup(t)
    const running = request.run(send, () => assert.fail('handled a reply after leaving'), () => assert.fail('reported a failure after leaving'))
    scope.stop()
    assert.equal(calls[0].signal.aborted, true)
    calls[0][settle](new Error('late'))
    await running
    assert.equal(request.error, '')
  }
})

test('shows the failure, lets the page replace it and clears it on retry', async t => {
  const { request, calls, send } = setup(t)
  const cause = new ApiError(403, 'Bị từ chối.')
  let running = request.run(send, () => {})
  calls[0].reject(cause)
  await running
  assert.equal(request.error, 'Bị từ chối.')
  assert.equal(request.loading, false)

  running = request.run(send, () => {}, received => {
    assert.equal(received, cause)
    request.error = 'Chỉ quản lý kho mới gỡ được.'
  })
  assert.equal(request.error, '')
  calls[1].reject(cause)
  await running
  assert.equal(request.error, 'Chỉ quản lý kho mới gỡ được.')
})

test('keeps loading while the reply asks for another page', async t => {
  const { request, calls, send } = setup(t)
  const pages = []
  const load = page => request.run(send, last => page > last ? load(last) : pages.push(page))
  const running = load(3)
  calls[0].resolve(2)
  await new Promise(setImmediate)
  assert.equal(request.loading, true)
  calls[1].resolve(2)
  await running
  assert.deepEqual(pages, [2])
  assert.equal(request.loading, false)
})

test('the message follows the interface language', async t => {
  t.after(() => { language.value = 'vi' })
  const { request, calls, send } = setup(t)
  const running = request.run(send, () => {})
  calls[0].reject(new Error('network'))
  await running
  const vietnamese = request.error
  language.value = 'en'
  assert.notEqual(request.error, vietnamese)
  assert.match(request.error, /^[\x20-\x7e’]+$/)
})

test('cancel drops the running request and its message', async t => {
  const { request, calls, send } = setup(t)
  const running = request.run(send, () => assert.fail('handled a cancelled reply'))
  request.cancel()
  assert.equal(calls[0].signal.aborted, true)
  assert.equal(request.loading, false)
  calls[0].resolve('late')
  await running

  request.error = 'Chọn một file.'
  request.cancel()
  assert.equal(request.error, '')
})

test('one failure stops the requests sent with it', async t => {
  const { request, calls, send } = setup(t)
  const running = request.run(signal => Promise.all([send(signal), send(signal)]), () => {})
  calls[0].reject(new ApiError(500, 'Máy chủ đang bận.'))
  await running
  assert.equal(calls[1].signal.aborted, true)
  assert.equal(request.error, 'Máy chủ đang bận.')
  assert.equal(request.loading, false)
})
