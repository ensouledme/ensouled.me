import { expect, test } from '@playwright/test'

/** FR-012 / FR-014 — persistence and every storage failure mode. */

const toggle = (page: import('@playwright/test').Page) =>
  page.getByRole('button', { name: /theme/i })

test('the choice survives a reload (FR-012)', async ({ page }) => {
  await page.goto('/')
  await toggle(page).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')
  await expect(toggle(page)).toHaveText('[ night ]')
})

test('switching back to night persists too', async ({ page }) => {
  await page.goto('/')
  await toggle(page).click()
  await toggle(page).click()
  await page.reload()
  expect(await page.locator('html').getAttribute('data-theme')).toBeNull()
})

test('the choice is written under the shared key (C1)', async ({ page }) => {
  await page.goto('/')
  await toggle(page).click()
  const stored = await page.evaluate(() => window.localStorage.getItem('ensouled-theme'))
  expect(stored).toBe('paper')
})

test.describe('invalid stored values resolve to night (FR-014, VR-2)', () => {
  for (const value of ['dark', 'Paper', '', ' paper ', '{"theme":"paper"}']) {
    test(`stored ${JSON.stringify(value)} renders night`, async ({ page }) => {
      await page.addInitScript((v) => {
        window.localStorage.setItem('ensouled-theme', v)
      }, value)
      await page.goto('/')
      expect(await page.locator('html').getAttribute('data-theme')).toBeNull()
    })
  }
})

test('blocked storage still renders night and still allows in-view switching (VR-3, VR-4)', async ({
  page,
}) => {
  await page.addInitScript(() => {
    // Emulate Safari private mode / blocked site data: every access throws.
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('SecurityError')
      },
    })
  })
  await page.goto('/')

  // Renders, and in the default theme.
  await expect(page.locator('main')).toBeVisible()
  expect(await page.locator('html').getAttribute('data-theme')).toBeNull()

  // The toggle still works for this page view even though nothing can persist.
  await toggle(page).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')
})
