import { expect, test } from '@playwright/test'
import { account, mockApi, signIn } from './api'

const dueCard = {
  reviewCardId: 'card-1', cardType: 0, referenceId: 'vocab-1', repetitions: 0, nextReviewDate: '2026-12-01T00:00:00Z',
}
const vocab = {
  id: 'vocab-1', word: '犬', reading: 'いぬ', meaning: 'con chó', exampleSentence: null, exampleSentenceMeaning: null,
  level: 5, hasImage: false, createdAt: '2026-12-01T00:00:00Z',
}
const question = { word: '猫', reading: 'ねこ', choices: ['con mèo', 'con chó', 'con cá', 'con chim'] }

function attempt(seconds: number) {
  const now = Date.now()
  return {
    id: 'attempt-1', cardType: 0, level: 5, resultId: null, questions: [question],
    serverTime: new Date(now).toISOString(), expiresAt: new Date(now + seconds * 1000).toISOString(),
  }
}

const result = {
  id: 'result-1', cardType: 0, level: 5, totalQuestions: 1, correctAnswers: 1, scorePercentage: 100, takenAt: '2026-12-22T00:00:00Z',
  questions: [{ ...question, selectedChoiceIndex: 0, correctChoiceIndex: 0, reviewReferenceId: null }],
}

test('signs in and returns to the requested page', async ({ page }) => {
  let attempts = 0
  const unexpected = await mockApi(page, {
    'GET /auth/external': () => ({ body: [] }),
    'POST /auth/login': () => ++attempts === 1
      ? { status: 401, body: { error: 'Email hoặc mật khẩu không đúng.' } }
      : { body: account },
    'GET /reviewcards/due': () => ({ body: [] }),
  })
  await page.goto('/review')
  await expect(page).toHaveURL(/\/login\?redirect=\/review$/)
  await page.getByLabel('Email').fill(account.email)
  await page.getByLabel('Mật khẩu').fill('Password1')
  await page.getByRole('button', { name: 'Đăng nhập' }).click()
  await expect(page.getByRole('alert')).toHaveText('Email hoặc mật khẩu không đúng.')
  await page.getByRole('button', { name: 'Đăng nhập' }).click()
  await expect(page).toHaveURL(/\/review$/)
  await expect(page.getByRole('heading', { name: 'Chưa có thẻ đến hạn' })).toBeVisible()
  expect(unexpected).toEqual([])
})

test('keeps the current page when the session expires', async ({ page }) => {
  let expired = false
  await signIn(page)
  await mockApi(page, { 'GET /reviewcards/due': () => expired ? { status: 401 } : { body: [] } })
  await page.goto('/review')
  await expect(page.getByRole('heading', { name: 'Chưa có thẻ đến hạn' })).toBeVisible()
  expired = true
  await page.getByRole('button', { name: 'Tải thẻ đến hạn' }).click()
  await expect(page).toHaveURL(/\/login\?redirect=\/review$/)
})

test('retries a review with the same request id', async ({ page }) => {
  const sent: { grade: number; requestId: string }[] = []
  await signIn(page)
  const unexpected = await mockApi(page, {
    'GET /reviewcards/due': () => ({ body: [dueCard] }),
    'GET /vocabs/vocab-1': () => ({ body: vocab }),
    'POST /reviewcards/card-1/review': (request) => {
      sent.push(request.postDataJSON())
      return sent.length === 1
        ? { status: 503 }
        : { body: { reviewCardId: 'card-1', intervalDays: 1, nextReviewDate: '2026-12-23T00:00:00Z' } }
    },
  })
  await page.goto('/review')
  await expect(page.getByRole('heading', { name: '犬' })).toBeVisible()
  await page.getByRole('button', { name: 'Hiện đáp án' }).click()
  await expect(page.getByRole('heading', { name: 'con chó' })).toBeVisible()
  await page.keyboard.press('3')
  await expect(page.getByRole('alert')).toContainText('Bấm lại cùng mức chấm')
  await page.keyboard.press('3')
  await expect(page.getByRole('heading', { name: 'Hoàn thành lượt ôn' })).toBeVisible()
  expect(sent).toHaveLength(2)
  expect(sent[1]).toEqual(sent[0])
  expect(sent[0]?.grade).toBe(2)
  expect(unexpected).toEqual([])
})

test('takes back a wrong grade', async ({ page }) => {
  const sent: { grade: number; requestId: string }[] = []
  const undone: string[] = []
  await signIn(page)
  await mockApi(page, {
    'GET /reviewcards/due': () => ({ body: [dueCard] }),
    'GET /vocabs/vocab-1': () => ({ body: vocab }),
    'POST /reviewcards/card-1/review': (request) => {
      sent.push(request.postDataJSON())
      return { body: { reviewCardId: 'card-1', intervalDays: 1, nextReviewDate: '2026-12-23T00:00:00Z' } }
    },
  })
  await page.route((url) => url.pathname.startsWith('/api/reviewcards/card-1/review/'), async (route) => {
    undone.push(route.request().method() + ' ' + route.request().url().split('/').pop())
    await route.fulfill(undone.length === 1 ? { status: 503, json: {} } : { status: 204 })
  })
  await page.goto('/review')
  await page.getByRole('button', { name: 'Hiện đáp án' }).click()
  await page.keyboard.press('4')
  await expect(page.getByRole('heading', { name: 'Hoàn thành lượt ôn' })).toBeVisible()
  await page.getByRole('button', { name: 'Hoàn tác lượt chấm' }).click()
  await expect(page.getByText('Chưa hoàn tác được.')).toBeVisible()
  await page.keyboard.press('z')
  await expect(page.getByRole('button', { name: 'Hiện đáp án' })).toBeFocused()
  await expect(page.getByText('0 / 1 thẻ')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Hoàn tác lượt chấm' })).toHaveCount(0)
  await page.keyboard.press('Space')
  await expect(page.getByRole('heading', { name: 'con chó' })).toBeVisible()
  await page.keyboard.press('3')
  await expect(page.getByText('Đã lưu 1 thẻ')).toBeVisible()
  expect(undone).toEqual([`DELETE ${sent[0]?.requestId}`, `DELETE ${sent[0]?.requestId}`])
  expect(sent.map(({ grade }) => grade)).toEqual([3, 2])
  expect(sent[1]?.requestId).not.toBe(sent[0]?.requestId)
})

test('loads the next card before the current one is graded', async ({ page }) => {
  await signIn(page)
  let nextRequests = 0
  await mockApi(page, {
    'GET /reviewcards/due': () => ({ body: [dueCard, { ...dueCard, reviewCardId: 'card-2', referenceId: 'vocab-2' }] }),
    'GET /vocabs/vocab-1': () => ({ body: vocab }),
    'GET /vocabs/vocab-2': () => { nextRequests += 1; return { body: { ...vocab, id: 'vocab-2', word: '鳥', meaning: 'con chim' } } },
    'POST /reviewcards/card-1/review': () => ({ body: { reviewCardId: 'card-1', intervalDays: 1, nextReviewDate: '2026-12-23T00:00:00Z' } }),
  })
  await page.goto('/review')
  await expect(page.getByRole('heading', { name: '犬' })).toBeVisible()
  await expect.poll(() => nextRequests).toBe(1)
  await page.getByRole('button', { name: 'Hiện đáp án' }).click()
  await page.keyboard.press('3')
  await expect(page.getByRole('heading', { name: '鳥' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Hiện đáp án' })).toBeFocused()
  expect(nextRequests).toBe(1)
})

test('completes a quiz', async ({ page }) => {
  await signIn(page)
  const unexpected = await mockApi(page, {
    'GET /mocktests/history': () => ({ body: { items: [], totalCount: 0, pageNumber: 1, pageSize: 10, totalPages: 0 } }),
    'POST /mocktests/attempts': (request) => {
      expect(request.postDataJSON()).toEqual({ cardType: 0, level: 5, questionCount: 10 })
      return { body: attempt(900) }
    },
    'GET /mocktests/attempts/attempt-1': () => ({ body: attempt(900) }),
    'POST /mocktests/attempts/attempt-1/submit': (request) => {
      expect(request.postDataJSON()).toEqual({ selectedChoices: [0] })
      return { body: 'result-1' }
    },
    'GET /mocktests/result-1': () => ({ body: result }),
  })
  await page.goto('/mock-tests')
  await page.getByRole('button', { name: 'Bắt đầu' }).click()
  await page.getByLabel('con mèo').check()
  await page.getByRole('button', { name: 'Nộp bài' }).click()
  await page.getByRole('button', { name: 'Xác nhận nộp' }).click()
  await expect(page.getByRole('heading', { name: 'Từ vựng N5 · 1 / 1 câu đúng' })).toBeVisible()
  expect(unexpected).toEqual([])
})

test('takes a grammar quiz and adds the missed pattern to the review deck', async ({ page }) => {
  await signIn(page)
  const pattern = { word: '〜てください', reading: '', choices: ['Hãy làm…', 'Đang làm…', 'Đã từng…', 'Không được…'] }
  const quiz = { ...attempt(900), cardType: 2, level: 4, questions: [pattern] }
  const added: unknown[] = []
  const unexpected = await mockApi(page, {
    'GET /mocktests/history': () => ({ body: { items: [{ ...result, cardType: 1, questions: undefined }], totalCount: 1, pageNumber: 1, pageSize: 10, totalPages: 1 } }),
    'POST /mocktests/attempts': (request) => {
      expect(request.postDataJSON()).toEqual({ cardType: 2, level: 4, questionCount: 10 })
      return { body: quiz }
    },
    'GET /mocktests/attempts/attempt-1': () => ({ body: quiz }),
    'POST /mocktests/attempts/attempt-1/submit': () => ({ body: 'result-1' }),
    'GET /mocktests/result-1': () => ({ body: { ...result, cardType: 2, level: 4, correctAnswers: 0, scorePercentage: 0,
      questions: [{ ...pattern, selectedChoiceIndex: 1, correctChoiceIndex: 0, reviewReferenceId: 'grammar-1' }] } }),
    'POST /reviewcards': (request) => { added.push(request.postDataJSON()); return { body: 'card-9' } },
  })
  await page.goto('/mock-tests')
  await expect(page.getByRole('link', { name: /^Kanji N5/ })).toBeVisible()
  await page.getByLabel('Nội dung').selectOption({ label: 'Ngữ pháp' })
  await page.getByLabel('Cấp độ').selectOption({ label: 'N4' })
  await page.getByRole('button', { name: 'Bắt đầu' }).click()
  await expect(page.getByRole('heading', { name: 'Bài luyện Ngữ pháp N4' })).toBeVisible()
  await expect(page.getByRole('button', { name: /^Nghe/ })).toHaveCount(0)
  await page.getByLabel('Đang làm…').check()
  await page.getByRole('button', { name: 'Nộp bài' }).click()
  await page.getByRole('button', { name: 'Xác nhận nộp' }).click()
  await page.getByRole('button', { name: 'Thêm vào bộ ôn' }).click()
  await expect(page.getByText('Đã có trong bộ ôn.')).toBeVisible()
  expect(added).toEqual([{ cardType: 2, referenceId: 'grammar-1' }])
  expect(unexpected).toEqual([])
})

test('submits an answered quiz before time runs out', async ({ page }) => {
  let submissions = 0
  await signIn(page)
  const short = attempt(30)
  await mockApi(page, {
    'GET /mocktests/attempts/attempt-1': () => ({ body: { ...short, serverTime: new Date(Date.parse(short.expiresAt) - 8000).toISOString() } }),
    'POST /mocktests/attempts/attempt-1/submit': () => { submissions += 1; return { body: 'result-1' } },
    'GET /mocktests/result-1': () => ({ body: result }),
  })
  await page.goto('/mock-tests/attempts/attempt-1')
  await page.getByLabel('con mèo').check()
  await expect(page).toHaveURL(/\/mock-tests\/results\/result-1$/, { timeout: 12_000 })
  expect(submissions).toBe(1)
})

test('turns the email reminder on, and off again from the email link', async ({ page }) => {
  const saved: unknown[] = []
  const stopped: unknown[] = []
  let reject = true
  await signIn(page)
  const unexpected = await mockApi(page, {
    'GET /reviewcards': () => ({ body: { items: [], totalCount: 0, pageNumber: 1, pageSize: 20, totalPages: 0 } }),
    'GET /review-reminder': () => ({ body: { available: true, hour: null } }),
    'PUT /review-reminder': (request) => {
      if (reject) { reject = false; return { status: 409, body: { error: 'Máy chủ chưa bật gửi email nhắc ôn.' } } }
      saved.push(request.postDataJSON())
      return { body: { available: true, ...request.postDataJSON() } }
    },
    'POST /review-reminder/stop': (request) => { stopped.push(request.postDataJSON()); return { status: 200 } },
  })
  await page.goto('/review/cards')
  const reminder = page.getByLabel('Nhắc ôn qua email').getByRole('combobox')
  await reminder.selectOption('20')
  await expect(page.getByText('Máy chủ chưa bật gửi email nhắc ôn.')).toBeVisible()
  await expect(reminder).toHaveValue('')
  await reminder.selectOption('20')
  await expect(page.getByText('Sẽ nhắc lúc 20:00 khi có thẻ đến hạn.')).toBeVisible()
  expect(saved).toEqual([{ hour: 20 }])

  const token = '3f2b8c1e-7a4d-4f6b-9c2e-1d5a8b7c6e4f'
  await page.goto(`/reminder-off#token=${token}`)
  await expect(page).toHaveURL(/\/reminder-off$/)
  await page.getByRole('button', { name: 'Tắt nhắc ôn' }).click()
  await expect(page.getByText('Đã tắt.')).toBeVisible()
  expect(stopped).toEqual([{ token }])
  expect(unexpected).toEqual([])
})

test('shows a study streak that is still open today', async ({ page }) => {
  await page.clock.setFixedTime('2026-12-26T14:00:00Z')
  await signIn(page)
  const asked: (string | null)[] = []
  const unexpected = await mockApi(page, {
    'GET /dashboard/heatmap': (request) => {
      asked.push(new URL(request.url()).searchParams.get('days'))
      return { body: [
        { studyDate: '2026-01-10', reviewCount: 4, gameCount: 0 },
        { studyDate: '2026-12-23', reviewCount: 4, gameCount: 0 },
        // A day with only a game keeps the streak too.
        { studyDate: '2026-12-24', reviewCount: 0, gameCount: 1 },
        { studyDate: '2026-12-25', reviewCount: 2, gameCount: 3 },
      ] }
    },
    'GET /dashboard/progress': () => ({ body: { cardProgress: [], mockTestTrend: [
      { takenDate: '2026-12-25', cardType: 0, level: 5, averageScore: 75, testCount: 2 },
      { takenDate: '2026-12-25', cardType: 1, level: 5, averageScore: 20, testCount: 1 },
    ] } }),
    'GET /reviewcards/due': () => ({ body: [] }),
  })
  await page.goto('/dashboard')
  await expect(page.getByText('3 ngày liên tiếp')).toBeVisible()
  await expect(page.getByText('Ôn thẻ, chơi một trận hoặc nói xong một cuộc hội thoại hôm nay để giữ chuỗi.')).toBeVisible()
  // The calendar covers 84 days, so the review in January is left out of its total.
  await expect(page.getByText('6 lượt ôn trong 84 ngày gần nhất')).toBeVisible()
  await expect(page.getByRole('button', { name: '25/12/26 · 2 lượt ôn · 3 lượt chơi, hội thoại' })).toBeVisible()
  await expect(page.getByRole('meter', { name: 'Điểm trung bình Từ vựng N5 ngày 25/12/26' })).toHaveJSProperty('value', 75)
  await expect(page.getByRole('meter', { name: 'Điểm trung bình Kanji N5 ngày 25/12/26' })).toHaveJSProperty('value', 20)
  await expect(page.getByRole('link', { name: 'Chơi một trận' })).toHaveAttribute('href', '/battle')
  await page.getByRole('link', { name: 'Ôn ngay' }).click()
  await expect(page).toHaveURL(/\/review$/)
  expect(asked).toEqual(['365'])
  expect(unexpected).toEqual([])
})
