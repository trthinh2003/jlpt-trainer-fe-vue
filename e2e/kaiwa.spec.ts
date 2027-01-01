import { expect, test, type Page } from '@playwright/test'
import { findTalk } from '../src/features/kaiwa/talks'
import { mockApi, signIn } from './api'

test.use({ reducedMotion: 'reduce', viewport: { width: 844, height: 390 } })

/** The natural answer comes first, followed by the others. */
const answers = (id: string, turn: number) => [...findTalk(id)!.turns[turn]!.choices].sort((a, b) => b.fit - a.fit)
const bare = (ja: string) => ja.replace(/\[([^|\]]+)\|[^\]]+\]/g, '$1')
const panel = (page: Page) => page.getByRole('region', { name: 'Hội thoại' })
async function answer(page: Page, ja: string) {
  await expect(panel(page).locator('.choices button')).toHaveCount(3)
  const shown = await panel(page).locator('.choices button').evaluateAll(buttons => buttons.map((button) => {
    const copy = button.cloneNode(true) as HTMLElement
    copy.querySelectorAll('rt, i').forEach(extra => extra.remove())
    return copy.textContent!.trim()
  }))
  expect(shown).toContain(bare(ja))
  await page.keyboard.press(String(shown.indexOf(bare(ja)) + 1))
}

test('a walk through the street leads to a conversation by mouse and keyboard', async ({ page }) => {
  // The whole street is drawn without a GPU on CI.
  test.slow()
  await signIn(page)
  await mockApi(page, {})
  await page.goto('/kaiwa')
  await page.getByRole('link', { name: 'Đi dạo', exact: true }).click()
  const florist = page.locator('[data-id=florist]')
  await expect(florist).toBeVisible({ timeout: 30_000 })

  const before = await florist.getAttribute('style')
  await page.mouse.move(400, 200)
  await page.mouse.move(460, 200, { steps: 4 })
  await expect(florist).not.toHaveAttribute('style', before!)

  // The mouse turns the camera until Tab or Esc brings the pointer back.
  await page.keyboard.press('Tab')
  await page.locator('summary').click()
  await page.getByRole('button', { name: 'Mua hoa tặng mẹ', exact: true }).click()
  await expect(panel(page)).toContainText('さん', { timeout: 30_000 })
  await page.keyboard.press('Escape')
  await expect(panel(page)).toHaveCount(0)
  await expect(page.locator('.prompt')).toContainText('Nói chuyện với')
  await page.keyboard.press('e')
  await expect(panel(page)).toBeVisible()
  const [natural, , clumsy] = answers('florist', 0)
  await answer(page, clumsy!.ja)
  await expect(panel(page).getByRole('status')).toContainText(clumsy!.why[0])
  await page.keyboard.press('e')
  await expect(panel(page).getByRole('button', { disabled: true })).toHaveCount(1)
  await answer(page, natural!.ja)
  await expect(panel(page).getByRole('status')).toContainText('Rất tự nhiên')
})

test.describe('on a phone', () => {
  test.use({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 800 } })

  test('fingers walk and look around before and after a conversation', async ({ page }) => {
    test.slow()
    // A phone with a stylus claims to have a mouse as well.
    await page.addInitScript(() => {
      const real = window.matchMedia.bind(window)
      window.matchMedia = query => query === '(any-pointer: fine)' ? real('all') : real(query)
    })
    await signIn(page)
    await mockApi(page, {})
    await page.goto('/kaiwa/station')
    const map = page.locator('.map')
    await expect(map).toBeVisible({ timeout: 30_000 })

    type Finger = { id: number; x: number; y: number }
    const cdp = await page.context().newCDPSession(page)
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', ...touchPoints: Finger[]) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
    const at = (part: string) => map.locator(part).getAttribute('transform')
    async function swipe() {
      const before = await at('.view'), from = page.viewportSize()!.width * .6
      await touch('touchStart', { id: 1, x: from, y: 250 })
      for (const far of [20, 50, 80]) await touch('touchMove', { id: 1, x: from + far, y: 250 })
      await touch('touchEnd')
      await expect.poll(() => at('.view')).not.toBe(before)
    }
    await swipe()
    await page.locator('summary').tap()
    await page.getByRole('button', { name: 'Mua hai nắm cơm cá hồi', exact: true }).tap()
    await expect(panel(page)).toContainText('さん', { timeout: 30_000 })
    await panel(page).locator('.leave').tap()
    await expect(panel(page)).toHaveCount(0)
    expect(await page.evaluate(() => document.pointerLockElement)).toBeNull()
    await swipe()

    await page.setViewportSize({ width: 800, height: 390 })
    await swipe()

    // The left thumb still pushes while the right one taps on the button.
    const thumb = { id: 1, x: 120, y: 250 }, button = (await page.locator('.prompt').boundingBox())!
    const tap = { id: 2, x: button.x + button.width / 2, y: button.y + button.height / 2 }
    await touch('touchStart', thumb)
    await touch('touchMove', { ...thumb, y: 230 })
    await touch('touchStart', { ...thumb, y: 230 }, tap)
    await touch('touchEnd', tap)
    await expect(panel(page)).toBeVisible()
    await touch('touchEnd')
    await panel(page).locator('.leave').tap()
    await expect(panel(page)).toHaveCount(0)

    const view = await at('.view')
    await touch('touchStart', thumb)
    await touch('touchMove', { ...thumb, y: 290 })
    const ground = await at('image')
    await expect.poll(() => at('image')).not.toBe(ground)
    await touch('touchStart', { ...thumb, y: 290 }, { id: 2, x: 560, y: 200 })
    await touch('touchMove', { ...thumb, y: 290 }, { id: 2, x: 620, y: 200 })
    await expect.poll(() => at('.view')).not.toBe(view)
    await touch('touchEnd')
    await expect(page.locator('.held')).toHaveCount(0)
  })
})

test('the 2D version plays a whole conversation and keeps it in the account', async ({ page }) => {
  await signIn(page)
  const sent: unknown[] = []
  let online = false
  let secondsAgo = ''
  const unexpected = await mockApi(page, {
    'GET /talk-results': () => ({ body: [{ id: 'clerk', slips: 2 }] }),
    'PUT /talk-results': (request) => {
      if (!online) return { status: 503 }
      sent.push(request.postDataJSON())
      return { status: 204 }
    },
    'PUT /dashboard/talk-plays/:id': (request) => {
      secondsAgo = new URL(request.url()).searchParams.get('secondsAgo')!
      sent.push('study day')
      return { status: 204 }
    },
    'GET /vocabs': () => ({ body: { items: [{ id: 'station', word: '駅', reading: 'えき' }], totalPages: 1 } }),
    'GET /grammarpoints': () => ({ body: { items: [], totalPages: 1 } }),
    'POST /reviewcards/batch': () => ({ body: { addedIds: ['station'], alreadyAddedIds: [], missingIds: [] } }),
  })
  await page.goto('/kaiwa')
  await page.getByRole('link', { name: 'Chỉ đường cho bà cụ' }).click()
  for (const turn of findTalk('granny5')!.turns.keys()) {
    await answer(page, answers('granny5', turn)[0]!.ja)
    await page.keyboard.press('Enter')
  }
  await expect(panel(page)).toContainText('Bạn trả lời tự nhiên ngay từ đầu')
  await panel(page).getByRole('button', { name: 'Thêm cả bài vào bộ ôn' }).click()
  await expect(panel(page)).toContainText('Đã thêm 1 thẻ vào bộ ôn.')
  await page.getByRole('button', { name: 'Chào tạm biệt' }).click()
  await expect(page.getByRole('link', { name: 'Chỉ đường cho bà cụ' })).toContainText('Đã xong, tự nhiên cả bài')
  await expect(page.getByRole('link', { name: 'Mua hai nắm cơm cá hồi' })).toContainText('Đã xong, thử lại 2 lần')
  await expect(page.getByRole('alert')).toContainText('Kết quả vẫn nằm trên máy này.')
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('Kết quả vẫn nằm trên máy này.')
  online = true
  await page.getByRole('button', { name: 'Thử lại' }).click()
  await expect(page.getByRole('alert')).toHaveCount(0)
  await expect.poll(() => sent).toEqual([{ results: [{ id: 'granny5', slips: 0 }] }, 'study day'])
  expect(secondsAgo).toMatch(/^\d{1,2}$/)
  expect(unexpected).toEqual([])
})

test('the learner picks a place and a level, and both stay', async ({ page }) => {
  await signIn(page)
  const unexpected = await mockApi(page, { 'GET /talk-results': () => ({ body: [{ id: 'dango4', slips: 0 }, { id: 'masks4', slips: 0 }] }) })
  await page.goto('/kaiwa')
  await expect(page.getByRole('radio', { name: 'N5' })).toBeChecked()
  await page.getByRole('button', { name: 'Đêm lễ hội' }).click()
  await expect(page.getByRole('link', { name: 'Mua ba xiên dango' })).toBeVisible()
  await page.getByText('N4', { exact: true }).click()
  await expect(page.getByRole('link', { name: 'Ăn thử rồi mua dango' })).toContainText('Đã xong')
  await page.reload()
  await expect(page.getByRole('radio', { name: 'N4' })).toBeChecked()

  // A mixed visit starts with what is left.
  await page.getByText('Trộn', { exact: true }).click()
  await expect(page.getByRole('link', { name: 'Mua ba xiên dango' })).toContainText('N5')
  await page.getByRole('link', { name: 'Bản 2D nhẹ máy' }).click()
  await page.getByRole('button', { name: 'Mua ba xiên dango' }).click()
  for (const turn of findTalk('dango5')!.turns.keys()) {
    await answer(page, answers('dango5', turn)[0]!.ja)
    await page.keyboard.press('Enter')
  }
  await page.getByRole('button', { name: 'Chào tạm biệt' }).click()
  await page.getByRole('link', { name: 'Về trang Hội thoại' }).click()
  await expect(page.getByRole('button', { name: 'Đêm lễ hội' })).toHaveAttribute('aria-pressed', 'true')

  // On a new device the results of the account arrive after the page has opened.
  await page.evaluate(() => localStorage.removeItem('jlpt.kaiwa.v1.user-1'))
  await page.goto('/kaiwa/festival?view=flat')
  await expect(page.getByRole('button', { name: 'Mua mặt nạ cáo' })).toBeVisible()
  expect(unexpected.filter(call => !call.includes('talk'))).toEqual([])
})

test('a device without WebGL goes on in 2D', async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null })
  await signIn(page)
  await mockApi(page, {})
  await page.goto('/kaiwa/station')
  await expect(page.getByText('bạn đang ở bản 2D')).toBeVisible()
  await page.getByRole('button', { name: 'Mua hai nắm cơm cá hồi' }).click()
  await expect(panel(page)).toBeVisible()
})
