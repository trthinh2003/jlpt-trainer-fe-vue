import { expect, test } from '@playwright/test'
import { mockApi, signIn } from './api'

const due = { 'GET /reviewcards/due': () => ({ body: [] }) }

test('a beginner can finish all seven lessons, revisit mistakes and replay without losing credit', async ({ page }) => {
  await signIn(page)
  const unexpected = await mockApi(page, due)
  await page.goto('/onboarding')
  await page.getByRole('link', { name: /7 buổi N5/ }).click()
  await expect(page).toHaveTitle('Lộ trình N5 · JLPT Trainer')
  const answers = [[0,3,1,4,2], [1,3,2,4,2], [1,2,0], [1,2,0], [1,1,2], [0,2,1], [1,1,0,2,0]]
  const panel = page.locator('.workspace')
  for (const [lesson, sequence] of answers.entries()) {
    if (lesson > 0) await panel.getByRole('button', { name: 'Học buổi ' + (lesson + 1) }).click()
    await panel.getByRole('button', { name: 'Bắt đầu luyện tập' }).click()
    if (lesson === 0) {
      const feedback = panel.locator('.feedback')
      await panel.getByRole('button', { name: 'い', exact: true }).dblclick()
      await expect(feedback).toHaveText('Thử lại nhé!')
      await panel.getByRole('button', { name: 'う', exact: true }).click()
      await expect(feedback).toHaveText('Thử lại nhé! あ · ア · a')
    }
    for (const option of sequence) {
      await panel.locator('.answers button').nth(option).click()
      await panel.locator('.forward').click()
    }
    if (lesson === 0) await expect(panel.getByText('Đúng ngay lần đầu 4 / 5 câu.')).toBeVisible()
  }
  await expect(panel.getByText('Bạn đã hoàn thành cả 7 buổi!')).toBeVisible()
  await page.reload()
  await expect(panel.getByText('〜てから', { exact: true })).toBeVisible()
  await panel.getByRole('button', { name: 'Học lại buổi này' }).click()
  await expect(page.getByText('Đã xong 7 / 7 buổi')).toBeVisible()
  expect(unexpected).toEqual([])
})

test('dashboard resumes the next lesson, switching language and reloading preserve a quiz on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await signIn(page)
  await mockApi(page, due)
  await page.goto('/n5')
  await page.getByRole('button', { name: /Đã biết kana/ }).click()
  await page.getByRole('button', { name: 'Bắt đầu luyện tập' }).click()
  await page.getByRole('button', { name: 'Chó', exact: true }).click()
  await page.reload()
  await expect(page.getByText('Câu 2 / 3')).toBeVisible()
  await page.getByRole('button', { name: 'Tùy chọn ngôn ngữ' }).click()
  await page.getByRole('combobox', { name: 'Giao diện' }).selectOption('en')
  await page.keyboard.press('Escape')
  await expect(page.getByText('Question 2 / 3')).toBeVisible()
  const feedback = page.locator('.workspace .feedback')
  await page.getByRole('button', { name: 'Fish', exact: true }).click()
  await expect(feedback).toHaveText('Try again!')
  await page.reload()
  await page.getByRole('button', { name: 'Dog', exact: true }).click()
  await expect(feedback).toHaveText('Try again! Cat')
  await page.getByRole('button', { name: 'Cat', exact: true }).click()
  await expect(feedback).toContainText('Cat')
  await page.locator('.workspace .forward').click()
  await page.getByRole('button', { name: 'Fish', exact: true }).click()
  await page.locator('.workspace .forward').click()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.goto('/dashboard')
  await page.getByRole('link', { name: /Continue learning/ }).click()
  await expect(page.getByRole('heading', { name: 'What is this?' })).toBeVisible()
  await expect(page).toHaveURL(/\/n5$/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('deck additions require an explicit choice and exact match, a duplicate is safe', async ({ page }) => {
  const saved: unknown[] = []
  await signIn(page)
  const unexpected = await mockApi(page, {
    ...due,
    'GET /vocabs': () => ({ body: { items: [
      { id: 'wrong', word: '猫', reading: 'other', level: 5 }, { id: 'cat', word: '猫', reading: 'ねこ', level: 5 },
    ] } }),
    'GET /grammarpoints': () => ({ body: { items: [{ id: 'wish', level: 5, pattern: '〜がほしい' }], totalPages: 1 } }),
    'POST /reviewcards': request => {
      saved.push(request.postDataJSON())
      return saved.length === 1 ? { status: 409 } : { body: 'card-id' }
    },
  })
  await page.goto('/n5')
  await page.getByRole('button', { name: /Buổi 3/ }).click()
  expect(saved).toHaveLength(0)
  await page.getByRole('button', { name: 'Thêm 猫 vào bộ ôn' }).click()
  await expect(page.getByText(/Đã có trong bộ ôn/)).toBeVisible()
  await page.getByRole('button', { name: /Buổi 5/ }).click()
  await page.getByRole('button', { name: 'Thêm 〜がほしい vào bộ ôn' }).click()
  await expect(page.getByText(/Đã có trong bộ ôn/)).toBeVisible()
  expect(saved).toEqual([{ cardType: 0, referenceId: 'cat' }, { cardType: 2, referenceId: 'wish' }])
  expect(unexpected).toEqual([])
})

test('a card asked for is still added after its lesson is left', async ({ page }) => {
  const saved: unknown[] = []
  let answerSearch = () => {}
  const searched = new Promise<void>((resolve) => { answerSearch = resolve })
  await signIn(page)
  await mockApi(page, {
    ...due,
    'GET /vocabs': () => ({ body: { items: [{ id: 'dog', word: '犬', reading: 'いぬ', level: 5 }] } }),
    'POST /reviewcards': (request) => {
      saved.push(request.postDataJSON())
      return { body: 'card-id' }
    },
  })
  await page.route('**/api/vocabs?*', async (route) => {
    await searched
    await route.fallback()
  })
  await page.goto('/n5')
  await page.getByRole('button', { name: /Buổi 3/ }).click()
  await page.getByRole('button', { name: 'Thêm 犬 vào bộ ôn' }).click()
  await page.getByRole('button', { name: 'Bắt đầu luyện tập' }).click()
  await expect(page.getByText('Câu 1 / 3')).toBeVisible()
  answerSearch()
  await expect.poll(() => saved).toEqual([{ cardType: 0, referenceId: 'dog' }])
})

test('the progress page offers the path to beginners and to anyone who started it', async ({ page }) => {
  await signIn(page)
  await mockApi(page, due)
  const place = (level: number) => page.evaluate((value) =>
    localStorage.setItem('jlpt_placement_plan:user-1', JSON.stringify({ primary: { route: 'vocabs', level: value } })), level)
  const invitation = page.getByRole('link', { name: /buổi/ })
  await page.goto('/dashboard')
  await expect(invitation).toContainText('Bắt đầu lộ trình N5')
  await place(4)
  await page.reload()
  await expect(page.getByRole('link', { name: 'Mở Từ vựng N4' })).toBeVisible()
  await expect(invitation).toHaveCount(0)
  await page.goto('/n5')
  await page.getByRole('button', { name: 'Bắt đầu luyện tập' }).click()
  await page.goto('/dashboard')
  await expect(invitation).toContainText('Tiếp tục học')
})
