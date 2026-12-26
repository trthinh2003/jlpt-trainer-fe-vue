import { expect, test, type Page } from '@playwright/test'
import { mockApi, signIn } from './api'

test.use({ reducedMotion: 'reduce', viewport: { width: 844, height: 390 } })

const nouns = [['本', 'ほん', 'sách'], ['車', 'くるま', 'xe hơi'], ['駅', 'えき', 'nhà ga'], ['窓', 'まど', 'cửa sổ'],
  ['机', 'つくえ', 'cái bàn'], ['傘', 'かさ', 'cái ô'], ['朝', 'あさ', 'buổi sáng'], ['夜', 'よる', 'buổi tối']]
const vocabs = nouns.map(([word, reading, meaning], i) => ({
  id: 'v' + i, word, reading, meaning, level: 5, hasImage: false, exampleSentence: word + 'です。', exampleSentenceMeaning: 'Câu ví dụ ' + i,
}))
const samples: Record<string, string> = {
  猫: 'Mèo', 犬: 'Chó', 花: 'Hoa', 月: 'Mặt trăng', 雨: 'Mưa', 雪: 'Tuyết', 空: 'Bầu trời', 水: 'Nước',
  山: 'Núi', 川: 'Sông', 海: 'Biển', 風: 'Gió', 鳥: 'Chim', 星: 'Ngôi sao', 木: 'Cây', 魚: 'Cá',
}
const meanings: Record<string, string> = { ...samples, ...Object.fromEntries(vocabs.map(({ word, meaning }) => [word, meaning])) }

const options = (page: Page) => page.locator('.options button')

async function answer(page: Page, right: boolean) {
  const word = (await page.locator('h1').textContent())!
  const good = options(page).filter({ hasText: meanings[word] })
  await (right ? good : options(page).filter({ hasNotText: meanings[word] }).first()).click()
  await expect(page.getByRole('button', { name: 'Tiếp tục' })).toBeFocused()
  return word
}

test('grows due words first, brings a missed word back and never touches the review schedule', async ({ page }) => {
  await signIn(page)
  const added: unknown[] = []
  const counted: string[] = []
  const unexpected = await mockApi(page, {
    'GET /reviewcards/due': () => ({ body: [{ reviewCardId: 'c0', cardType: 0, referenceId: 'v0', repetitions: 1, nextReviewDate: '2026-01-01T00:00:00Z' }] }),
    'GET /vocabs': () => ({ body: { items: vocabs, totalCount: vocabs.length, pageNumber: 1, pageSize: 20 } }),
    'GET /vocabs/v0': () => ({ body: vocabs[0] }),
    'PUT /dashboard/garden-plays/:id': (request) => {
      counted.push(request.url().split('/').at(-1)!)
      return { status: counted.length === 1 ? 503 : 200 }
    },
    'POST /reviewcards/batch': (request) => {
      added.push(request.postDataJSON())
      return { body: { addedIds: request.postDataJSON().referenceIds, alreadyAddedIds: [], missingIds: [] } }
    },
  })
  await page.goto('/battle/garden')
  await page.getByRole('button', { name: 'Bắt đầu trồng' }).click()

  expect(await answer(page, false)).toBe('本')
  await expect(page.getByText('Chưa đúng, xem lại nhé')).toBeVisible()
  await expect(page.getByText('ほん')).toBeVisible()
  const order = []
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Enter')
    order.push(await answer(page, true))
  }
  expect(order.indexOf('本')).toBe(2)
  await page.keyboard.press('Enter')
  await expect(page.getByText('Cả vườn đã nở hoa!')).toBeVisible()
  await expect(page.getByText('Nhớ ngay 5/6 từ')).toBeVisible()

  const flower = page.getByRole('button', { name: 'Xem lại 本' })
  await expect(flower).toBeVisible({ timeout: 15_000 })
  await flower.click()
  const note = page.getByRole('region', { name: 'Thẻ từ' })
  await expect(note).toContainText('Câu ví dụ 0')
  await page.keyboard.press('Escape')
  await expect(note).toBeHidden()

  await expect(page.getByText('Đến hạn ôn')).toHaveCount(1)
  await page.getByRole('checkbox').first().check()
  await page.getByRole('button', { name: 'Thêm vào bộ ôn (1)' }).click()
  await expect(page.getByText('Đã thêm')).toBeVisible()
  expect(added).toHaveLength(1)
  expect(counted).toHaveLength(2)
  expect(new Set(counted).size).toBe(1)
  expect(unexpected).toEqual([])
})

test('answers by keyboard, fits every screen and keeps playing without 3D', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return /webgl/.test(kind) ? null : Reflect.apply(original, this, [kind, ...rest])
    } as typeof original
  })
  await signIn(page)
  const unexpected = await mockApi(page, {})
  await page.goto('/battle/garden')
  await page.getByRole('button', { name: 'Mẫu' }).click()
  await page.getByRole('button', { name: 'Bắt đầu trồng' }).click()
  for (const [width, height] of [[844, 390], [568, 320], [390, 844], [320, 568], [1366, 768]]) {
    await page.setViewportSize({ width, height })
    await expect(options(page).last()).toBeInViewport({ ratio: 1 })
    const word = (await page.locator('h1').textContent())!
    const choices = await options(page).allTextContents()
    await page.keyboard.press(String(choices.findIndex(text => text.endsWith(samples[word])) + 1))
    await expect(page.getByText('Đúng rồi, hoa nở!')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Tiếp tục' })).toBeInViewport({ ratio: 1 })
    await page.getByRole('button', { name: 'Tiếp tục' }).click()
  }
  await page.getByRole('button', { name: /^Xem lại/ }).first().click()
  await expect(page.getByRole('region', { name: 'Thẻ từ' })).toBeInViewport({ ratio: 1 })
  await page.getByRole('button', { name: 'Nghỉ tay' }).click()
  await expect(page.getByRole('button', { name: 'Bắt đầu trồng' })).toBeVisible()
  expect(unexpected).toEqual([])
})
