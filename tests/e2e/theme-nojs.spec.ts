import { expect, test } from '@playwright/test'
import { PAGES } from './pages'

/**
 * Runs in the `nojs` project. Contract C7: the toggle cannot work without
 * scripting, so it must be absent on every page — an inert visible control is
 * worse than none.
 */

for (const site of PAGES) {
  test(`${site.path}: the toggle is absent from the DOM and the accessibility tree`, async ({
    page,
  }) => {
    await page.goto(site.path)
    await expect(page.getByRole('button', { name: site.toggleName })).toHaveCount(0)
    const visible = await page
      .locator('[data-theme-toggle]')
      .evaluateAll((els) => els.filter((el) => getComputedStyle(el).display !== 'none').length)
    expect(visible).toBe(0)
  })
}
