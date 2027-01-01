import { expect, test, type Page } from '@playwright/test'
import { talks, type PersonId } from '../src/features/kaiwa/talks'
import { mockApi, signIn } from './api'

test.use({ reducedMotion: 'reduce', viewport: { width: 844, height: 390 } })

/** The natural answer comes first, followed by the others. */
const answers = (id: PersonId, turn: number) => [...talks[id].turns[turn]!.choices].sort((a, b) => b.fit - a.fit)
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
  await page.getByRole('link', { name: 'Ra phố' }).click()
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
    'GET /vocabs': () => ({ body: { items: [{ id: 'bridge', word: '橋', reading: 'はし' }], totalPages: 1 } }),
    'GET /grammarpoints': () => ({ body: { items: [], totalPages: 1 } }),
    'POST /reviewcards/batch': () => ({ body: { addedIds: ['bridge'], alreadyAddedIds: [], missingIds: [] } }),
  })
  await page.goto('/kaiwa')
  await page.getByRole('link', { name: 'Chỉ đường cho bà cụ' }).click()
  for (const turn of talks.granny.turns.keys()) {
    await answer(page, answers('granny', turn)[0]!.ja)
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
  await expect.poll(() => sent).toEqual([{ results: [{ id: 'granny', slips: 0 }] }, 'study day'])
  expect(secondsAgo).toMatch(/^\d{1,2}$/)
  expect(unexpected).toEqual([])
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
