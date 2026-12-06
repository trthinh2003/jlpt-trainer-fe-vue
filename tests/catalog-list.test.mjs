import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'
import { effectScope, nextTick, ref } from 'vue'

let vite, useCatalogList

before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  const module = await vite.ssrLoadModule('/src/features/catalog/composables/useCatalogList.ts')
  useCatalogList = module.useCatalogList
})

after(async () => { await vite?.close() })

function pagedResult(pageNumber, totalPages, item) {
  return { pageNumber, totalPages, items: [item] }
}

test('sends only the final search and goes back to page one', async t => {
  const scope = effectScope()
  t.after(() => scope.stop())
  const fetchPage = t.mock.fn(async ({ page }) => pagedResult(page, 3, 'result'))
  const list = scope.run(() => useCatalogList(ref(''), fetchPage))
  list.page.value = 2
  await nextTick()

  list.searchInput.value = 'た'
  await nextTick()
  list.searchInput.value = ' たべる '
  await nextTick()
  assert.equal(list.canSelectPage.value, false)
  assert.equal(fetchPage.mock.callCount(), 2)
  await delay(300)
  assert.equal(fetchPage.mock.callCount(), 3)
  assert.deepEqual(fetchPage.mock.calls[2].arguments[0], { level: '', page: 1, search: 'たべる' })
  assert.equal(list.canSelectPage.value, true)
})

test('aborts the obsolete request when the level changes and ignores its response', async t => {
  const scope = effectScope()
  t.after(() => scope.stop())
  const level = ref(5)
  const requests = []
  const list = scope.run(() => useCatalogList(level, (filters, signal) =>
    new Promise(resolve => requests.push({ filters, signal, resolve }))))

  level.value = 4
  await nextTick()
  assert.equal(requests[0].signal.aborted, true)
  assert.equal(requests[1].filters.level, 4)
  requests[1].resolve(pagedResult(1, 1, 'new level'))
  await nextTick()
  requests[0].resolve(pagedResult(1, 1, 'old level'))
  await nextTick()
  assert.deepEqual(list.result.value.items, ['new level'])

  void list.load()
  scope.stop()
  assert.equal(requests[2].signal.aborted, true)
})

test('reloads the last valid page when deletion empties the current page', async t => {
  const scope = effectScope()
  t.after(() => scope.stop())
  let lastPage = 3
  const fetchPage = t.mock.fn(async ({ page }) => pagedResult(page, lastPage, page))
  const list = scope.run(() => useCatalogList(ref(''), fetchPage))
  list.page.value = 3
  await nextTick()
  lastPage = 2
  await list.load()
  await nextTick()
  assert.deepEqual(fetchPage.mock.calls.map(call => call.arguments[0].page), [1, 3, 3, 2])
  assert.equal(list.page.value, 2)
  assert.equal(list.result.value.pageNumber, 2)
})
