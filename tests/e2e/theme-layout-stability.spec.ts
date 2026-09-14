import { expect, test } from '@playwright/test'
import { PAGES } from './pages'

/** FR-016 / SC-005 — switching themes must not move anything, on any page. */

for (const site of PAGES) {
  test.describe(site.path, () => {
    test('every element has an identical bounding box in both themes', async ({ page }) => {
      await page.goto(site.path)

      const boxes = () =>
        page.evaluate(() =>
          Array.from(document.querySelectorAll('main *, footer, footer *')).map((el) => {
            const r = el.getBoundingClientRect()
            return `${el.tagName}:${r.x.toFixed(2)},${r.y.toFixed(2)},${r.width.toFixed(2)},${r.height.toFixed(2)}`
          }),
        )

      const before = await boxes()
      await page.getByRole('button', { name: site.toggleName }).click()
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')
      // Wait out the 220ms colour transition before measuring.
      await page.waitForTimeout(400)
      const after = await boxes()

      expect(after).toEqual(before)
    })

    test('page height is identical in both themes', async ({ page }) => {
      await page.goto(site.path)
      const height = () => page.evaluate(() => document.documentElement.scrollHeight)
      const before = await height()
      await page.getByRole('button', { name: site.toggleName }).click()
      await page.waitForTimeout(400)
      expect(await height()).toBe(before)
    })
  })
}
