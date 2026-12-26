import { expect, test, type Page } from '@playwright/test'
import { answer, startSample } from './play'

test.use({ contextOptions: { reducedMotion: 'reduce' } })

const picture = (page: Page) => page.getByRole('img', { name: 'Ảnh kết quả vừa tạo' })
const size = (page: Page) => picture(page).evaluate(async (image: HTMLImageElement) => {
  await image.decode()
  return [image.naturalWidth, image.naturalHeight]
})

test('draws a picture of the round to keep, and redraws it', async ({ page }) => {
  await startSample(page, '/battle/climb')
  for (let i = 0; i < 8; i++) await answer(page, true)
  await page.getByRole('button', { name: 'Tạo ảnh kết quả' }).click()
  await expect(picture(page)).toBeVisible({ timeout: 15_000 })
  expect(await size(page)).toEqual([1080, 1350])
  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Tải ảnh' }).click()
  expect((await download).suggestedFilename()).toBe('jlpt-trainer.jpg')

  const first = await picture(page).getAttribute('src')
  await page.getByRole('button', { name: 'Vẽ lại' }).click()
  await expect(picture(page)).not.toHaveAttribute('src', first!, { timeout: 15_000 })
  expect(await page.evaluate(url => fetch(url).then(() => 'kept', () => 'released'), first!)).toBe('released')

  await page.getByRole('button', { name: 'Chơi lại' }).click()
  for (let i = 0; i < 5; i++) await answer(page, false)
  await expect(page.getByText('0/5')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Tạo ảnh kết quả' })).toHaveCount(0)
})

test('draws the picture without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return /webgl/.test(kind) ? null : Reflect.apply(original, this, [kind, ...rest])
    } as typeof original
  })
  await startSample(page, '/battle')
  await answer(page, true)
  for (let i = 0; i < 5; i++) await answer(page, false)
  await page.getByRole('button', { name: 'Tạo ảnh kết quả' }).click()
  await expect(picture(page)).toBeVisible({ timeout: 15_000 })
  expect(await size(page)).toEqual([1080, 1350])
})
