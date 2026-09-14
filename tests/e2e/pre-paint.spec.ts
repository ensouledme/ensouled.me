import { expect, test } from '@playwright/test'
import { PALETTES } from '../../lib/tokens'
import { PAGES } from './pages'

/**
 * SC-004 / FR-013 — the guarantee this whole feature turns on.
 *
 * A test that only checks the final theme would pass against an implementation
 * that flashes. These assertions look at the earliest observable moment
 * instead, because a flash still ends in the correct state.
 *
 * Every page has its own root layout (feature 002), so every page is asserted:
 * a shell that dropped the boot script would fail here for that page alone.
 */

function hexToRgb(hex: string): string {
  const v = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(v.slice(i, i + 2), 16))
  return `rgb(${r}, ${g}, ${b})`
}

const PAPER_BG = hexToRgb(PALETTES.paper.bg)
const NIGHT_BG = hexToRgb(PALETTES.night.bg)

for (const site of PAGES) {
  test.describe(site.path, () => {
    test('no night-theme frame across 20 consecutive loads with a stored paper preference', async ({
      page,
    }) => {
      // The origin must exist before localStorage can be written, so navigate
      // once first. Every measured load below is then a genuine returning visit.
      await page.goto(site.path)
      await page.evaluate(() => {
        window.localStorage.setItem('ensouled-theme', 'paper')
      })

      await page.addInitScript(() => {
        // Record the background at the earliest moment scripts can observe it,
        // and again at DOMContentLoaded. If the boot script did its job, both
        // are paper.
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

      for (let i = 0; i < 20; i++) {
        await page.goto(site.path, { waitUntil: 'domcontentloaded' })
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')

        const samples = await page.evaluate(
          () => (window as unknown as { __samples: string[] }).__samples,
        )
        expect(samples.length, `load ${i + 1}: expected at least one sample`).toBeGreaterThan(0)
        for (const sample of samples) {
          expect(sample, `load ${i + 1}: a frame was painted in the night theme`).not.toBe(
            NIGHT_BG,
          )
          expect(sample).toBe(PAPER_BG)
        }
      }
    })

    test('the boot script is in <head>, ahead of all content (C4)', async ({ page }) => {
      const html = await (await page.request.get(site.path)).text()
      const headEnd = html.indexOf('</head>')
      const scriptAt = html.indexOf('ensouled-theme')
      const bodyAt = html.indexOf('<body')

      expect(scriptAt, 'boot script must be present in the document').toBeGreaterThan(-1)
      expect(scriptAt).toBeLessThan(headEnd)
      expect(scriptAt).toBeLessThan(bodyAt)

      // Deliberately NOT asserted: that the script precedes the stylesheet
      // links. Next.js composes <head> itself and hoists its <link
      // rel="stylesheet"> above the children we pass. That does not weaken the
      // guarantee — stylesheets are render-blocking, so the parser reaches and
      // runs this script before the first paint regardless of their relative
      // order. The frame-level assertion above is what actually proves FR-013;
      // this one only proves placement.
    })

    test('the boot script is synchronous — no async, defer, or module', async ({ page }) => {
      const html = await (await page.request.get(site.path)).text()
      const tag = /<script(?![^>]*\bsrc=)[^>]*>[^<]*ensouled-theme/.exec(html)?.[0] ?? ''
      expect(tag).not.toContain('async')
      expect(tag).not.toContain('defer')
      expect(tag).not.toContain('type="module"')
    })

    test('a first-time visitor with no stored preference gets night (FR-010)', async ({
      page,
    }) => {
      await page.goto(site.path)
      expect(await page.locator('html').getAttribute('data-theme')).toBeNull()
      const bg = await page.evaluate(
        () => getComputedStyle(document.documentElement).backgroundColor,
      )
      expect(bg).toBe(NIGHT_BG)
    })
  })
}
