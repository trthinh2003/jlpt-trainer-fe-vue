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
  await page.goto('/battle/lanterns')
  await page.getByRole('button', { name: 'Mẫu' }).click()
  await page.getByRole('button', { name: 'Bắt đầu' }).click()
  await expect(page.getByText(/Chạm vào đáp án để thắp đèn/)).toBeVisible()
  await answer(page, true)
  await expect(page.getByText('Đèn 1/10')).toBeVisible()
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

test('collects only one lantern per trip and can continue with shortcuts', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 844, height: 390 })
  await startSample(page, '/battle/lanterns')
  await expect(page.locator('.stage canvas')).toBeVisible({ timeout: 15_000 })
  const prompt = (await page.locator('h1').textContent())!
  const lanterns = page.getByRole('group', { name: 'Đèn lồng' })
  await lanterns.getByRole('button', { name: words[prompt], exact: true }).click()
  await expect(page.getByText('Đèn 1/10')).toBeVisible()
  await answer(page, true)
  await expect(page.getByText('Đèn 2/10')).toBeVisible()
  // Holding the same diagonal must not walk straight into the next question.
  const next = (await page.locator('h1').textContent())!
  await page.keyboard.down('w')
  await page.keyboard.down('a')
  await expect(page.getByText(next + ' · ' + words[next])).toBeVisible()
  await page.keyboard.up('a')
  await page.keyboard.up('w')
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

  test('keeps the whole hero in view when the phone turns inside the dressing room', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('kotoba.stage.v1', '2d'))
    await signIn(page)
    await mockApi(page, {})
    await page.goto('/battle')
    await page.getByRole('button', { name: 'Phòng thay đồ' }).click()
    const room = page.getByRole('dialog', { name: 'Phòng thay đồ' })
    for (const size of [{ width: 390, height: 844 }, { width: 844, height: 390 }, { width: 568, height: 320 }]) {
      await page.setViewportSize(size)
      await room.getByRole('button', { name: 'Nguyên bản' }).click()
      await expect(room.locator('.doll')).toBeInViewport({ ratio: .99 })
      await room.getByRole('button', { name: 'Nơ lụa' }).click()
      await expect(room.locator('.doll')).toBeInViewport({ ratio: .99 })
      await expect(room.getByRole('button', { name: 'Mặc vào trận' })).toBeInViewport({ ratio: .99 })
    }
  })
})

const longChoices = [
  'sự chuẩn bị sẵn sàng cho một việc quan trọng',
  'việc thay đổi kế hoạch vào phút cuối',
  'sự đồng ý của toàn thể thành viên',
  'việc kiểm tra thông tin trước khi công bố',
]
const festivalRound = {
  id: 'festival', level: 3, phase: 'playing', health: [100, 10], combo: 0, remainingMs: 45000,
  question: { id: 'last', prompt: '準備', choices: longChoices }, answers: [],
}

async function startFestival(page: Page) {
  await signIn(page)
  await mockApi(page, { 'POST /battles': () => ({ body: festivalRound }) })
  await page.goto('/battle/lanterns')
  await page.getByRole('button', { name: 'N3', exact: true }).click()
  await page.getByRole('button', { name: 'Bắt đầu' }).click()
  await expect(page.locator('.stage button')).toHaveCount(4, { timeout: 15_000 })
}

test('keeps the runner at the chosen lantern until the answer arrives, then celebrates', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 844, height: 390 })
  await startFestival(page)
  const choice = longChoices[0]
  const requests: number[] = []
  let release!: () => void
  const checked = new Promise<void>(resolve => { release = resolve })
  await page.route('**/api/battles/festival/answers', async route => {
    requests.push(route.request().postDataJSON().choiceId)
    await Promise.all([checked, new Promise(resolve => setTimeout(resolve, 900))])
    await route.fulfill({ json: {
      ...festivalRound, phase: 'won', health: [100, 0], question: null,
      answers: [{ prompt: '準備', choice, meaning: choice, right: true, special: false, responseMs: 950 }],
    } })
  })
  // The center of the deck is muted wood. The face and hair introduce bright pixels.
  async function centerHasRunner() {
    const box = (await page.locator('.stage').boundingBox())!
    const clip = { x: box.x + box.width / 2 - 20, y: box.y + box.height * .43 - 20, width: 40, height: 40 }
    const png = await page.screenshot({ clip })
    return page.evaluate(async bytes => {
      const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)], { type: 'image/png' }))
      const ctx = document.createElement('canvas').getContext('2d')!
      ctx.drawImage(bitmap, 0, 0)
      bitmap.close()
      const pixels = ctx.getImageData(0, 0, 40, 40).data
      return pixels.filter((value, i) => i % 4 === 0 && value > 220).length > 80
    }, Array.from(png))
  }
  await expect.poll(centerHasRunner, { timeout: 15_000 }).toBe(true)
  await page.locator('.stage button').first().click()
  try {
    await expect(page.locator('.options button').first()).toBeDisabled()
    await page.keyboard.press('2')
    await expect.poll(centerHasRunner, { timeout: 15_000 }).toBe(false)
  } finally {
    release()
  }
  await expect(page.getByText('Sáng cả lễ hội!')).toBeVisible()
  await expect(page.locator('.stage')).toHaveAccessibleName(/Đèn lồng.*chiến thắng/i)
  expect(requests).toEqual([0])
})

test('leaves the old lantern after a 503 and a resync of the same question', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await startFestival(page)
  const requests: number[] = []
  await page.route('**/api/battles/festival', route => route.fulfill({ json: festivalRound }))
  await page.route('**/api/battles/festival/answers', route => {
    requests.push(route.request().postDataJSON().choiceId)
    if (requests.length === 1) return route.fulfill({ status: 503, json: {} })
    return route.fulfill({ json: {
      ...festivalRound, health: [80, 10],
      question: { ...festivalRound.question, id: 'next', prompt: '確認' },
      answers: [{ prompt: '準備', choice: longChoices[1], meaning: longChoices[0], right: false, special: false, responseMs: 1500 }],
    } })
  })
  await page.locator('.stage button').first().click()
  await page.getByRole('button', { name: 'Đồng bộ lại' }).click()
  await expect(page.locator('.stage button').first()).toBeEnabled()
  await expect(page.locator('h1')).toHaveText('準備')
  // Head right and up toward lantern 2. The first step must not collect lantern 1 again.
  await page.keyboard.down('d')
  await page.keyboard.down('w')
  await expect(page.locator('h1')).toHaveText('確認')
  await page.keyboard.up('w')
  await page.keyboard.up('d')
  expect(requests).toEqual([0, 1])
})

test.describe('festival labels on touch screens', () => {
  test.use({ hasTouch: true })
  test('matches lamp numbers to complete answers on small screens', async ({ page }) => {
    await page.addInitScript(() => { Element.prototype.requestFullscreen = () => Promise.reject() })
    await startFestival(page)
    for (const [width, height] of [[1366, 700], [320, 568], [390, 844], [568, 320], [844, 390]]) {
      await page.setViewportSize({ width, height })
      await expect(page.getByText(/WASD/)).not.toBeVisible()
      await expect(page.locator('.options button').last()).toBeInViewport({ ratio: 1 })
      for (const [index, choice] of longChoices.entries()) {
        const lamp = page.locator('.stage button').nth(index)
        await expect(lamp).toHaveAccessibleName(choice)
        await expect(lamp).toBeInViewport({ ratio: 1 })
        await expect(lamp.locator('kbd')).toHaveText(String(index + 1))
        await expect(page.locator('.options kbd').nth(index)).toBeVisible()
        await expect(page.locator('.options button').nth(index)).toContainText(choice)
        if (width === 1366) {
          await expect(lamp.locator('span')).toBeVisible()
          expect(await lamp.locator('span').evaluate(el => el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth)).toBe(true)
        } else {
          await expect(lamp.locator('span')).toBeHidden()
        }
      }
    }
  })
})
