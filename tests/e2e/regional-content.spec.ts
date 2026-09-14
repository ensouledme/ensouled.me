import { expect, test } from '@playwright/test'
import { COPYRIGHT, MEMBERS } from '../../lib/content'
import { CZECHIA_CONTENT } from '../../lib/regions/czechia'
import { INTERNATIONAL_ORIGIN, REGION_ORIGINS } from '../../lib/site'
import { serveDomainsLocally } from './domains'

const CZ = REGION_ORIGINS['czechia']!

/**
 * contracts/regional-page.md E1–E8 against the live /czechia page, and the
 * navigation between it and the homepage (SC-010).
 */

test.describe('E1 — document structure', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/czechia')
  })

  test('declares Czech on the root element (FR-008)', async ({ page }) => {
    await expect(page.locator('html')).toHaveAttribute('lang', 'cs')
  })

  test('has one main, one header, one footer, and no projects section', async ({ page }) => {
    await expect(page.locator('main')).toHaveCount(1)
    await expect(page.locator('header')).toHaveCount(1)
    await expect(page.locator('footer')).toHaveCount(1)
    await expect(page.locator('#projects')).toHaveCount(0)
  })

  test('regions appear in source order', async ({ page }) => {
    const regions = await page
      .locator('[data-region]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('data-region')))
    expect(regions).toEqual(['regional-header', 'regional-intro', 'regional-join', 'regional-footer'])
  })

  test('contains no images, svg, or icon graphics', async ({ page }) => {
    await expect(page.locator('img, svg, picture, video, canvas')).toHaveCount(0)
  })
})

test.describe('E2–E6 — copy is verbatim (SC-002)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/czechia')
  })

  test('E2 — header name links to the page, "international" to the homepage regions', async ({
    page,
  }) => {
    const header = page.locator('header')
    // The region has its own origin: its own address is that origin's root,
    // and links to the international site are absolute (feature 003).
    await expect(header.getByRole('link', { name: CZECHIA_CONTENT.header.name })).toHaveAttribute(
      'href',
      `${CZ}/`,
    )
    await expect(
      header.getByRole('link', { name: CZECHIA_CONTENT.header.international }),
    ).toHaveAttribute('href', `${INTERNATIONAL_ORIGIN}/`)
    // The header name is the one link not underlined (contract E2).
    const decoration = await header
      .getByRole('link', { name: CZECHIA_CONTENT.header.name })
      .evaluate((el) => getComputedStyle(el).textDecorationLine)
    expect(decoration).toBe('none')
  })

  test('E3 — breadcrumb', async ({ page }) => {
    const crumb = page.locator('[data-breadcrumb]')
    expect((await crumb.innerText()).replace(/\s+/g, ' ').trim()).toBe('/ regions / česko')
    await expect(crumb.getByRole('link', { name: 'regions' })).toHaveAttribute(
      'href',
      `${INTERNATIONAL_ORIGIN}/#regions`,
    )
  })

  test('E4 — intro matches character for character', async ({ page }) => {
    const intro = page.locator('[data-regional-intro]')
    const { name, beforeLink, link, afterLink } = CZECHIA_CONTENT.intro
    const expected = `${name}${beforeLink}${link}${afterLink}`
    expect((await intro.innerText()).replace(/\s+/g, ' ').trim()).toBe(
      expected.replace(/\s+/g, ' ').trim(),
    )
    await expect(intro.locator('.strong.brand')).toHaveText(name)
    await expect(intro.getByRole('link', { name: link })).toHaveAttribute(
      'href',
      `${INTERNATIONAL_ORIGIN}/`,
    )
  })

  test('E4 — the Czech diacritics render in the self-hosted face, not a fallback', async ({
    page,
  }) => {
    // next/font ships the face under a hashed family name, never as
    // "JetBrains Mono", so read the family the intro actually resolved to.
    const result = await page.evaluate(async () => {
      await document.fonts.ready
      const el = document.querySelector('[data-regional-intro]') as HTMLElement
      const family = getComputedStyle(el).fontFamily.split(',')[0]!.trim()
      const loaded = [...document.fonts].some(
        (f) => f.family.replace(/"/g, '') === family.replace(/"/g, '') && f.status === 'loaded',
      )
      return { family, loaded, covers: document.fonts.check(`17px ${family}`, 'ěščřžů') }
    })
    expect(result.loaded, `family ${result.family} should be loaded`).toBe(true)
    expect(result.covers, `family ${result.family} should cover Czech diacritics`).toBe(true)
  })

  test('E5 — join label, lead, rest, and the shared member list', async ({ page }) => {
    await expect(page.getByRole('heading', { name: CZECHIA_CONTENT.join.label })).toBeVisible()
    const join = page.locator('#join')
    await expect(join.locator('p .strong')).toHaveText(CZECHIA_CONTENT.join.lead)
    expect((await join.locator('p').first().innerText()).replace(/\s+/g, ' ')).toContain(
      CZECHIA_CONTENT.join.rest.trim(),
    )
    const rows = page.locator('[data-member]')
    await expect(rows).toHaveCount(MEMBERS.length)
    for (const [i, member] of MEMBERS.entries()) {
      await expect(rows.nth(i).locator('[data-member-name]')).toHaveText(member.name)
      for (const link of member.links) {
        await expect(rows.nth(i).getByRole('link', { name: link.label })).toHaveAttribute(
          'href',
          link.href,
        )
      }
    }
  })

  test('E6 — footer shows the copyright and one link back to the homepage', async ({ page }) => {
    const footer = page.locator('footer')
    await expect(footer).toContainText(COPYRIGHT)
    const links = footer.getByRole('link')
    await expect(links).toHaveCount(1)
    await expect(links.first()).toHaveText(CZECHIA_CONTENT.footer.back)
    await expect(links.first()).toHaveAttribute('href', `${INTERNATIONAL_ORIGIN}/`)
  })
})

test.describe('E2 — the Czech toggle (FR-015, US3)', () => {
  test('is named "papír" in night and "noc" after activation', async ({ page }) => {
    await page.goto('/czechia')
    const toggle = page.getByRole('button', { name: 'papír' })
    await expect(toggle).toHaveText('[ papír ]')
    await toggle.click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')
    await expect(page.getByRole('button', { name: 'noc' })).toHaveText('[ noc ]')
  })
})

test.describe('SC-010 — navigation between the pages (on the real domains, served locally)', () => {
  test.beforeEach(async ({ page, baseURL }) => {
    await serveDomainsLocally(page, baseURL!)
  })

  test('the homepage region row lands on the Czech domain', async ({ page }) => {
    await page.goto(`${INTERNATIONAL_ORIGIN}/`)
    await page.getByRole('link', { name: 'Oduševnělí' }).click()
    await expect(page).toHaveURL(`${CZ}/`)
    await expect(page.locator('html')).toHaveAttribute('lang', 'cs')
  })

  test('"regions" in the breadcrumb lands on the homepage regions section', async ({ page }) => {
    await page.goto(`${CZ}/`)
    await page.locator('[data-breadcrumb]').getByRole('link', { name: 'regions' }).click()
    await expect(page).toHaveURL(`${INTERNATIONAL_ORIGIN}/#regions`)
    await expect(page.locator('#regions')).toBeInViewport()
  })

  test('"ensouled" in the header lands on the homepage top, like the footer', async ({ page }) => {
    await page.goto(`${CZ}/`)
    // Scoped: the intro also links "ensouled".
    await page.locator('header').getByRole('link', { name: 'ensouled' }).click()
    await expect(page).toHaveURL(`${INTERNATIONAL_ORIGIN}/`)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })
})
