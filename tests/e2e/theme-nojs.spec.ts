import { expect, test } from '@playwright/test'

/**
 * Runs in the `nojs` project. Contract C7: the toggle cannot work without
 * scripting, so it must be absent — an inert visible control is worse than none.
 */

test('the toggle is absent from the DOM and the accessibility tree', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: /theme/i })).toHaveCount(0)
  const visible = await page
    .locator('[data-theme-toggle]')
    .evaluateAll((els) => els.filter((el) => getComputedStyle(el).display !== 'none').length)
  expect(visible).toBe(0)
})
