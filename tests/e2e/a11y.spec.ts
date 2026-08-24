import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

/** FR-022, FR-024, FR-025, SC-003, SC-008 — the accessibility release gate. */

const toggle = (page: import('@playwright/test').Page) =>
  page.getByRole('button', { name: /theme/i })

test('zero axe violations in the night theme', async ({ page }) => {
  await page.goto('/')
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  expect(results.violations).toEqual([])
})

test('zero axe violations in the paper theme', async ({ page }) => {
  await page.goto('/')
  await toggle(page).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  expect(results.violations).toEqual([])
})

test('the document has a title (FR-028)', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('ensouled')
  const description = await page.locator('meta[name="description"]').getAttribute('content')
  expect(description).toBe('an open community contributing to a new era of humanity.')
})

test('every interactive element is keyboard reachable in one pass (SC-008)', async ({ page }) => {
  await page.goto('/')

  const interactive = await page.evaluate(
    () => document.querySelectorAll('a[href], button, [tabindex]:not([tabindex="-1"])').length,
  )
  expect(interactive).toBeGreaterThan(0)

  const reached = new Set<string>()
  for (let i = 0; i < interactive + 2; i++) {
    await page.keyboard.press('Tab')
    const focused = await page.evaluate(() => {
      const el = document.activeElement
      if (!el || el === document.body) return null
      return `${el.tagName}:${(el.textContent ?? '').trim().slice(0, 24)}`
    })
    if (focused) reached.add(focused)
  }
  expect(reached.size).toBeGreaterThanOrEqual(interactive)
})

test('the focused element always has a visible focus indicator (FR-022)', async ({ page }) => {
  await page.goto('/')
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
