import { expect, test, type Page } from '@playwright/test'
import { mockApi, signIn } from './api'

// Machines without a GPU draw 3D frames slowly. Most tests check rules, so they skip the animation.
test.use({ contextOptions: { reducedMotion: 'reduce' } })

const words: Record<string, string> = {
  猫: 'Mèo', 犬: 'Chó', 花: 'Hoa', 月: 'Mặt trăng', 雨: 'Mưa', 雪: 'Tuyết', 空: 'Bầu trời', 水: 'Nước',
  山: 'Núi', 川: 'Sông', 海: 'Biển', 風: 'Gió', 鳥: 'Chim', 星: 'Ngôi sao', 木: 'Cây', 魚: 'Cá',
}

async function answer(page: Page, right: boolean) {
  const prompt = (await page.getByRole('heading', { level: 1 }).textContent())!
  const choices = await page.locator('.options button').evaluateAll(
    buttons => buttons.map(button => button.lastChild!.textContent!.trim()))
  await page.keyboard.press(String(choices.findIndex(choice => (choice === words[prompt]) === right) + 1))
  await expect(page.getByText(`${prompt} · ${words[prompt]}`).or(page.getByLabel('Kết quả trận đấu'))).toBeVisible()
}

async function startSample(page: Page, path: string) {
  await signIn(page)
  await mockApi(page, {})
  await page.goto(path)
  await page.getByRole('button', { name: 'Mẫu' }).click()
  await page.getByRole('button', { name: 'Bắt đầu' }).click()
}

test('climbs one branch per right answer, two on a combo, and loses a heart on a mistake', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await startSample(page, '/battle/climb')
  await answer(page, true)
  await expect(page.getByText('Nấc 1/10')).toBeVisible()
  await answer(page, false)
  await expect(page.getByRole('img', { name: 'Còn 4 tim' })).toBeVisible()
  await expect(page.getByText('Nấc 1/10')).toBeVisible()
  await answer(page, true)
  await answer(page, true)
  await answer(page, true)
  await expect(page.getByText('Nấc 5/10')).toBeVisible()
  for (let i = 0; i < 4; i++) await answer(page, true)
  await expect(page.getByText('Saru lên tới nhà cây rồi!')).toBeVisible()
  await expect(page.getByText('8/9')).toBeVisible()
  await page.getByRole('button', { name: 'Chơi lại' }).click()
  await expect(page.getByText('Nấc 0/10')).toBeVisible()
  await expect(page.getByRole('img', { name: 'Còn 5 tim' })).toBeVisible()
  expect(errors).toEqual([])
})

test('drops the climber after five mistakes, with full animation', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await startSample(page, '/battle/climb')
  for (let i = 0; i < 5; i++) await answer(page, false)
  await expect(page.getByText('Saru rơi xuống đất rồi!')).toBeVisible()
  expect(errors).toEqual([])
})

test('remembers the flat stage and moves between games', async ({ page }) => {
  await signIn(page)
  await mockApi(page, {})
  await page.goto('/battle')
  const switcher = page.getByRole('button', { name: 'Sân đấu 3D' })
  await expect(page.locator('.stage canvas')).toBeVisible({ timeout: 15_000 })
  await switcher.click()
  await expect(page.locator('.stage .landscape')).toBeVisible()
  await page.reload()
  await expect(switcher).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('.stage canvas')).toHaveCount(0)
  const games = page.getByRole('navigation', { name: 'Chọn trò chơi' })
  await games.getByRole('link', { name: 'Khỉ leo cây' }).click()
  await expect(page).toHaveTitle('Khỉ leo cây · JLPT Trainer')
  await games.getByRole('link', { name: 'Đấu bạn bè' }).click()
  await expect(page).toHaveTitle('Đấu bạn bè · JLPT Trainer')
})

test('previews an outfit in 3D and keeps it', async ({ page }) => {
  await signIn(page)
  await mockApi(page, {})
  await page.goto('/battle')
  await page.getByRole('button', { name: 'Phòng thay đồ' }).click()
  const room = page.getByRole('dialog', { name: 'Phòng thay đồ' })
  await expect(room.locator('canvas')).toBeVisible({ timeout: 15_000 })
  await room.getByRole('button', { name: 'Thủy thủ' }).click()
  await room.getByRole('button', { name: 'Mặc vào trận' }).click()
  await expect(page.locator('dialog canvas')).toHaveCount(0)
  await page.reload()
  await page.getByRole('button', { name: 'Phòng thay đồ' }).click()
  await expect(room.getByRole('button', { name: 'Thủy thủ' })).toHaveAttribute('aria-pressed', 'true')
  await room.getByRole('button', { name: 'Hủy', exact: true }).click()
  // Boys get a uniform in place of the sailor dress.
  await page.getByRole('button', { name: 'Kuro', exact: true }).click()
  await page.getByRole('button', { name: 'Phòng thay đồ · Kuro' }).click()
  await expect(room.locator('canvas')).toBeVisible({ timeout: 15_000 })
  await expect(room.getByRole('button', { name: 'Thủy thủ' })).toHaveCount(0)
  await room.getByRole('button', { name: 'Đồng phục' }).click()
  await expect(room.getByRole('button', { name: 'Đồng phục' })).toHaveAttribute('aria-pressed', 'true')
})

test('fills the screen, stays full between games and ends when leaving them', async ({ page }) => {
  await signIn(page)
  await mockApi(page, {})
  await page.goto('/battle')
  const isFull = () => page.evaluate(() => document.fullscreenElement !== null)
  const button = page.getByRole('button', { name: 'Toàn màn hình' })
  await button.click()
  await expect.poll(isFull).toBe(true)
  await page.getByRole('link', { name: /Khỉ leo cây/ }).click()
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  expect(await isFull()).toBe(true)
  await page.getByRole('button', { name: 'Mẫu' }).click()
  await page.getByRole('button', { name: 'Bắt đầu' }).click()
  await answer(page, true)
  await expect(page.getByText('Nấc 1/10')).toBeVisible()
  await expect(page.locator('.options button').last()).toBeInViewport({ ratio: 1 })
  // Esc is handled by the browser, which only tells the page afterwards.
  await page.evaluate(() => document.exitFullscreen())
  await expect(button).toHaveAttribute('aria-pressed', 'false')
  await button.click()
  await expect.poll(isFull).toBe(true)
  await page.getByRole('link', { name: /Kho từ vựng/ }).click()
  await expect.poll(isFull).toBe(false)
})

test('stays playable without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith('webgl') ? null : Reflect.apply(original, this, [type, ...rest])
    } as typeof original
  })
  await startSample(page, '/battle')
  await expect(page.locator('.stage .landscape')).toBeVisible()
  await answer(page, true)
  await expect(page.getByText('Yuki · 90 HP')).toBeVisible()
  await page.goto('/battle/climb')
  await page.getByRole('button', { name: 'Mẫu' }).click()
  await page.getByRole('button', { name: 'Bắt đầu' }).click()
  await answer(page, true)
  await expect(page.locator('.stage li.done')).toHaveCount(1)
})

test('uses the viewport even when the browser denies fullscreen', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('kotoba.stage.v1', '2d')
    Element.prototype.requestFullscreen = () => Promise.reject(new Error('unavailable'))
  })
  await startSample(page, '/battle')
  for (const [width, height] of [[568, 320], [844, 390], [320, 568], [768, 1024], [1024, 768], [2560, 1080]]) {
    await page.setViewportSize({ width, height })
    const bounds = await page.locator('main.battle').boundingBox()
    expect(bounds).toMatchObject({ x: 0, y: 0, width, height })
    await expect(page.locator('.options button').last()).toBeInViewport({ ratio: 1 })
    await expect(page.getByRole('button', { name: 'Toàn màn hình' })).toBeInViewport({ ratio: 1 })
    expect((await page.locator('.stage').boundingBox())!.height).toBeGreaterThan(110)
  }
  await answer(page, true)
})

test.describe('touch devices', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  test('requests landscape on start and releases it on exit', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('kotoba.stage.v1', '2d')
      Object.defineProperties(screen.orientation, {
        lock: { value: async (value: string) => { document.body.dataset.lock = value } },
        unlock: { value: () => { delete document.body.dataset.lock } },
      })
    })
    await startSample(page, '/battle')
    await expect(page.locator('body')).toHaveAttribute('data-lock', 'landscape')
    await page.getByRole('button', { name: 'Toàn màn hình' }).click()
    await expect(page.locator('body')).not.toHaveAttribute('data-lock')
    await answer(page, true)
  })
})
