import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { PAGES } from './pages'

/** FR-022, FR-024, FR-025, SC-003, SC-008 — the accessibility release gate, on every page. */

for (const site of PAGES) {
  test.describe(site.path, () => {
    const toggle = (page: import('@playwright/test').Page) =>
      page.getByRole('button', { name: site.toggleName })

    test('zero axe violations in the night theme', async ({ page }) => {
      await page.goto(site.path)
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
      expect(results.violations).toEqual([])
    })

    test('zero axe violations in the paper theme', async ({ page }) => {
      await page.goto(site.path)
      await toggle(page).click()
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
      expect(results.violations).toEqual([])
    })

    test('the document declares its language, title, and description (FR-008, FR-016, FR-028)', async ({
      page,
    }) => {
      await page.goto(site.path)
      await expect(page.locator('html')).toHaveAttribute('lang', site.lang)
      await expect(page).toHaveTitle(site.title)
      const description = await page.locator('meta[name="description"]').getAttribute('content')
      expect(description).toBe(site.description)
    })

    test('every interactive element is keyboard reachable in one pass (SC-008)', async ({
      page,
    }) => {
      await page.goto(site.path)

      const interactive = await page.evaluate(
        () => document.querySelectorAll('a[href], button, [tabindex]:not([tabindex="-1"])').length,
      )
      expect(interactive).toBeGreaterThan(0)

      const reached = new Set<number>()
      for (let i = 0; i < interactive + 2; i++) {
        await page.keyboard.press('Tab')
        const focused = await page.evaluate(() => {
          const el = document.activeElement
          if (!el || el === document.body) return null
          // Keyed by position: neither text nor href is unique — the Czech
          // page's header and intro both link "ensouled" to the homepage.
          return Array.from(
            document.querySelectorAll('a[href], button, [tabindex]:not([tabindex="-1"])'),
          ).indexOf(el)
        })
        if (focused !== null && focused !== -1) reached.add(focused)
      }
      expect(reached.size).toBeGreaterThanOrEqual(interactive)
    })

    test('the focused element always has a visible focus indicator (FR-022)', async ({ page }) => {
      await page.goto(site.path)
      const count = await page.evaluate(() => document.querySelectorAll('a[href], button').length)
      for (let i = 0; i < count; i++) {
        await page.keyboard.press('Tab')
        const outline = await page.evaluate(() => {
          const el = document.activeElement
          if (!el || el === document.body) return 'skip'
          const s = getComputedStyle(el)
          return `${s.outlineStyle}|${s.outlineWidth}`
        })
        if (outline !== 'skip') {
          expect(outline).not.toBe('none|0px')
        }
      }
    })
  })
}
