import { expect, test } from '@playwright/test'
import { COPYRIGHT, MEMBERS, PROJECTS_NOTE } from '../../lib/content'
import { PALETTES } from '../../lib/tokens'

/** Runs in the `nojs` Playwright project — JavaScript is disabled. */

function hexToRgb(hex: string): string {
  const v = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(v.slice(i, i + 2), 16))
  return `rgb(${r}, ${g}, ${b})`
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('renders all content without JavaScript (SC-006)', async ({ page }) => {
  await expect(page.locator('main')).toBeVisible()
  await expect(page.locator('[data-region="intro"]')).toContainText('open community')
  await expect(page.locator('[data-projects-note]')).toHaveText(PROJECTS_NOTE)
  await expect(page.locator('footer')).toContainText(COPYRIGHT)
})

test('member links remain usable without JavaScript', async ({ page }) => {
  for (const link of MEMBERS[0]!.links) {
    await expect(page.getByRole('link', { name: link.label })).toHaveAttribute('href', link.href)
  }
})

test('falls back to the night theme (FR-010)', async ({ page }) => {
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'paper')
  const bg = await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)
  expect(bg).toBe(hexToRgb(PALETTES.night.bg))
})
