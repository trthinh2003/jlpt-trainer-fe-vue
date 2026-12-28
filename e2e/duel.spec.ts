import { expect, test } from '@playwright/test'
import { mockApi, signIn } from './api'

const room = {
  code: 'ABC234', level: 5, phase: 'waiting', sequence: 1, remainingMs: 300000, ready: false,
  opponentJoined: false, opponentReady: false, health: [100, 100], combo: 0, turns: 0, lastRight: null, question: null,
  answers: null as unknown,
}

test('lists the own answers after a duel and adds missed words to review', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('kotoba.stage.v1', '2d'))
  await signIn(page)
  const answer = { meaning: 'Mèo', choice: 'Mèo', right: true, special: false, responseMs: 900, reviewVocabId: null }
  const added: unknown[] = []
  let created: unknown
  await mockApi(page, {
    'POST /duels': request => request.postDataJSON().action === 'create'
      ? (created = request.postDataJSON(), { body: { ...room, phase: 'playing', limitSeconds: null, remainingMs: null, opponentJoined: true, turns: 1, lastRight: false, health: [80, 100],
          question: { id: 'q2', prompt: '猫', choices: ['Mèo', 'Chó', 'Hoa', 'Mưa'] } } })
      : { body: { ...room, phase: 'won', sequence: 2, remainingMs: 0, opponentJoined: true, turns: 2, combo: 1, lastRight: true, health: [80, 0],
          answers: [{ ...answer, prompt: '犬', meaning: 'Chó', right: false, reviewVocabId: 'dog' }, { ...answer, prompt: '猫' }] } },
    'POST /reviewcards/batch': (request) => {
      added.push(request.postDataJSON())
      return { body: { addedIds: ['dog'], alreadyAddedIds: [], missingIds: [] } }
    },
  })
  await page.goto('/battle/friends')
  await page.getByRole('button', { name: 'Tạo phòng N5' }).click()
  await expect(page.getByLabel('Kết quả trận đấu')).toHaveCount(0)
  expect(created).toEqual({ action: 'create', level: 5, limitSeconds: null })
  await expect(page.getByRole('img', { name: 'Không tính giờ' })).toBeVisible()
  await page.getByRole('button', { name: 'Mèo' }).click()

  const summary = page.getByLabel('Kết quả trận đấu')
  await expect(page.getByText('Bạn thắng!')).toBeVisible()
  await expect(summary.getByText('1/2')).toBeVisible()
  await expect(summary.getByRole('listitem')).toHaveText(/犬.*Chó.*Bạn chọn Mèo/)
  await summary.getByLabel('Chọn ôn 犬').check()
  await summary.getByRole('button', { name: 'Thêm vào bộ ôn (1)' }).click()
  await expect(summary.getByText('Đã thêm')).toBeVisible()
  expect(added).toHaveLength(1)
  await page.getByRole('button', { name: 'Tạo ảnh kết quả' }).click()
  await expect(page.getByRole('img', { name: 'Ảnh kết quả vừa tạo' })).toBeVisible({ timeout: 15_000 })
})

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
