import { expect, test, type Page } from '@playwright/test'
import { answer, startSample, words } from './play'

const status = (page: Page) => page.locator('.quiz p[aria-live]')
const steps = (page: Page, count: number) => expect(page.getByText(`Chặng ${count}/10`)).toBeVisible({ timeout: 30_000 })
async function indexOf(page: Page, right: boolean) {
  const prompt = (await page.getByRole('heading', { level: 1 }).textContent())!
  const choices = await page.locator('.options button').evaluateAll(buttons => buttons.map(button => button.lastChild!.textContent!.trim()))
  return choices.findIndex(choice => (choice === words[prompt]) === right)
}

test('steers into a lane first and scores at the gate', async ({ page }) => {
  await startSample(page, '/battle/race')
  await expect(page.locator('.stage canvas')).toBeVisible({ timeout: 15_000 })
  await steps(page, 0)
  const lanes = page.locator('.options button')
  const wrong = await indexOf(page, false)
  const right = await indexOf(page, true)
  // Changing the lane before the gate costs nothing.
  await expect(async () => {
    await page.keyboard.press(String(wrong + 1))
    await expect(lanes.nth(wrong)).toHaveAttribute('aria-pressed', 'true', { timeout: 500 })
  }).toPass({ timeout: 20_000 })
  await page.keyboard.press(String(right + 1))
  await expect(lanes.nth(right)).toHaveAttribute('aria-pressed', 'true')
  await expect(lanes.nth(wrong)).toHaveAttribute('aria-pressed', 'false')
  await expect(page.getByText('Chặng 0/10')).toBeVisible()
  await steps(page, 1)
  await expect(status(page)).toContainText('Tăng tốc!')
  await expect(page.getByLabel('Còn 5 tim')).toBeVisible()
  // The next gate starts without a lane.
  await expect(page.locator('.options [aria-pressed=true]')).toHaveCount(0)
})

test.describe('without animation', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })

  test('answers at once, finishes the race and keeps the chosen track', async ({ page }) => {
    await startSample(page, '/battle/race')
    for (let i = 0; i < 8; i++) await answer(page, true)
    await expect(page.locator('.caption')).toContainText('Về đích hạng nhất!')
    await page.getByRole('button', { name: 'Phố đêm' }).click()
    await page.reload()
    await expect(page.getByRole('button', { name: 'Phố đêm' })).toHaveAttribute('aria-pressed', 'true')
  })

  test('breaks down after five mistakes', async ({ page }) => {
    await startSample(page, '/battle/race')
    for (let i = 0; i < 5; i++) await answer(page, false)
    await expect(page.locator('.caption')).toContainText('Xe hỏng mất rồi!')
    await expect(page.getByLabel('Còn 0 tim')).toBeVisible()
  })

  test('fits every screen without covering the controls', async ({ page }) => {
    await startSample(page, '/battle/race')
    for (const [width, height] of [[568, 320], [844, 390], [320, 568], [390, 844], [768, 1024], [1366, 768]]) {
      await page.setViewportSize({ width, height })
      await expect(page.locator('.options button').last()).toBeInViewport({ ratio: 1 })
      const [bar, controls, word, stage] = await Promise.all(
        ['.hud > div:nth-child(2)', '.controls', 'h1', '.stage'].map(async part => (await page.locator(part).boundingBox())!))
      const apart = bar.x + bar.width <= controls.x + 1 || bar.y >= controls.y + controls.height - 1
      expect(apart, `${width}x${height}`).toBe(true)
      expect(word.y, `${width}x${height}`).toBeGreaterThanOrEqual(stage.y - 1)
      expect(stage.height).toBeGreaterThan(110)
    }
  })
})

test('stays playable without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith('webgl') ? null : (original as (...args: unknown[]) => unknown).call(this, type, ...rest)
    } as typeof original
  })
  await startSample(page, '/battle/race')
  await expect(page.getByText('Chọn đáp án để tăng tốc')).toBeVisible()
  await answer(page, true)
  await steps(page, 1)
})
