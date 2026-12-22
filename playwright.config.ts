import { defineConfig } from '@playwright/test'

const baseURL = 'http://localhost:5175'

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    baseURL,
    channel: process.env.CI ? 'chrome' : 'msedge',
    locale: 'vi-VN',
    trace: 'retain-on-failure',
  },
  webServer: { command: 'npm run dev -- --port 5175 --strictPort', url: baseURL },
})
