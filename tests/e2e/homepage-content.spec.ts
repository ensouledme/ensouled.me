import { expect, test } from '@playwright/test'
import { COPYRIGHT, INTRO, JOIN, MEMBERS, PROJECTS_NOTE, REGIONS_INVITE } from '../../lib/content'
import { REGIONS, regionHref } from '../../lib/regions'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test.describe('D1 — document structure', () => {
  test('has exactly one main landmark and one footer', async ({ page }) => {
    await expect(page.locator('main')).toHaveCount(1)
    await expect(page.locator('footer')).toHaveCount(1)
  })

  test('exposes the #projects, #regions, and #join anchor targets', async ({ page }) => {
    await expect(page.locator('#projects')).toHaveCount(1)
    await expect(page.locator('#regions')).toHaveCount(1)
    await expect(page.locator('#join')).toHaveCount(1)
  })

  test('section labels are real headings, not styled divs (FR-025)', async ({ page }) => {
    await expect(page.getByRole('heading', { name: '/ projects' })).toBeVisible()
    await expect(page.getByRole('heading', { name: '/ regions' })).toBeVisible()
    await expect(page.getByRole('heading', { name: '/ join' })).toBeVisible()
  })

  test('the five content regions appear in source order', async ({ page }) => {
    // The toggle is excluded here; tests/e2e/theme-switch.spec.ts asserts the
    // full six-region order including it (002 FR-001).
    const regions = await page
      .locator('[data-region]')
      .evaluateAll((els) =>
        els
          .map((el) => el.getAttribute('data-region'))
          .filter((name) => name !== 'theme-toggle'),
      )
    expect(regions).toEqual(['intro', 'projects', 'regions', 'join', 'site-footer'])
  })

  test('contains no images, svg, or icon graphics (FR-008)', async ({ page }) => {
    await expect(page.locator('img')).toHaveCount(0)
    await expect(page.locator('svg')).toHaveCount(0)
    await expect(page.locator('picture, video, canvas')).toHaveCount(0)
  })
})

test.describe('D3–D6 — copy is verbatim (SC-002)', () => {
  test('intro matches character for character', async ({ page }) => {
    const text = await page.locator('[data-region="intro"]').innerText()
    const expected = `${INTRO.brand}${INTRO.rest}`
    expect(text.replace(/\s+/g, ' ').trim()).toBe(expected.replace(/\s+/g, ' ').trim())
  })

  test('the brand name is emphasised and lowercase', async ({ page }) => {
    const brand = page.locator('[data-region="intro"] .strong')
    await expect(brand).toHaveText(INTRO.brand)
    expect(INTRO.brand).toBe(INTRO.brand.toLowerCase())
  })

  test('announces the projects instead of listing them', async ({ page }) => {
    await expect(page.locator('[data-projects-note]')).toHaveText(PROJECTS_NOTE)
    await expect(page.locator('[data-project-row]')).toHaveCount(0)
  })

  test('D4a — regions: one row per region, linked when live, then the invitation', async ({
    page,
  }) => {
    const rows = page.locator('[data-region-row]')
    await expect(rows).toHaveCount(REGIONS.length)
    for (const [i, region] of REGIONS.entries()) {
      const row = rows.nth(i)
      await expect(row.locator('[data-region-description]')).toHaveText(` — ${region.description}`)
      await expect(row.locator(`[data-region-status="${region.status}"]`)).toHaveText(region.status)
      if (region.status === 'live') {
        await expect(row.getByRole('link', { name: region.name })).toHaveAttribute(
          'href',
          regionHref(region),
        )
      } else {
        await expect(row.locator('a')).toHaveCount(0)
      }
    }
    const invite = page.locator('[data-regions-invite]')
    await expect(invite).toHaveText(
      `${REGIONS_INVITE.before}${REGIONS_INVITE.link}${REGIONS_INVITE.after}`,
    )
    await expect(invite.getByRole('link', { name: 'Vlad' })).toHaveAttribute(
      'href',
      'mailto:vlad@kahoun.info',
    )
  })

  test('join copy matches and the lead sentence is emphasised', async ({ page }) => {
    const join = page.locator('[data-region="join"]')
    // Scoped to the paragraph: member names also carry .strong.
    await expect(join.locator('p .strong')).toHaveText(JOIN.lead)
    expect((await join.innerText()).replace(/\s+/g, ' ')).toContain(JOIN.rest.trim())
  })

  test('each member is listed with their name and links', async ({ page }) => {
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

  test('footer shows the copyright and no links at all', async ({ page }) => {
    const footer = page.locator('footer')
    await expect(footer).toContainText(COPYRIGHT)
    // The community has no official accounts; personal contacts live in /join.
    await expect(footer.locator('a')).toHaveCount(0)
  })

  test('does not render an online-visitor count (CI-2)', async ({ page }) => {
    await expect(page.locator('body')).not.toContainText('people online')
  })
})

test.describe('FR-026 — the projects section is plain text', () => {
  test('the section holds no links while there is nothing to link to', async ({ page }) => {
    await expect(page.locator('[data-region="projects"] a')).toHaveCount(0)
  })
})

test.describe('D8 — link styling', () => {
  test('underlined 1px at 3px offset, thickening to 2px on hover', async ({ page }) => {
    const link = page.getByRole('link', { name: MEMBERS[0]!.links[0]!.label })
    const style = async () =>
      link.evaluate((el) => {
        const s = getComputedStyle(el)
        return {
          decoration: s.textDecorationLine,
          thickness: s.textDecorationThickness,
          offset: s.textUnderlineOffset,
          color: s.color,
        }
      })
    const before = await style()
    expect(before.decoration).toContain('underline')
    expect(before.thickness).toBe('1px')
    expect(before.offset).toBe('3px')

    await link.hover()
    const after = await style()
    expect(after.thickness).toBe('2px')
    expect(after.color).toBe(before.color)
  })
})

test.describe('FR-019 — no cards, shadows, or rounded corners', () => {
  test('no element has a non-zero border-radius or a box-shadow', async ({ page }) => {
    const offenders = await page.evaluate(() =>
      Array.from(document.querySelectorAll('*'))
        .map((el) => {
          const s = getComputedStyle(el)
          const radii = [
            s.borderTopLeftRadius,
            s.borderTopRightRadius,
            s.borderBottomLeftRadius,
            s.borderBottomRightRadius,
          ]
          const hasRadius = radii.some((r) => r !== '0px' && r !== '')
          const hasShadow = s.boxShadow !== 'none' && s.boxShadow !== ''
          return hasRadius || hasShadow ? el.tagName.toLowerCase() : null
        })
        .filter(Boolean),
    )
    expect(offenders).toEqual([])
  })
})
