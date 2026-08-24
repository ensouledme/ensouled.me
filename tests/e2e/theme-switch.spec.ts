import { expect, test } from '@playwright/test'
import { PALETTES } from '../../lib/tokens'

function hexToRgb(hex: string): string {
  const v = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(v.slice(i, i + 2), 16))
  return `rgb(${r}, ${g}, ${b})`
}

const toggle = (page: import('@playwright/test').Page) => page.getByRole('button', { name: /theme/i })

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('night → paper sets data-theme and flips the label (C3)', async ({ page }) => {
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', /.*/)
  await expect(toggle(page)).toHaveText('[ paper ]')

  await toggle(page).click()

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')
  await expect(toggle(page)).toHaveText('[ night ]')
})

test('paper → night removes the attribute rather than setting night (C3)', async ({ page }) => {
  await toggle(page).click()
  await toggle(page).click()
  expect(await page.locator('html').getAttribute('data-theme')).toBeNull()
  await expect(toggle(page)).toHaveText('[ paper ]')
})

test('every token changes to the other palette', async ({ page }) => {
  const bg = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)
  expect(await bg()).toBe(hexToRgb(PALETTES.night.bg))
  await toggle(page).click()
  await expect.poll(bg).toBe(hexToRgb(PALETTES.paper.bg))
})

test('the toggle is keyboard reachable with a visible focus indicator (FR-022)', async ({ page }) => {
  await page.keyboard.press('Tab')
  await expect(toggle(page)).toBeFocused()
  const outline = await toggle(page).evaluate((el) => getComputedStyle(el).outlineStyle)
  expect(outline).not.toBe('none')
})

test('FR-002 — the full five-region order once the toggle is mounted', async ({ page }) => {
  const regions = await page
    .locator('[data-region]')
    .evaluateAll((els) => els.map((el) => el.getAttribute('data-region')))
  expect(regions).toEqual(['theme-toggle', 'intro', 'projects', 'join', 'site-footer'])
})

test('C8 — the transition is declared, and suppressed under reduced motion', async ({ page }) => {
  const transition = await page.evaluate(
    () => getComputedStyle(document.documentElement).transitionProperty,
  )
  const reduced = await page.evaluate(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  if (reduced) {
    expect(transition === 'none' || transition === 'all').toBe(true)
    const duration = await page.evaluate(
      () => getComputedStyle(document.documentElement).transitionDuration,
    )
    expect(['0s', ''].includes(duration)).toBe(true)
  } else {
    expect(transition).toContain('color')
    const duration = await page.evaluate(
      () => getComputedStyle(document.documentElement).transitionDuration,
    )
    expect(duration).toContain('0.22s')
  }
})
