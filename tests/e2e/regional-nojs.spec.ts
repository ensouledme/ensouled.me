import { expect, test } from '@playwright/test'
import { COPYRIGHT, MEMBERS } from '../../lib/content'
import { CZECHIA_CONTENT } from '../../lib/regions/czechia'
import { INTERNATIONAL_ORIGIN, REGION_ORIGINS } from '../../lib/site'
import { PALETTES } from '../../lib/tokens'

/** Runs in the `nojs` Playwright project — JavaScript is disabled. FR-024, SC-006. */

function hexToRgb(hex: string): string {
  const v = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(v.slice(i, i + 2), 16))
  return `rgb(${r}, ${g}, ${b})`
}

test.beforeEach(async ({ page }) => {
  await page.goto('/czechia')
})

test('renders all content without JavaScript', async ({ page }) => {
  await expect(page.locator('main')).toBeVisible()
  await expect(page.locator('[data-regional-intro]')).toContainText(CZECHIA_CONTENT.intro.name)
  await expect(page.getByRole('heading', { name: CZECHIA_CONTENT.join.label })).toBeVisible()
  await expect(page.locator('footer')).toContainText(COPYRIGHT)
})

test('every link keeps its destination without JavaScript', async ({ page }) => {
  // Without scripting the links are bare — no theme parameter — and absolute.
  await expect(page.locator('header').getByRole('link', { name: 'oduševnělí' })).toHaveAttribute(
    'href',
    `${REGION_ORIGINS['czechia']}/`,
  )
  await expect(
    page.locator('header').getByRole('link', { name: CZECHIA_CONTENT.header.international }),
  ).toHaveAttribute('href', `${INTERNATIONAL_ORIGIN}/#regions`)
  await expect(page.locator('footer').getByRole('link')).toHaveAttribute(
    'href',
    `${INTERNATIONAL_ORIGIN}/`,
  )
  for (const link of MEMBERS[0]!.links) {
    await expect(page.getByRole('link', { name: link.label })).toHaveAttribute('href', link.href)
  }
})

test('falls back to the night theme', async ({ page }) => {
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'paper')
  const bg = await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)
  expect(bg).toBe(hexToRgb(PALETTES.night.bg))
})

test('the toggle is absent — the header holds exactly two links', async ({ page }) => {
  const visible = await page
    .locator('[data-theme-toggle]')
    .evaluateAll((els) => els.filter((el) => getComputedStyle(el).display !== 'none').length)
  expect(visible).toBe(0)
  await expect(page.locator('header').getByRole('link')).toHaveCount(2)
})
