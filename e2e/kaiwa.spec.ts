import { expect, test, type Page } from '@playwright/test'
import { talks, type PersonId } from '../src/features/kaiwa/talks'
import { mockApi, signIn } from './api'

test.use({ reducedMotion: 'reduce', viewport: { width: 844, height: 390 } })

/** The natural answer comes first, followed by the others. */
const answers = (id: PersonId, turn: number) => [...talks[id].turns[turn]!.choices].sort((a, b) => b.fit - a.fit)
const bare = (ja: string) => ja.replace(/\[([^|\]]+)\|[^\]]+\]/g, '$1')
const panel = (page: Page) => page.getByRole('region', { name: 'Hội thoại' })
async function answer(page: Page, ja: string) {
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

test('the 2D version plays a whole conversation and remembers it', async ({ page }) => {
  await signIn(page)
  await mockApi(page, {})
  await page.goto('/kaiwa')
  await page.getByRole('link', { name: 'Chỉ đường cho bà cụ' }).click()
  for (const turn of talks.granny.turns.keys()) {
    await answer(page, answers('granny', turn)[0]!.ja)
    await page.keyboard.press('Enter')
  }
  await expect(panel(page)).toContainText('Bạn trả lời tự nhiên ngay từ đầu')
  await page.getByRole('button', { name: 'Chào tạm biệt' }).click()
  await expect(page.getByRole('link', { name: 'Chỉ đường cho bà cụ' })).toContainText('Đã xong, tự nhiên cả bài')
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
