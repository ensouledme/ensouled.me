import { defineConfig, devices } from '@playwright/test'

// Overridable so a stray server on the default port (another project's test
// host, say) cannot be silently reused by `reuseExistingServer` below.
const PORT = Number(process.env.E2E_PORT ?? 3100)
const baseURL = `http://127.0.0.1:${PORT}`

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  use: { baseURL, trace: 'on-first-retry' },
  projects: [
    {
      name: 'default',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: ['**/*-nojs.spec.ts'],
    },
    {
      // Scripts disabled — the toggle must be absent, not inert (contract C7).
      name: 'nojs',
      use: { ...devices['Desktop Chrome'], javaScriptEnabled: false },
      testMatch: ['**/*-nojs.spec.ts'],
    },
    {
      // The theme transition must be suppressed under reduced motion (C8).
      name: 'reduced-motion',
      use: { ...devices['Desktop Chrome'], contextOptions: { reducedMotion: 'reduce' } },
      testMatch: ['**/theme-switch.spec.ts'],
    },
  ],
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
})
