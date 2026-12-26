import { expect, test } from '@playwright/test'
import { mockApi, signIn } from './api'

const room = {
  code: 'ABC234', level: 5, phase: 'waiting', sequence: 1, remainingMs: 300000, ready: false,
  opponentJoined: false, opponentReady: false, health: [100, 100], combo: 0, turns: 0, lastRight: null, question: null,
}

test('reopens the live duel connection after a long network drop', async ({ page }) => {
  test.setTimeout(60_000)
  let down = false
  let connections = 0
  let attemptsWhileDown = 0
  const handshakes = new Set<string>()
  await page.addInitScript(() => localStorage.setItem('kotoba.stage.v1', '2d'))
  await signIn(page)
  await mockApi(page, { 'POST /duels': () => down ? { status: 503 } : { body: room } })
  // Minimal SignalR long polling server.
  await page.route('**/api/duels/live**', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    if (down) {
      if (url.pathname.endsWith('/negotiate')) attemptsWhileDown += 1
      return route.fulfill({ status: 503 })
    }
    if (url.pathname.endsWith('/negotiate')) {
      connections += 1
      const id = String(connections)
      return route.fulfill({ json: { negotiateVersion: 1, connectionId: id, connectionToken: id,
        availableTransports: [{ transport: 'LongPolling', transferFormats: ['Text'] }] } })
    }
    const id = url.searchParams.get('id') ?? ''
    if (request.method() === 'POST') handshakes.add(id)
    if (request.method() !== 'GET') return route.fulfill({ status: 200 })
    await new Promise((resolve) => setTimeout(resolve, 200))
    if (down) return route.fulfill({ status: 503 })
    // The handshake is answered once. An empty reply is a poll that timed out.
    return route.fulfill({ contentType: 'text/plain', body: handshakes.delete(id) ? '{}\u001e' : '' })
  })

  await page.goto('/battle/friends')
  await page.getByRole('button', { name: 'Tạo phòng N5' }).click()
  const syncing = page.getByText('Đang đồng bộ qua API…')
  await expect(page.getByText(room.code)).toBeVisible()
  await expect(syncing).toBeHidden()
  expect(connections).toBe(1)

  down = true
  await expect(syncing).toBeVisible()
  // The client gives up after four reconnect attempts.
  await expect.poll(() => attemptsWhileDown, { timeout: 12000 }).toBe(4)
  await page.waitForTimeout(500)
  down = false
  await expect(syncing).toBeHidden()
  // Two more state polls must not open extra connections.
  await page.waitForTimeout(4000)
  await expect(syncing).toBeHidden()
  expect(connections).toBe(2)
})
