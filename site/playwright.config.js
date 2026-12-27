import { defineConfig } from '@playwright/test'

const url = 'http://127.0.0.1:4173'
export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.js',
  use: {
    baseURL: process.env.SITE_TEST_URL || url,
    reducedMotion: 'reduce',
  },
  webServer: process.env.SITE_TEST_URL ? undefined : {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url,
  },
})
