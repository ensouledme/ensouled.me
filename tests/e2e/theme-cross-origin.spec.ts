import { expect, test } from '@playwright/test'
import { INTERNATIONAL_ORIGIN, REGION_ORIGINS } from '../../lib/site'
import { PALETTES } from '../../lib/tokens'
import { serveDomainsLocally } from './domains'

/**
 * Theme contract C11 — the choice travels between origins on the link.
 *
 * ensouled.me and odusevneli.cz share no storage, so a cross-site link adds
 * `?theme=…` as it is followed and the arriving boot script applies it before
 * first paint, stores it, and strips it from the URL. Both directions are
 * proven here on the real origins, served from the local production build
 * (see ./domains.ts), sampling the root background at the earliest observable
 * moment as the pre-paint spec does.
 */

function hexToRgb(hex: string): string {
  const v = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => Number.parseInt(v.slice(i, i + 2), 16))
  return `rgb(${r}, ${g}, ${b})`
}
const PAPER_BG = hexToRgb(PALETTES.paper.bg)
const NIGHT_BG = hexToRgb(PALETTES.night.bg)
const CZ = REGION_ORIGINS['czechia']!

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
const samplesOf = (page: import('@playwright/test').Page) =>
  page.evaluate(() => (window as unknown as { __samples: string[] }).__samples)
const stored = (page: import('@playwright/test').Page) =>
  page.evaluate(() => window.localStorage.getItem('ensouled-theme'))

test.describe('across origins, on the real domains', () => {
  test.beforeEach(async ({ page, baseURL }) => {
    await serveDomainsLocally(page, baseURL!)
    await page.addInitScript(SAMPLER)
  })

  test('the Czech domain serves the Czech page at its root, with its canonical', async ({
    page,
  }) => {
    await page.goto(`${CZ}/`)
    await expect(page.locator('html')).toHaveAttribute('lang', 'cs')
    await expect(page).toHaveURL(`${CZ}/`)
    expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toBe(`${CZ}/`)
  })

  test('the international host redirects /czechia to the Czech domain', async ({
    page,
    baseURL,
  }) => {
    // The status itself, as the server sends it.
    const response = await page.request.get(`${baseURL}/czechia`, {
      headers: { host: new URL(INTERNATIONAL_ORIGIN).host },
      maxRedirects: 0,
    })
    expect(response.status()).toBe(308)
    expect(response.headers()['location']).toBe(`${CZ}/`)

    // And where a visitor ends up.
    await page.goto(`${INTERNATIONAL_ORIGIN}/czechia`)
    await expect(page).toHaveURL(`${CZ}/`)
    await expect(page.locator('html')).toHaveAttribute('lang', 'cs')
  })

  test('paper chosen on ensouled.me is the first frame on odusevneli.cz, then night back again', async ({
    page,
  }) => {
    // Choose paper on the international site.
    await page.goto(`${INTERNATIONAL_ORIGIN}/`)
    await page.getByRole('button', { name: /theme/i }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')

    // Follow the region row. The other origin has nothing stored, so only the
    // link can carry the choice.
    await page.getByRole('link', { name: 'Oduševnělí' }).click()
    await expect(page).toHaveURL(`${CZ}/`) // …and the parameter is gone again
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')
    for (const s of await samplesOf(page)) expect(s, 'a night frame on arrival').toBe(PAPER_BG)
    expect(await stored(page)).toBe('paper')
    await expect(page.getByRole('button', { name: 'noc' })).toHaveText('[ noc ]')

    // Choose night on the Czech site and go back to the international one.
    await page.getByRole('button', { name: 'noc' }).click()
    expect(await page.locator('html').getAttribute('data-theme')).toBeNull()
    await page.locator('[data-breadcrumb]').getByRole('link', { name: 'regions' }).click()
    await expect(page).toHaveURL(`${INTERNATIONAL_ORIGIN}/#regions`)
    expect(await page.locator('html').getAttribute('data-theme')).toBeNull()
    for (const s of await samplesOf(page)) expect(s, 'a paper frame on return').toBe(NIGHT_BG)
    expect(await stored(page)).toBe('night')
    await expect(page.locator('#regions')).toBeInViewport()
  })

  test('cross-site links are bare in the HTML and gain the theme only as they are followed', async ({
    page,
  }) => {
    await page.goto(`${CZ}/`)
    const link = page.locator('footer').getByRole('link')
    // Static HTML cannot know the theme, and with scripting off this is what ships.
    await expect(link).toHaveAttribute('href', `${INTERNATIONAL_ORIGIN}/`)
    const [request] = await Promise.all([
      page.waitForRequest((r) => r.url().startsWith(INTERNATIONAL_ORIGIN)),
      link.click(),
    ])
    expect(request.url()).toBe(`${INTERNATIONAL_ORIGIN}/?theme=night`)
    await expect(page).toHaveURL(`${INTERNATIONAL_ORIGIN}/`)
  })

  test('the footer and intro links carry the theme home too', async ({ page }) => {
    await page.goto(`${CZ}/`)
    await page.getByRole('button', { name: 'papír' }).click()
    await page.locator('footer').getByRole('link').click()
    await expect(page).toHaveURL(`${INTERNATIONAL_ORIGIN}/`)
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')
    expect(await stored(page)).toBe('paper')
  })
})

test.describe('the URL parameter itself, on one origin', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(SAMPLER)
  })

  test('?theme=paper with nothing stored paints paper first, stores it, and cleans the URL', async ({
    page,
  }) => {
    await page.goto('/?theme=paper', { waitUntil: 'domcontentloaded' })
    await expect(page).toHaveURL(/\/$/)
    for (const s of await samplesOf(page)) expect(s).toBe(PAPER_BG)
    expect(await stored(page)).toBe('paper')
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')
  })

  test('?theme=night overrides a stored paper — the visitor chose night elsewhere', async ({
    page,
  }) => {
    await page.goto('/')
    await page.evaluate(() => window.localStorage.setItem('ensouled-theme', 'paper'))
    await page.goto('/czechia?theme=night#join', { waitUntil: 'domcontentloaded' })
    await expect(page).toHaveURL(/\/czechia#join$/)
    for (const s of await samplesOf(page)) expect(s).toBe(NIGHT_BG)
    expect(await stored(page)).toBe('night')
  })

  test('an invalid parameter is ignored and left alone', async ({ page }) => {
    await page.goto('/?theme=dark&x=1', { waitUntil: 'domcontentloaded' })
    await expect(page).toHaveURL(/\/\?theme=dark&x=1$/)
    expect(await stored(page)).toBeNull()
    expect(await page.locator('html').getAttribute('data-theme')).toBeNull()
  })
})
