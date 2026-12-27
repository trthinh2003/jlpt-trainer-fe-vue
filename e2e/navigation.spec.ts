import { expect, test } from '@playwright/test'
import { mockApi, signIn } from './api'

test('shows a page for unknown addresses', async ({ page }) => {
  await page.goto('/missing/page')
  await expect(page.getByRole('heading', { name: 'Không tìm thấy trang' })).toBeVisible()
  await expect(page).toHaveTitle('Không tìm thấy trang · JLPT Trainer')
})

test('moves between sections and signs out from the shared header', async ({ page }) => {
  await signIn(page)
  await mockApi(page, { 'GET /reviewcards/due': () => ({ body: [] }) })
  await page.goto('/dashboard')
  await expect(page).toHaveTitle('Tiến độ học · JLPT Trainer')
  const navigation = page.getByRole('navigation', { name: 'Điều hướng chính' })
  await navigation.getByRole('link', { name: 'Luyện tập' }).click()
  await expect(page).toHaveTitle('Ôn tập · JLPT Trainer')
  await expect(navigation.locator('.active')).toHaveText('Luyện tập')
  await page.getByRole('navigation', { name: 'Luyện tập' }).getByRole('link', { name: 'Bài luyện' }).click()
  await expect(page).toHaveTitle('Bài luyện · JLPT Trainer')
  await expect(navigation.locator('.active')).toHaveText('Luyện tập')
  const account = page.getByRole('button', { name: 'Tài khoản Learner' })
  await account.click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Đăng xuất' })).toHaveCount(0)
  await expect(account).toBeFocused()
  await account.click()
  await page.getByRole('button', { name: 'Đăng xuất' }).click()
  await expect(page).toHaveURL(/\/login$/)
  await expect(navigation).toHaveCount(0)
})

test('runs every page within the content security policy', async ({ page }) => {
  const violations: string[] = []
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) violations.push(`${page.url()} ${message.text()}`)
  })
  await signIn(page)
  await mockApi(page, {})
  for (const path of ['/vocabs?level=5', '/kanjis', '/grammar', '/audio-lessons', '/video-lessons', '/review', '/review/cards',
    '/dashboard', '/n5', '/mock-tests', '/onboarding', '/account/password', '/battle/friends', '/battle/climb', '/credits', '/battle']) {
    await page.goto(path)
    await expect(page.getByRole('main')).toBeVisible()
  }
  await page.getByRole('button', { name: 'Mẫu' }).click()
  await page.getByRole('button', { name: 'Bắt đầu' }).click()
  // Any time below a full minute shows the round is running. A slow machine can miss the first seconds.
  await expect(page.getByText(/^[1-5]?\ds$/)).toBeVisible({ timeout: 15_000 })
  expect(violations).toEqual([])

  const blocked = await page.evaluate(() => {
    const script = document.createElement('script')
    script.textContent = 'window.injected = true'
    document.head.append(script)
    return !('injected' in window)
  })
  expect(blocked).toBe(true)
})
