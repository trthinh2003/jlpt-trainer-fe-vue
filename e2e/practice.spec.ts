import { expect, test } from '@playwright/test'
import { account, inTurn, mockApi, signIn } from './api'

const busy = { status: 500, body: { error: 'Máy chủ đang bận.' } }
const question = { word: '猫', reading: 'ねこ', choices: ['con mèo', 'con chó', 'con cá', 'con chim'] }
const summary = { cardType: 0, level: 5, totalQuestions: 3, correctAnswers: 0, scorePercentage: 0, takenAt: '2026-12-22T00:00:00Z' }

function attempt(id = 'attempt-1') {
  const now = Date.now()
  return {
    id, cardType: 0, level: 5, resultId: null as string | null, questions: [question],
    serverTime: new Date(now).toISOString(), expiresAt: new Date(now + 900_000).toISOString(),
  }
}

test.beforeEach(async ({ page }) => signIn(page))

test('retries the quiz history and a quiz that could not start', async ({ page }) => {
  let online = false
  const unexpected = await mockApi(page, {
    'GET /mocktests/history': (request) => {
      if (!online) return busy
      const number = Number(new URL(request.url()).searchParams.get('pageNumber'))
      return { body: { items: [{ ...summary, id: `result-${number}`, correctAnswers: number }], totalCount: 11, pageNumber: number, pageSize: 10, totalPages: 2 } }
    },
    'POST /mocktests/attempts': inTurn({ status: 409, body: { error: 'Kho chưa đủ câu.' } }, { body: attempt() }),
    'GET /mocktests/attempts/attempt-1': inTurn(busy, { body: attempt() }),
  })
  await page.goto('/mock-tests')
  await expect(page.getByRole('alert')).toHaveText('Máy chủ đang bận.')
  online = true
  await page.getByRole('button', { name: 'Thử lại' }).click()
  await expect(page.getByText('1 / 3 câu đúng')).toBeVisible()
  await page.getByRole('button', { name: 'Sau' }).click()
  await expect(page.getByText('2 / 3 câu đúng')).toBeVisible()

  await page.getByRole('button', { name: 'Bắt đầu' }).click()
  await expect(page.getByRole('alert')).toHaveText('Kho chưa đủ câu.')
  await page.getByRole('button', { name: 'Bắt đầu' }).click()
  await expect(page.getByRole('alert')).toHaveText('Máy chủ đang bận.')
  await page.getByRole('button', { name: 'Tải lại đề' }).click()
  await expect(page.getByLabel('con mèo')).toBeVisible()
  expect(unexpected).toEqual([])
})

test('sends the same answers again when the reply was lost', async ({ page }) => {
  let submitted = false
  const sent: unknown[] = []
  await mockApi(page, {
    'GET /mocktests/attempts/attempt-1': () => ({ body: { ...attempt(), resultId: submitted ? 'result-1' : null } }),
    'POST /mocktests/attempts/attempt-1/submit': (request) => {
      sent.push(request.postDataJSON())
      submitted = sent.length > 1
      return submitted ? { status: 409, body: { error: 'Bài đã nộp.' } } : busy
    },
    'GET /mocktests/result-1': () => ({ body: { ...summary, id: 'result-1', questions: null } }),
  })
  await page.goto('/mock-tests/attempts/attempt-1')
  await page.getByLabel('con mèo').check()
  await page.getByRole('button', { name: 'Nộp bài' }).click()
  await page.getByRole('button', { name: 'Xác nhận nộp' }).click()
  await expect(page.getByRole('alert')).toHaveText('Máy chủ đang bận.')
  await expect(page.getByLabel('con mèo')).toBeDisabled()
  await page.getByRole('button', { name: 'Gửi lại' }).click()
  await expect(page).toHaveURL(/\/mock-tests\/results\/result-1$/)
  expect(sent).toEqual([{ selectedChoices: [0] }, { selectedChoices: [0] }])
})

test('closes a quiz the server says is over', async ({ page }) => {
  await mockApi(page, {
    'GET /mocktests/attempts/attempt-1': () => ({ body: attempt() }),
    'POST /mocktests/attempts/attempt-1/submit': inTurn({ status: 400, body: { error: 'Câu trả lời không hợp lệ.' } }, { status: 410, body: { error: 'Bài đã hết giờ.' } }),
  })
  await page.goto('/mock-tests/attempts/attempt-1')
  await page.getByLabel('con mèo').check()
  await page.getByRole('button', { name: 'Nộp bài' }).click()
  await page.getByRole('button', { name: 'Xác nhận nộp' }).click()
  await expect(page.getByRole('alert')).toHaveText('Câu trả lời không hợp lệ.')
  await expect(page.getByRole('button', { name: 'Gửi lại' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Xác nhận nộp' }).click()
  await expect(page.getByRole('alert')).toHaveText('Bài đã hết giờ.')
  await expect(page.getByText('Phiên làm bài đã hết thời gian.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Chọn bài luyện mới' })).toBeVisible()
})

test('downloads a result and adds the missed words', async ({ page }) => {
  const questions = ['vocab-1', 'vocab-2', 'vocab-3'].map((reviewReferenceId) => ({
    ...question, selectedChoiceIndex: 1, correctChoiceIndex: 0, reviewReferenceId,
  }))
  const replies = [busy, { body: 'card-1' }, { status: 409 }, { status: 404 }]
  const added: string[] = []
  const unexpected = await mockApi(page, {
    'GET /mocktests/result-1': inTurn(busy, { body: { ...summary, id: 'result-1', questions } }),
    'GET /mocktests/result-1/pdf': inTurn(busy, { body: 'pdf' }),
    'POST /reviewcards': (request) => { added.push(request.postDataJSON().referenceId); return replies.shift()! },
  })
  await page.goto('/mock-tests/results/result-1')
  await expect(page.getByRole('alert')).toHaveText('Máy chủ đang bận.')
  await page.getByRole('button', { name: 'Thử lại' }).click()

  await page.getByRole('button', { name: 'Tải PDF' }).click()
  await expect(page.getByRole('alert')).toHaveText('Máy chủ đang bận.')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Tải PDF' }).click()
  expect((await download).suggestedFilename()).toBe('mocktest_result_result-1.pdf')
  await expect(page.getByRole('alert')).toHaveCount(0)

  const add = page.getByRole('button', { name: 'Thêm vào bộ ôn' })
  await add.first().click()
  await expect(page.getByRole('alert')).toHaveText('Máy chủ đang bận.')
  await add.first().click()
  await expect(page.getByText('Đã có trong bộ ôn.')).toHaveCount(1)
  await add.first().click()
  await expect(page.getByText('Đã có trong bộ ôn.')).toHaveCount(2)
  await add.click()
  await expect(page.getByText('Mục này đã được gỡ khỏi kho.')).toBeVisible()
  expect(added).toEqual(['vocab-1', 'vocab-1', 'vocab-2', 'vocab-3'])
  expect(unexpected).toEqual([])
})

test('retries the progress page and its suggestions', async ({ page }) => {
  await page.addInitScript((id) => {
    localStorage.setItem(`jlpt_placement_plan:${id}`, JSON.stringify({ primary: { route: 'vocabs', level: 5 } }))
  }, account.userId)
  const unexpected = await mockApi(page, {
    'GET /dashboard/heatmap': () => ({ body: [] }),
    'GET /dashboard/progress': inTurn(busy, { body: { cardProgress: [], mockTestTrend: [] } }),
    'POST /dashboard/study-recommendations': inTurn(busy, { body: [{ id: 'vocab-1', prompt: '猫', reading: 'ねこ', meaning: 'mèo nhà' }] }),
  })
  await page.goto('/dashboard')
  await expect(page.getByRole('alert')).toHaveText('Máy chủ đang bận.')
  await page.getByRole('button', { name: 'Thử lại' }).click()
  await expect(page.getByRole('heading', { name: 'Học gì tiếp theo?' })).toBeVisible()
  await expect(page.getByRole('alert')).toHaveCount(0)
  await page.getByRole('button', { name: 'Tải lại gợi ý' }).click()
  await expect(page.getByText('mèo nhà')).toBeVisible()
  expect(unexpected).toEqual([])
})

test('keeps the account page usable when its sign-in methods fail to load', async ({ page }) => {
  await mockApi(page, {
    'GET /auth/external': () => ({ status: 500 }),
    'GET /auth/sign-in-methods': inTurn({ status: 500 }, { body: { hasPassword: true, providers: ['Google'] } }),
    'DELETE /auth/external/google': inTurn(busy, { status: 200 }),
  })
  await page.goto('/account/password')
  await expect(page.getByLabel('Mật khẩu hiện tại')).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Gỡ Google' }).click()
  await expect(page.getByRole('alert')).toHaveText('Máy chủ đang bận.')
  await page.getByRole('button', { name: 'Gỡ Google' }).click()
  await expect(page.getByRole('heading', { name: 'Đăng nhập nhanh' })).toHaveCount(0)
})

test('pages through the battle history', async ({ page }) => {
  let online = false
  const battle = (id: number) => ({
    id: `battle-${id}`, level: 5, dueOnly: false, startedAt: '2026-12-20T00:00:00Z', remainingMs: 0, phase: 'won', health: [5, 0], combo: 0, question: null, answers: [],
  })
  await mockApi(page, {
    'GET /battles': (request) => {
      if (!online) return busy
      return { body: new URL(request.url()).searchParams.get('page') === '1' ? Array.from({ length: 10 }, (_, index) => battle(index)) : [battle(10)] }
    },
  })
  await page.goto('/battle/climb')
  const history = page.locator('details').filter({ hasText: 'Lịch sử đấu N5–N3' })
  await history.locator('summary').click()
  await expect(history.getByRole('alert')).toHaveText('Máy chủ đang bận.')
  online = true
  await history.locator('summary').click()
  await history.locator('summary').click()
  const rows = history.getByRole('button', { name: /^N5/ })
  await expect(rows).toHaveCount(10)
  await expect(history.getByRole('alert')).toHaveCount(0)
  await history.getByRole('button', { name: 'Sau' }).click()
  await expect(rows).toHaveCount(1)
  await expect(history.getByRole('button', { name: 'Sau' })).toBeDisabled()
  await history.getByRole('button', { name: 'Trước' }).click()
  await expect(rows).toHaveCount(10)
})
