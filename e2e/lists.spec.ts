import { expect, test } from '@playwright/test'
import { mockApi, signIn } from './api'

test.beforeEach(async ({ page }) => {
  await signIn(page)
  page.on('dialog', (dialog) => dialog.accept())
})

for (const kind of ['audio', 'video']) {
  const lesson = (number: number, level = 5) => ({ id: `lesson-${number}`, title: `Bài ${number}`, description: null, level })

  test(`pages through ${kind} lessons, retries and takes one down`, async ({ page }) => {
    let manager = true
    let total = 21
    let online = false
    const removals = [{ status: 500, body: { error: 'Kho đang bận.' } }, { status: 204 }, { status: 403 }]
    const pages: string[] = []
    const remove = () => {
      const reply = removals.shift()!
      if (reply.status === 204) total -= 1
      if (reply.status === 403) manager = false
      return reply
    }
    const unexpected = await mockApi(page, {
      'GET /auth/me': () => ({ body: { canManageCatalog: manager } }),
      [`GET /${kind}-lessons`]: (request) => {
        if (!online) return { status: 500 }
        const number = Number(new URL(request.url()).searchParams.get('pageNumber'))
        pages.push(String(number))
        const items = number === 1 ? [lesson(1)] : total > 20 ? [lesson(21)] : []
        return { body: { items, totalCount: total, pageNumber: number, pageSize: 20 } }
      },
      [`DELETE /${kind}-lessons/lesson-21`]: remove,
      [`DELETE /${kind}-lessons/lesson-1`]: remove,
    })

    await page.goto(`/${kind}-lessons`)
    await expect(page.getByRole('alert')).toContainText('Đã có lỗi xảy ra')
    online = true
    await page.getByRole('button', { name: 'Thử lại' }).click()
    await expect(page.getByRole('heading', { name: 'Bài 1' })).toBeVisible()
    await expect(page.getByRole('alert')).toHaveCount(0)

    await page.getByRole('button', { name: 'Sau' }).click()
    await expect(page.getByText('Trang 2 / 2')).toBeVisible()
    await page.getByRole('button', { name: 'Gỡ Bài 21' }).click()
    await expect(page.getByRole('alert')).toHaveText('Kho đang bận.')
    await page.getByRole('button', { name: 'Gỡ Bài 21' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'Đã gỡ bài' })).toBeVisible()
    await expect(page.getByRole('alert')).toHaveCount(0)
    await expect(page.getByRole('heading', { name: 'Bài 1' })).toBeVisible()
    expect(pages).toEqual(['1', '2', '2', '1'])

    await page.getByRole('button', { name: 'Gỡ Bài 1' }).click()
    await expect(page.getByRole('alert')).toHaveText('Bạn không có quyền thay đổi kho học liệu.')
    await expect(page.getByRole('button', { name: 'Gỡ Bài 1' })).toHaveCount(0)
    expect(unexpected).toEqual([])
  })

  test(`shows the ${kind} lessons of the last selected level`, async ({ page }) => {
    await mockApi(page, { 'GET /auth/me': () => ({ body: { canManageCatalog: false } }) })
    let release = () => {}
    const slow = new Promise<void>((resolve) => { release = resolve })
    await page.route((url) => url.pathname === `/api/${kind}-lessons`, async (route) => {
      const level = Number(new URL(route.request().url()).searchParams.get('level') ?? 5)
      if (level === 3) await slow
      const items = [lesson(level, level)]
      // The page cancels the slow request, so its reply has nowhere to go.
      await route.fulfill({ json: { items, totalCount: 1, pageNumber: 1, pageSize: 20 } }).catch(() => {})
    })

    await page.goto(`/${kind}-lessons`)
    await expect(page.getByRole('heading', { name: 'Bài 5' })).toBeVisible()
    await page.getByLabel('Cấp JLPT').selectOption('3')
    await expect(page.getByRole('heading', { name: 'Bài 5' })).toHaveCount(0)
    await page.getByLabel('Cấp JLPT').selectOption('2')
    await expect(page.getByRole('heading', { name: 'Bài 2' })).toBeVisible()
    release()
    await page.waitForTimeout(200)
    await expect(page.getByRole('heading', { name: 'Bài 2' })).toBeVisible()
    await expect(page.getByRole('alert')).toHaveCount(0)
  })
}

test('shows as many items per page as the learner picks', async ({ page }) => {
  const words = Array.from({ length: 23 }, (_, index) => ({
    id: `word-${index + 1}`, word: `語${index + 1}`, reading: 'ご', meaning: 'từ', level: 5, hasImage: false,
    exampleSentence: null, exampleSentenceMeaning: null,
  }))
  const slice = (url: string) => {
    const query = new URL(url).searchParams
    const [pageNumber, pageSize] = [Number(query.get('pageNumber')), Number(query.get('pageSize'))]
    const items = words.slice((pageNumber - 1) * pageSize, pageNumber * pageSize)
    return { body: { items, totalCount: words.length, pageNumber, pageSize, totalPages: Math.ceil(words.length / pageSize) } }
  }
  const deckSizes: (string | null)[] = []
  const unexpected = await mockApi(page, {
    'GET /auth/me': () => ({ body: { canManageCatalog: false } }),
    'GET /vocabs': (request) => slice(request.url()),
    'GET /review-reminder': () => ({ body: { available: false, hour: null } }),
    'GET /reviewcards': (request) => {
      deckSizes.push(new URL(request.url()).searchParams.get('pageSize'))
      return { body: { items: [], totalCount: 0, pageNumber: 1, pageSize: 5, totalPages: 0 } }
    },
  })

  await page.addInitScript(() => { localStorage.setItem('jlpt_placement_seen:user-1', '1') })
  await page.goto('/vocabs')
  const cards = page.locator('.vocab-card')
  await expect(cards).toHaveCount(10)
  await page.getByRole('button', { name: 'Sau' }).click()
  await expect(page.getByText('Trang 2 / 3')).toBeVisible()
  await page.getByLabel('Mỗi trang').selectOption('5')
  await expect(page.getByText('Trang 3 / 5')).toBeVisible()
  await expect(cards).toHaveCount(5)
  await expect(page.getByRole('heading', { name: '語11', exact: true })).toBeVisible()

  await page.reload()
  await expect(cards).toHaveCount(5)
  await page.goto('/review/cards')
  await expect(page.getByLabel('Mỗi trang')).toHaveValue('5')
  await expect.poll(() => deckSizes).toEqual(['5'])
  expect(unexpected).toEqual([])
})

test('removes a study card and falls back to the last page', async ({ page }) => {
  const card = (number: number) => ({
    id: `card-${number}`, cardType: 0, prompt: `語${number}`, meaning: 'từ', level: 5, isDue: true,
    nextReviewDate: '2026-12-20T00:00:00Z', lastReviewedAt: null,
  })
  let left = [card(1), card(21), card(22)]
  const replies = [{ status: 500, body: { error: 'Chưa gỡ được thẻ.' } }, { status: 204 }, { status: 404 }]
  const unexpected = await mockApi(page, {
    'GET /reviewcards': (request) => {
      const number = Number(new URL(request.url()).searchParams.get('pageNumber'))
      const items = left.filter(({ id }) => (id === 'card-1') === (number === 1))
      return { body: { items, totalCount: left.length + 19, pageNumber: number, pageSize: 20, totalPages: left.length > 1 ? 2 : 1 } }
    },
    'GET /review-reminder': () => ({ body: { available: false, hour: null } }),
    ...Object.fromEntries([21, 22].map((number) => [`DELETE /reviewcards/card-${number}`, () => {
      const reply = replies.shift()!
      if (reply.status !== 500) left = left.filter(({ id }) => id !== `card-${number}`)
      return reply
    }])),
  })

  await page.goto('/review/cards')
  await page.getByRole('button', { name: 'Sau' }).click()
  await expect(page.getByText('Trang 2 / 2')).toBeVisible()

  await page.getByRole('button', { name: 'Gỡ thẻ 語21' }).click()
  await page.getByRole('button', { name: 'Xác nhận gỡ' }).click()
  await expect(page.getByRole('alert')).toHaveText('Chưa gỡ được thẻ.')
  await page.getByRole('button', { name: 'Xác nhận gỡ' }).click()
  await expect(page.getByText('Đã gỡ 語21 khỏi bộ ôn.')).toBeFocused()
  await expect(page.getByRole('heading', { name: '語22' })).toBeVisible()

  // Another device already removed this one.
  await page.getByRole('button', { name: 'Gỡ thẻ 語22' }).click()
  await page.getByRole('button', { name: 'Xác nhận gỡ' }).click()
  await expect(page.getByText('Đã gỡ 語22 khỏi bộ ôn.')).toBeVisible()
  await expect(page.getByRole('heading', { name: '語1', exact: true })).toBeVisible()
  await expect(page.getByRole('alert')).toHaveCount(0)
  expect(unexpected).toEqual([])
})
