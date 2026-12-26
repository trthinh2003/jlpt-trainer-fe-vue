import { expect, type Page } from '@playwright/test'
import { mockApi, signIn } from './api'

export const words: Record<string, string> = {
  猫: 'Mèo', 犬: 'Chó', 花: 'Hoa', 月: 'Mặt trăng', 雨: 'Mưa', 雪: 'Tuyết', 空: 'Bầu trời', 水: 'Nước',
  山: 'Núi', 川: 'Sông', 海: 'Biển', 風: 'Gió', 鳥: 'Chim', 星: 'Ngôi sao', 木: 'Cây', 魚: 'Cá',
}

/** Answers the current question by keyboard. */
export async function answer(page: Page, right: boolean) {
  const prompt = (await page.getByRole('heading', { level: 1 }).textContent())!
  const choices = await page.locator('.options button').evaluateAll(
    buttons => buttons.map(button => button.lastChild!.textContent!.trim()))
  await page.keyboard.press(String(choices.findIndex(choice => (choice === words[prompt]) === right) + 1))
  await expect(page.getByText(`${prompt} · ${words[prompt]}`).or(page.getByLabel('Kết quả trận đấu'))).toBeVisible()
}

export async function startSample(page: Page, path: string) {
  await signIn(page)
  await mockApi(page, {})
  await page.goto(path)
  await page.getByRole('button', { name: 'Mẫu' }).click()
  await page.getByRole('button', { name: 'Bắt đầu' }).click()
}
