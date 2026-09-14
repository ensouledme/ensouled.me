import { expect, test } from '@playwright/test'
import { PALETTES } from '../../lib/tokens'

/**
 * The 404 must be the branded page, rendered through the shared document
 * shell — not Next's default. With two root layouts there is no single layout
 * to compose it from, so it lives in app/global-not-found.tsx behind
 * `experimental.globalNotFound` (research R2). These assertions are the guard
 * that the move keeps the shell, the theme, and the copy.
 *
 * An unknown region such as /xx never reaches the regional layout:
 * `dynamicParams = false` turns it into this 404 at the router (RI-4).
 */

function hexToRgb(hex: string): string {
  const v = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(v.slice(i, i + 2), 16))
  return `rgb(${r}, ${g}, ${b})`
}

const UNKNOWN_PATHS = ['/xx', '/a/b', '/CZECHIA']

for (const path of UNKNOWN_PATHS) {
  test(`${path} is the branded 404`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.status()).toBe(404)
    await expect(page.getByText('this page does not exist.')).toBeVisible()
    await expect(page.getByRole('link', { name: 'back to home' })).toHaveAttribute('href', '/')
    // The shared shell applies the font class to <html>.
    const className = await page.locator('html').getAttribute('class')
    expect(className).toBeTruthy()
  })
}

test('the 404 paints the stored theme from the first frame (shared shell, C4)', async ({
  page,
}) => {
  await page.goto('/')
  await page.evaluate(() => {
    window.localStorage.setItem('ensouled-theme', 'paper')
  })
  await page.addInitScript(() => {
    const samples: string[] = []
    ;(window as unknown as { __samples: string[] }).__samples = samples
    const sample = () => {
      if (document.documentElement) {
        samples.push(getComputedStyle(document.documentElement).backgroundColor)
      }
    }
    document.addEventListener('readystatechange', sample)
    document.addEventListener('DOMContentLoaded', sample)
  })

  await page.goto('/xx', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')
  const samples = await page.evaluate(
    () => (window as unknown as { __samples: string[] }).__samples,
  )
  expect(samples.length).toBeGreaterThan(0)
  for (const sample of samples) {
    expect(sample).toBe(hexToRgb(PALETTES.paper.bg))
  }
})
