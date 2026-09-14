import { expect, test, type Page } from '@playwright/test'
import { PAGES } from './pages'

async function hasHorizontalScroll(page: Page): Promise<boolean> {
  return page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  )
}

/** FR-023 on every page. */
for (const site of PAGES) {
  test.describe(site.path, () => {
    test('no horizontal scrolling at 320px (FR-023)', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 })
      await page.goto(site.path)
      expect(await hasHorizontalScroll(page)).toBe(false)
    })

    test('no horizontal scrolling at 200% zoom (FR-023)', async ({ page }) => {
      // 200% zoom on a 1280px viewport is equivalent to a 640px CSS viewport.
      await page.setViewportSize({ width: 640, height: 800 })
      await page.goto(site.path)
      await page.evaluate(() => {
        document.body.style.zoom = '2'
      })
      expect(await hasHorizontalScroll(page)).toBe(false)
    })
  })
}

test('the projects note is never truncated', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/')
  const clipped = await page
    .locator('[data-projects-note]')
    .evaluateAll((els) =>
      els.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent),
    )
  expect(clipped).toEqual([])
})
