import { expect, test } from '@playwright/test'
import { account, mockApi, signIn } from './api'

test.use({ locale: 'en-GB' })

test('mobile sign-in follows the browser, switches in place and remembers a manual selection', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 })
  const unexpected = await mockApi(page, {
    'GET /auth/external': () => ({ body: [] }),
    'POST /auth/login': () => ({ status: 401, body: { error: 'Email hoặc mật khẩu không đúng.' } }),
  })
  await page.goto('/login')
  await expect(page).toHaveTitle('Sign in · JLPT Trainer')
  await page.getByLabel('Email').fill(account.email)
  await page.getByLabel('Password', { exact: true }).fill('Password1')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByRole('alert')).toHaveText('Incorrect email or password.')
  await page.getByRole('button', { name: 'Language settings' }).click()
  await page.getByRole('combobox', { name: 'Interface' }).selectOption('vi')
  await expect(page.getByRole('alert')).toHaveText('Email hoặc mật khẩu không đúng.')
  await expect(page.getByLabel('Email')).toHaveValue(account.email)
  await expect(page).toHaveTitle('Đăng nhập · JLPT Trainer')
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Tùy chọn ngôn ngữ' })).toBeFocused()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Đăng nhập' })).toBeVisible()
  expect(unexpected).toEqual([])
})

test('switching interface and meanings preserves a revealed card and submits one original grade', async ({ page }) => {
  await signIn(page)
  await page.setViewportSize({ width: 390, height: 844 })
  const grades: number[] = []
  let loads = 0
  const unexpected = await mockApi(page, {
    'GET /reviewcards/due': () => {
      loads++
      return { body: [{ reviewCardId: 'c1', cardType: 0, referenceId: 'v1', repetitions: 0, nextReviewDate: '2026-12-01T00:00:00Z' }] }
    },
    'GET /vocabs/v1': () => ({ body: { id: 'v1', word: '犬', reading: 'いぬ', meaning: 'con chó', level: 5, hasImage: false } }),
    'POST /reviewcards/c1/review': request => {
      grades.push(request.postDataJSON().grade)
      return { body: { reviewCardId: 'c1', intervalDays: 1, nextReviewDate: '2026-12-23T00:00:00Z' } }
    },
  })
  await page.goto('/review')
  await page.getByRole('button', { name: 'Show answer' }).click()
  await expect(page.getByRole('heading', { name: 'dog' })).toBeVisible()
  await page.getByRole('button', { name: 'Language settings' }).click()
  await page.getByLabel('Card meanings').selectOption('both')
  await page.getByRole('combobox', { name: 'Interface' }).selectOption('vi')
  await expect(page.getByRole('heading', { name: 'con chó · dog' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.keyboard.press('Escape')
  expect(loads).toBe(1)
  await page.keyboard.press('3')
  await expect(page.getByRole('heading', { name: 'Hoàn thành lượt ôn' })).toBeVisible()
  expect(grades).toEqual([2])
  await page.reload()
  await page.getByRole('button', { name: 'Hiện đáp án' }).click()
  await expect(page.getByRole('heading', { name: 'con chó · dog' })).toBeVisible()
  expect(unexpected).toEqual([])
})

test('English game labels send the original selected answer', async ({ page }) => {
  await signIn(page)
  await mockApi(page, {})
  await page.goto('/battle/climb')
  await page.getByRole('button', { name: 'Sample' }).click()
  await page.getByRole('button', { name: 'Start' }).click()
  const words: Record<string, string> = {
    猫: 'cat', 犬: 'dog', 花: 'flower', 月: 'moon', 雨: 'rain', 雪: 'snow', 空: 'sky', 水: 'water',
    山: 'mountain', 川: 'river', 海: 'sea', 風: 'wind', 鳥: 'bird', 星: 'star', 木: 'tree', 魚: 'fish',
  }
  const prompt = await page.locator('h1').innerText()
  await page.locator('.options button').filter({ hasText: words[prompt] }).click()
  await expect(page.getByText(`${prompt} · ${words[prompt]}`)).toBeVisible()
  await expect(page.getByText('Combo ×1')).toBeVisible()
})

test('the libraries show English meanings and examples, and Vietnamese readers download neither', async ({ page }) => {
  await signIn(page)
  await page.addInitScript(() => { localStorage.setItem('jlpt_placement_seen:user-1', '1') })
  const downloads: string[] = []
  page.on('request', request => { if (/glossary|examples\.en/.test(request.url())) downloads.push(request.url()) })
  const paged = (item: object) => ({ body: { items: [item], totalCount: 1, pageNumber: 1, pageSize: 20, totalPages: 1 } })
  const unexpected = await mockApi(page, {
    'GET /auth/me': () => ({ body: { canManageCatalog: false } }),
    'GET /vocabs': () => paged({ id: 'v1', word: '挨拶', reading: 'あいさつ', meaning: 'lời chào', level: 3, hasImage: false,
      exampleSentence: '彼女はにっこり挨拶をした。', exampleSentenceMeaning: 'Cô ấy mỉm cười chào đón chúng tôi.' }),
    'GET /grammarpoints': () => paged({ id: 'g1', pattern: '〜こと（chỉ dẫn）', level: 3,
      meaning: 'Phải làm V hoặc không được làm V. Dùng Vる hoặc Vない + こと trong nội quy và hướng dẫn viết.',
      exampleSentence: 'りんごを一つだけ買いました。', exampleSentenceMeaning: 'Tôi chỉ mua một quả táo.' }),
  })
  await page.goto('/vocabs')
  await expect(page.getByText('greeting; salutation')).toBeVisible()
  await expect(page.getByText('She greeted us with a smile.')).toBeVisible()
  await page.goto('/grammar')
  await expect(page.getByRole('heading', { name: '〜こと (instruction)' })).toBeVisible()
  await expect(page.getByText('Use Vる or Vない + こと in written rules and instructions.')).toBeVisible()
  await expect(page.getByText('I bought just one apple.')).toBeVisible()
  await page.getByRole('button', { name: 'Language settings' }).click()
  await page.getByRole('combobox', { name: 'Interface' }).selectOption('vi')
  await expect(page.getByText('Tôi chỉ mua một quả táo.')).toBeVisible()

  downloads.length = 0
  await page.goto('/vocabs')
  await expect(page.getByText('Cô ấy mỉm cười chào đón chúng tôi.')).toBeVisible()
  expect(downloads).toEqual([])
  expect(unexpected).toEqual([])
})
