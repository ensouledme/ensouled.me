import { expect, test } from '@playwright/test'
import { PALETTES } from '../../lib/tokens'
import { PAGES } from './pages'

function hexToRgb(hex: string): string {
  const v = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(v.slice(i, i + 2), 16))
  return `rgb(${r}, ${g}, ${b})`
}

/** Theme contract C3, C6, C8 — asserted on every page in PAGES. */
for (const site of PAGES) {
  test.describe(site.path, () => {
    const toggle = (page: import('@playwright/test').Page) =>
      page.getByRole('button', { name: site.toggleName })

    test.beforeEach(async ({ page }) => {
      await page.goto(site.path)
    })

    test('night → paper sets data-theme and flips the label (C3)', async ({ page }) => {
      await expect(page.locator('html')).not.toHaveAttribute('data-theme', /.*/)
      await expect(toggle(page)).toHaveText(`[ ${site.labels.paper} ]`)

      await toggle(page).click()

      await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')
      await expect(toggle(page)).toHaveText(`[ ${site.labels.night} ]`)
    })

    test('paper → night removes the attribute rather than setting night (C3)', async ({
      page,
    }) => {
      await toggle(page).click()
      await toggle(page).click()
      expect(await page.locator('html').getAttribute('data-theme')).toBeNull()
      await expect(toggle(page)).toHaveText(`[ ${site.labels.paper} ]`)
    })

    test('every token changes to the other palette', async ({ page }) => {
      const bg = () =>
        page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)
      expect(await bg()).toBe(hexToRgb(PALETTES.night.bg))
      await toggle(page).click()
      await expect.poll(bg).toBe(hexToRgb(PALETTES.paper.bg))
    })

    test('the toggle is keyboard reachable with a visible focus indicator (FR-022)', async ({
      page,
    }) => {
      // The homepage puts the toggle first; regional pages put it third, after
      // the header name and the "international" link (contract E2).
      for (let i = 0; i < site.toggleTabStop; i++) await page.keyboard.press('Tab')
      await expect(toggle(page)).toBeFocused()
      const outline = await toggle(page).evaluate((el) => getComputedStyle(el).outlineStyle)
      expect(outline).not.toBe('none')
    })

    test('C8 — the transition is declared, and suppressed under reduced motion', async ({
      page,
    }) => {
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
  })
}

test('FR-001 — the full six-region homepage order once the toggle is mounted', async ({
  page,
}) => {
  await page.goto('/')
  const regions = await page
    .locator('[data-region]')
    .evaluateAll((els) => els.map((el) => el.getAttribute('data-region')))
  expect(regions).toEqual(['theme-toggle', 'intro', 'projects', 'regions', 'join', 'site-footer'])
})
