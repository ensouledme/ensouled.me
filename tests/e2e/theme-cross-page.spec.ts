import { expect, test } from '@playwright/test'
import { PALETTES } from '../../lib/tokens'

/**
 * SC-003 / FR-022 — one theme choice for the whole site, proven at the frame
 * level in both directions. Each page has its own root layout, so this is the
 * test that both shells read the same key and both boot scripts run first.
 */

function hexToRgb(hex: string): string {
  const v = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(v.slice(i, i + 2), 16))
  return `rgb(${r}, ${g}, ${b})`
}

const PAPER_BG = hexToRgb(PALETTES.paper.bg)
const NIGHT_BG = hexToRgb(PALETTES.night.bg)
const LOADS = 20

const SAMPLER = () => {
  const samples: string[] = []
  ;(window as unknown as { __samples: string[] }).__samples = samples
  const sample = () => {
    if (document.documentElement) {
      samples.push(getComputedStyle(document.documentElement).backgroundColor)
    }
  }
  document.addEventListener('readystatechange', sample)
  document.addEventListener('DOMContentLoaded', sample)
}

async function samplesOf(page: import('@playwright/test').Page): Promise<string[]> {
  return page.evaluate(() => (window as unknown as { __samples: string[] }).__samples)
}

test('paper chosen on / is the first frame on /czechia; night chosen on /czechia is the first frame on /', async ({
  page,
}) => {
  await page.addInitScript(SAMPLER)

  // Choose paper on the homepage.
  await page.goto('/')
  await page.getByRole('button', { name: /theme/i }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')
  expect(await page.evaluate(() => window.localStorage.getItem('ensouled-theme'))).toBe('paper')

  // Every load of the Czech page paints paper from the earliest observable moment.
  for (let i = 0; i < LOADS; i++) {
    await page.goto('/czechia', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')
    const samples = await samplesOf(page)
    expect(samples.length, `/czechia load ${i + 1}: expected samples`).toBeGreaterThan(0)
    for (const s of samples) {
      expect(s, `/czechia load ${i + 1}: a night frame was painted`).not.toBe(NIGHT_BG)
      expect(s).toBe(PAPER_BG)
    }
  }
  await expect(page.getByRole('button', { name: 'noc' })).toHaveText('[ noc ]')

  // Choose night on the Czech page.
  await page.getByRole('button', { name: 'noc' }).click()
  expect(await page.locator('html').getAttribute('data-theme')).toBeNull()
  expect(await page.evaluate(() => window.localStorage.getItem('ensouled-theme'))).toBe('night')

  // Every load of the homepage paints night from the earliest observable moment.
  for (let i = 0; i < LOADS; i++) {
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    expect(await page.locator('html').getAttribute('data-theme')).toBeNull()
    const samples = await samplesOf(page)
    expect(samples.length, `/ load ${i + 1}: expected samples`).toBeGreaterThan(0)
    for (const s of samples) {
      expect(s, `/ load ${i + 1}: a paper frame was painted`).not.toBe(PAPER_BG)
      expect(s).toBe(NIGHT_BG)
    }
  }
  await expect(page.getByRole('button', { name: /theme/i })).toHaveText('[ paper ]')
})
