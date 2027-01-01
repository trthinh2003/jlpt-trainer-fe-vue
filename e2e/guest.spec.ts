import { expect, test } from '@playwright/test'
import { findTalk } from '../src/features/kaiwa/talks'
import { account, mockApi } from './api'

const word = { id: 'w1', word: '花', reading: 'はな', meaning: 'hoa', exampleSentence: null, exampleSentenceMeaning: null, level: 5, hasImage: false }
const page1 = (items: unknown[]) => ({ body: { items, totalCount: items.length, pageNumber: 1, pageSize: 20, totalPages: 1 } })

test('a guest reads the catalog and is asked to sign in for the rest', async ({ page }) => {
  const unexpected = await mockApi(page, {
    'GET /vocabs': () => page1([word]),
    'GET /kanjis': () => page1([]),
    'GET /grammarpoints': () => page1([]),
    'GET /auth/external': () => ({ body: [] }),
    'POST /auth/login': () => ({ body: account }),
    'GET /auth/me': () => ({ body: { canManageCatalog: false } }),
  })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Học tiếng Nhật')
  await page.getByRole('main').getByRole('link', { name: 'Kho từ vựng' }).click()
  await expect(page.getByRole('heading', { name: '花' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Chọn nhiều từ vựng' })).toHaveCount(0)
  const tabs = page.getByRole('navigation', { name: 'Kho học liệu' })
  await tabs.getByRole('link', { name: 'Kanji' }).click()
  await tabs.getByRole('link', { name: 'Ngữ pháp' }).click()
  await expect(page).toHaveURL(/\/grammar$/)
  await expect(page.getByRole('navigation', { name: 'Điều hướng chính' }).getByRole('link', { name: 'Trò chơi cần đăng nhập' })).toBeVisible()
  await tabs.getByRole('link', { name: 'Học qua audio cần đăng nhập' }).click()
  await expect(page).toHaveURL('/login?redirect=/audio-lessons')
  await expect(page.getByText('mở hết phần “Học qua audio”')).toBeVisible()
  expect(unexpected).toEqual([])

  await page.goto('/vocabs?level=5')
  await page.getByRole('link', { name: 'Thêm vào bộ ôn' }).click()
  await page.getByLabel('Email').fill(account.email)
  await page.getByLabel('Mật khẩu').fill('Initial123')
  await page.getByRole('button', { name: 'Đăng nhập' }).click()
  await expect(page).toHaveURL('/vocabs?level=5')
  await expect(page.getByRole('button', { name: 'Thêm vào bộ ôn' })).toBeVisible()
  expect(unexpected).toEqual([])
})

test('a guest tries the first lessons, and signing in keeps them', async ({ page }) => {
  const saved: { lessons: { id: string; step: number }[] }[] = []
  const unexpected = await mockApi(page, {
    'GET /auth/external': () => ({ body: [] }),
    'POST /auth/login': () => ({ body: account }),
    'GET /reviewcards/due': () => ({ body: [] }),
    'PUT /path-progress/5': (request) => {
      saved.push(request.postDataJSON())
      return { status: 204 }
    },
  })
  await page.goto('/n5')
  await expect(page.getByText('Bạn đang học thử.')).toBeVisible()
  await page.getByRole('button', { name: /^Buổi 2 · Hàng K và G$/ }).click()
  await page.getByRole('button', { name: 'Bắt đầu luyện tập' }).click()
  await expect(page.getByText('Câu 1 /')).toBeVisible()
  await expect(page.getByRole('button', { name: 'bộ ôn' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Buổi 3 · Hàng S và Z · cần đăng nhập' }).click()
  await expect(page).toHaveURL('/login?redirect=/n5')
  expect(saved).toEqual([])

  await page.getByLabel('Email').fill(account.email)
  await page.getByLabel('Mật khẩu').fill('Initial123')
  await page.getByRole('button', { name: 'Đăng nhập' }).click()
  await expect(page).toHaveURL('/n5')
  await expect(page.getByText('Câu 1 /')).toBeVisible()
  await expect.poll(() => saved.at(-1)?.lessons).toContainEqual(expect.objectContaining({ id: 'k', step: 0 }))
  await page.getByRole('button', { name: 'Buổi 3 · Hàng S và Z' }).click()
  await expect(page.getByRole('heading', { name: 'Hàng S và Z' })).toBeVisible()
  expect(unexpected).toEqual([])
})

test('a guest has one conversation, and its result follows into the account', async ({ page }) => {
  let results: { id: string; slips: number }[] = []
  const unexpected = await mockApi(page, {
    'GET /auth/external': () => ({ body: [] }),
    'POST /auth/login': () => ({ body: account }),
    'PUT /talk-results': (request) => {
      results = request.postDataJSON().results
      return { status: 204 }
    },
  })
  await page.goto('/kaiwa')
  await page.getByRole('link', { name: 'Nói chuyện thử' }).click()
  const panel = page.getByRole('region', { name: 'Hội thoại' })
  const bare = (ja: string) => ja.replace(/\[([^|\]]+)\|[^\]]+\]/g, '$1')
  await expect(panel.locator('.choices button')).toHaveCount(3)
  for (const { choices } of findTalk('clerk')!.turns) {
    const natural = bare(choices.find(({ fit }) => fit === 2)!.ja)
    const shown = await panel.locator('.choices button').evaluateAll(buttons => buttons.map((button) => {
      const copy = button.cloneNode(true) as HTMLElement
      copy.querySelectorAll('rt, i').forEach(extra => extra.remove())
      return copy.textContent!.trim()
    }))
    await page.keyboard.press(String(shown.indexOf(natural) + 1))
    await page.keyboard.press('Enter')
  }
  await page.getByRole('button', { name: 'Chào tạm biệt' }).click()
  await expect(page.getByRole('link', { name: 'Mua hai nắm cơm cá hồi' })).toContainText('Đã xong')
  expect(results).toEqual([])

  await page.getByRole('link', { name: 'Chỉ đường cho bà cụ' }).click()
  await expect(page).toHaveURL(/\/login\?redirect=\/kaiwa\/station/)
  await page.getByLabel('Email').fill(account.email)
  await page.getByLabel('Mật khẩu').fill('Initial123')
  await page.getByRole('button', { name: 'Đăng nhập' }).click()
  await expect(panel).toBeVisible()
  await expect.poll(() => results).toEqual([{ id: 'clerk', slips: 0 }])
  expect(unexpected).toEqual([])
})

test('a guest who knows kana starts from the first grammar lesson', async ({ page }) => {
  const unexpected = await mockApi(page, {})
  await page.goto('/n5')
  await page.getByRole('button', { name: 'Đã biết kana? Vào bài 1' }).click()
  await expect(page.getByRole('heading', { name: 'Tự giới thiệu' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Đây là cái gì\? · cần đăng nhập/ })).toBeVisible()
  expect(unexpected).toEqual([])
})
