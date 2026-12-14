import { defineConfig, devices } from '@playwright/test';

const PORT = 4179;

export default defineConfig({
  testDir: 'e2e',
  outputDir: 'tmp/e2e',
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { baseURL: `http://localhost:${PORT}`, locale: 'en-GB', timezoneId: 'Europe/Berlin', serviceWorkers: 'block' },
  projects: [
    { name: 'desktop', use: devices['Desktop Chrome'] },
    { name: 'iphone', use: devices['iPhone SE'] },
  ],
  // Vite directly: "npm run dev" downloads the live listings first.
  webServer: { command: `npx vite --port ${PORT} --strictPort`, url: `http://localhost:${PORT}`, reuseExistingServer: !process.env.CI },
});
