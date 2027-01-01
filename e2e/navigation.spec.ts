import { expect, test } from '@playwright/test'
import { account, mockApi, signIn } from './api'

test('shows a page for unknown addresses', async ({ page }) => {
  await page.goto('/missing/page')
  await expect(page.getByRole('heading', { name: 'Không tìm thấy trang' })).toBeVisible()
  await expect(page).toHaveTitle('Không tìm thấy trang · JLPT Trainer')
})

test('moves between sections and signs out from the shared header', async ({ page }) => {
  await signIn(page)
  let online = false
  await mockApi(page, {
    'GET /reviewcards/due': () => ({ body: [] }),
    'POST /auth/logout': () => online ? { status: 204 } : { status: 503 },
  })
  await page.goto('/dashboard')
  await expect(page).toHaveTitle('Tiến độ học · JLPT Trainer')
  const navigation = page.getByRole('navigation', { name: 'Điều hướng chính' })
  await navigation.getByRole('link', { name: 'Luyện tập' }).click()
  await expect(page).toHaveTitle('Ôn tập · JLPT Trainer')
  await expect(navigation.locator('.active')).toHaveText('Luyện tập')
  await page.getByRole('navigation', { name: 'Luyện tập' }).getByRole('link', { name: 'Bài luyện' }).click()
  await expect(page).toHaveTitle('Bài luyện · JLPT Trainer')
  await expect(navigation.locator('.active')).toHaveText('Luyện tập')
  const menu = page.getByRole('button', { name: 'Tài khoản Learner' })
  await menu.click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Đăng xuất' })).toHaveCount(0)
  await expect(menu).toBeFocused()
  await menu.click()
  await page.getByRole('button', { name: 'Đăng xuất' }).click()
  await expect(page.getByText('Chưa đăng xuất được.')).toBeVisible()
  await expect(page).toHaveURL(/\/mock-tests$/)
  online = true
  await page.getByRole('button', { name: 'Đăng xuất' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('link', { name: 'Đăng nhập', exact: true })).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('jlpt_user'))).toBeNull()
})

test('a tab lets go of everything when another tab changes the account', async ({ page, context }) => {
  await context.addInitScript(() => ['user-1', 'user-2'].forEach(id => localStorage.setItem(`jlpt_placement_seen:${id}`, '1')))
  await signIn(page)
  const senders: (string | undefined)[] = []
  await mockApi(page, {
    'GET /auth/me': (request) => {
      senders.push(request.headers()['x-account-id'])
      return { body: { canManageCatalog: false } }
    },
    'GET /auth/external': () => ({ body: [] }),
    'GET /vocabs': () => ({ body: { items: [{ id: 'w1', word: '花', reading: 'はな', meaning: 'hoa', level: 5, hasImage: false }], totalCount: 1, pageNumber: 1, pageSize: 20, totalPages: 1 } }),
  })
  await page.goto('/vocabs')
  const choose = page.getByRole('button', { name: 'Chọn nhiều từ vựng' })
  await choose.click()
  await expect(page.getByRole('button', { name: 'Đóng chọn nhiều' })).toBeVisible()

  const other = await context.newPage()
  await mockApi(other, {})
  await other.goto('/credits')
  const store = (user: object | null) => other.evaluate(saved => saved
    ? localStorage.setItem('jlpt_user', JSON.stringify(saved)) : localStorage.removeItem('jlpt_user'), user)

  await store(null)
  await expect(page).toHaveURL(/\/vocabs/)
  await expect(page.getByRole('link', { name: 'Đăng nhập', exact: true })).toBeVisible()
  await store({ ...account, signIn: 'second' })
  await expect(choose).toBeVisible()
  await store({ userId: 'user-2', email: 'second@example.invalid', displayName: 'Second', signIn: 'third' })
  await expect(page.getByRole('button', { name: 'Tài khoản Second' })).toBeVisible()
  await expect(choose).toBeVisible()

  await page.goto('/review')
  await store(null)
  await expect(page).toHaveURL('/login?redirect=/review')
  expect(senders).toEqual(['user-1', 'user-1', 'user-2'])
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
  await expect(page.getByRole('img', { name: 'Không tính giờ' })).toBeVisible({ timeout: 15_000 })
  expect(violations).toEqual([])

  const blocked = await page.evaluate(() => {
    const script = document.createElement('script')
    script.textContent = 'window.injected = true'
    document.head.append(script)
    return !('injected' in window)
  })
  expect(blocked).toBe(true)
})
