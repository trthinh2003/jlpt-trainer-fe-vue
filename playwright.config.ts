import { defineConfig } from '@playwright/test'

const baseURL = 'http://localhost:5175'

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  // More 3D pages than this at once starve each other.
  workers: process.env.CI ? undefined : 4,
  // CI draws the 3D pages without a GPU, which takes a test close to the default 30 seconds.
  timeout: 60_000,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: {
    baseURL,
    channel: process.env.CI ? 'chrome' : 'msedge',
    locale: 'vi-VN',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npx vite build --outDir node_modules/.e2e --emptyOutDir && npx vite preview --outDir node_modules/.e2e --port 5175 --strictPort',
    env: { E2E: '1' },
    url: baseURL,
  },
})
