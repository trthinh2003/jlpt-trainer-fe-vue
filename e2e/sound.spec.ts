import { expect, test, type Page } from '@playwright/test'
import { mockApi, signIn } from './api'
import { answer, startSample } from './play'

test.use({ contextOptions: { reducedMotion: 'reduce' } })

/** Counts what the page plays, because a test cannot listen. */
const sounds = (page: Page) => page.evaluate(() => (window as unknown as { heard: { open: number; notes: number; tones: number } }).heard)
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const heard = { open: 0, notes: 0, tones: 0 }
    Object.assign(window, { heard })
    window.AudioContext = class extends AudioContext {
      constructor(options?: AudioContextOptions) {
        super(options)
        heard.open++
      }
      close() {
        heard.open--
        return super.close()
      }
      createBufferSource() {
        heard.notes++
        return super.createBufferSource()
      }
      createOscillator() {
        heard.tones++
        return super.createOscillator()
      }
    }
  })
})

for (const [name, path] of [['Đấu từ vựng', '/battle'], ['Khỉ leo cây', '/battle/climb'], ['Lễ hội đèn lồng', '/battle/lanterns'], ['Đua xe từ vựng', '/battle/race']]) {
  test(`${name} plays music and effects, and frees them when leaving`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('kotoba.stage.v1', '2d'))
    await startSample(page, path)
    await expect.poll(async () => (await sounds(page)).notes, { timeout: 15_000 }).toBeGreaterThan(20)
    const before = (await sounds(page)).tones
    await answer(page, true)
    await expect.poll(async () => (await sounds(page)).tones).toBeGreaterThan(before)
    await page.getByRole('link', { name: '← Kho từ vựng' }).click()
    await expect.poll(async () => (await sounds(page)).open).toBe(0)
  })
}

test('stays silent until play starts, and remembers what was switched off', async ({ page }) => {
  await signIn(page)
  await mockApi(page, {})
  await page.goto('/battle/garden')
  const effects = page.getByRole('button', { name: 'Âm thanh' })
  const music = page.getByRole('button', { name: 'Nhạc nền' })
  await expect(effects).toHaveAttribute('aria-pressed', 'true')
  await music.click()
  await effects.click()
  expect((await sounds(page)).open).toBe(0)
  await page.reload()
  await expect(effects).toHaveAttribute('aria-pressed', 'false')
  await expect(music).toHaveAttribute('aria-pressed', 'false')
  await page.goto('/battle/climb')
  await page.getByRole('button', { name: 'Mẫu' }).click()
  await page.getByRole('button', { name: 'Bắt đầu' }).click()
  await answer(page, true)
  expect(await sounds(page)).toEqual({ open: 0, notes: 0, tones: 0 })
  // Music can be switched on in the middle of a round.
  await music.click()
  await expect.poll(async () => (await sounds(page)).notes, { timeout: 15_000 }).toBeGreaterThan(20)
})
