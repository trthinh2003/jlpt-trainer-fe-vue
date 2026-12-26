import { expect, test } from '@playwright/test'
import { mockApi, signIn } from './api'
import { answer } from './play'

test.use({ viewport: { width: 844, height: 390 }, reducedMotion: 'reduce' })

test('keeps Saru’s outfit on reload and during a climb', async ({ page }) => {
  await signIn(page)
  await mockApi(page, {})
  await page.goto('/battle/climb')
  const picker = page.getByRole('group', { name: 'Trang phục của Saru' })
  await expect(picker.getByRole('button', { pressed: true })).toHaveAccessibleName('Rừng xanh')
  for (const name of ['Thám hiểm', 'Thủy thủ', 'Lễ hội']) {
    await picker.getByRole('button', { name }).click()
    await expect(picker.getByRole('button', { pressed: true })).toHaveAccessibleName(name)
  }
  await page.reload()
  await expect(picker.getByRole('button', { pressed: true })).toHaveAccessibleName('Lễ hội')
  await page.getByRole('button', { name: 'Mẫu' }).click()
  await page.getByRole('button', { name: 'Bắt đầu' }).click()
  await expect(picker).toBeHidden()
  await answer(page, true)
  await expect(page.getByText('Nấc 1/10')).toBeVisible()
  await expect(page.locator('.stage canvas')).toBeVisible()
  for (let i = 0; i < 7; i++) await answer(page, true)
  await expect(picker.getByRole('button', { pressed: true })).toHaveAccessibleName('Lễ hội')
  await picker.getByRole('button', { name: 'Thủy thủ' }).click()
  await page.getByRole('button', { name: 'Tạo ảnh kết quả' }).click()
  await expect(page.getByRole('img', { name: 'Ảnh kết quả vừa tạo' })).toBeVisible({ timeout: 15_000 })
})

test('falls back to the forest when the saved outfit is unknown', async ({ page }) => {
  await signIn(page)
  await mockApi(page, {})
  await page.addInitScript(() => localStorage.setItem('kotoba.saru.outfit.v1', '__proto__'))
  await page.goto('/battle/climb')
  await expect(page.getByRole('button', { name: 'Rừng xanh' })).toHaveAttribute('aria-pressed', 'true')
})

test('keeps the climb playable without a 3D outfit picker when WebGL is unavailable', async ({ page }) => {
  await signIn(page)
  await mockApi(page, {})
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...args: unknown[]) {
      return kind.startsWith('webgl') ? null : Reflect.apply(original, this, [kind, ...args])
    } as typeof original
  })
  await page.goto('/battle/climb')
  await expect(page.locator('.stage ol')).toBeVisible()
  await expect(page.getByRole('group', { name: 'Trang phục của Saru' })).toBeHidden()
  await page.getByRole('button', { name: 'Mẫu' }).click()
  await page.getByRole('button', { name: 'Bắt đầu' }).click()
  await answer(page, true)
  await expect(page.getByText('Nấc 1/10')).toBeVisible()
})
