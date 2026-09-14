import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { RegionalPage } from '@/components/regional/regional-page'
import { COPYRIGHT, MEMBERS } from '@/lib/content'
import type { RegionalContent } from '@/lib/regional-content'
import { type LiveRegion, getRegion } from '@/lib/regions'
import { CZECHIA_CONTENT } from '@/lib/regions/czechia'

const CZECHIA = getRegion('czechia')!

/** contracts/regional-page.md E1–E6, rendered from the Czech content record. */

describe('RegionalPage — Czech (E1–E6)', () => {
  it('E2 — header: the regional name links to the page itself, without underline', () => {
    render(<RegionalPage region={CZECHIA} />)
    const header = screen.getByRole('banner')
    const name = within(header).getByRole('link', { name: CZECHIA_CONTENT.header.name })
    // The region has its own origin, so its own address is that origin's root.
    expect(name).toHaveAttribute('href', 'https://odusevneli.cz/')
    expect(name.className).toMatch(/headerName/)
  })

  it('E2 — header: "international" links to the homepage regions section, then the toggle', () => {
    render(<RegionalPage region={CZECHIA} />)
    const header = screen.getByRole('banner')
    expect(
      within(header).getByRole('link', { name: CZECHIA_CONTENT.header.international }),
    ).toHaveAttribute('href', 'https://ensouled.me/#regions')
    expect(within(header).getByRole('button')).toBeInTheDocument()
  })

  it('E3 — breadcrumb reads "/ regions / česko" with "regions" a link', () => {
    render(<RegionalPage region={CZECHIA} />)
    const crumb = document.querySelector('[data-breadcrumb]')
    expect(crumb?.textContent?.replace(/\s+/g, ' ').trim()).toBe('/ regions / česko')
    expect(within(crumb as HTMLElement).getByRole('link', { name: 'regions' })).toHaveAttribute(
      'href',
      'https://ensouled.me/#regions',
    )
  })

  it('E4 — intro concatenates to the design sentence, with emphasis and the brand link', () => {
    render(<RegionalPage region={CZECHIA} />)
    const intro = document.querySelector('[data-regional-intro]')
    const { name, beforeLink, link, afterLink } = CZECHIA_CONTENT.intro
    expect(intro?.textContent).toBe(`${name}${beforeLink}${link}${afterLink}`)
    expect(intro?.querySelector('.strong.brand')?.textContent).toBe(name)
    expect(within(intro as HTMLElement).getByRole('link', { name: link })).toHaveAttribute(
      'href',
      'https://ensouled.me/',
    )
  })

  it('E5 — join: heading, emphasised lead, rest, and the shared member list', () => {
    render(<RegionalPage region={CZECHIA} />)
    expect(screen.getByRole('heading', { name: CZECHIA_CONTENT.join.label })).toBeInTheDocument()
    const join = document.querySelector('#join')
    expect(join?.querySelector('p .strong')?.textContent).toBe(CZECHIA_CONTENT.join.lead)
    expect(join?.querySelector('p')?.textContent).toBe(
      `${CZECHIA_CONTENT.join.lead}${CZECHIA_CONTENT.join.rest}`,
    )
    expect(join?.querySelectorAll('[data-member]')).toHaveLength(MEMBERS.length)
    for (const member of MEMBERS) {
      for (const l of member.links) {
        expect(screen.getByRole('link', { name: l.label })).toHaveAttribute('href', l.href)
      }
    }
  })

  it('E6 — footer: copyright and one link back to the homepage', () => {
    render(<RegionalPage region={CZECHIA} />)
    const footer = screen.getByRole('contentinfo')
    expect(footer).toHaveTextContent(COPYRIGHT)
    const links = within(footer).getAllByRole('link')
    expect(links).toHaveLength(1)
    expect(links[0]).toHaveTextContent(CZECHIA_CONTENT.footer.back)
    expect(links[0]).toHaveAttribute('href', 'https://ensouled.me/')
  })

  it('E1 — no projects section, no images or icons', () => {
    const { container } = render(<RegionalPage region={CZECHIA} />)
    expect(container.querySelector('#projects')).toBeNull()
    expect(container.querySelectorAll('img, svg, picture')).toHaveLength(0)
  })

  it('E1 — regions render in source order', () => {
    render(<RegionalPage region={CZECHIA} />)
    const regions = Array.from(document.querySelectorAll('[data-region]')).map((el) =>
      el.getAttribute('data-region'),
    )
    expect(regions).toEqual([
      'regional-header',
      'regional-intro',
      'regional-join',
      'regional-footer',
    ])
  })
})

/**
 * US4 — the template is a template. A second record, with every string
 * distinct from the Czech one, lands in the same places. The member list is
 * shared, not per region.
 */
const XX_CONTENT: RegionalContent = {
  lang: 'xx',
  title: 'xx title',
  description: 'xx description',
  header: { name: 'xx-name', international: 'xx-international' },
  breadcrumb: { regions: 'xx-regions', place: 'xx-place' },
  intro: { name: 'Xx', beforeLink: ' before ', link: 'xx-link', afterLink: ' after.' },
  join: { label: '/ xx-join', lead: 'Xx lead.', rest: ' Xx rest.' },
  footer: { back: '← xx-back' },
  toggle: {
    labels: { paper: 'xx-paper', night: 'xx-night' },
    names: { paper: 'xx-paper-name', night: 'xx-night-name' },
  },
}

const XX_REGION: LiveRegion = {
  code: 'xx',
  name: 'Example',
  description: 'Example, in Example',
  status: 'live',
  page: XX_CONTENT,
}

describe('RegionalPage — a second region is data only (US4)', () => {
  it('renders every field of another record in the same structure', () => {
    render(<RegionalPage region={XX_REGION} />)
    const header = screen.getByRole('banner')
    expect(within(header).getByRole('link', { name: 'xx-name' })).toHaveAttribute('href', '/xx')
    expect(within(header).getByRole('link', { name: 'xx-international' })).toHaveAttribute(
      'href',
      'https://ensouled.me/#regions',
    )
    expect(document.querySelector('[data-breadcrumb]')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      '/ xx-regions / xx-place',
    )
    expect(document.querySelector('[data-regional-intro]')?.textContent).toBe(
      'Xx before xx-link after.',
    )
    expect(screen.getByRole('heading', { name: '/ xx-join' })).toBeInTheDocument()
    expect(document.querySelector('#join p')?.textContent).toBe('Xx lead. Xx rest.')
    const footer = screen.getByRole('contentinfo')
    expect(within(footer).getByRole('link', { name: '← xx-back' })).toHaveAttribute(
      'href',
      'https://ensouled.me/',
    )
    expect(document.querySelectorAll('[data-member]')).toHaveLength(MEMBERS.length)
  })

  it('a region without its own origin links to itself by path', () => {
    render(<RegionalPage region={XX_REGION} />)
    expect(within(screen.getByRole('banner')).getByRole('link', { name: 'xx-name' })).toHaveAttribute(
      'href',
      '/xx',
    )
  })

  it('passes the toggle its localised label and accessible name', () => {
    render(<RegionalPage region={XX_REGION} />)
    const button = screen.getByRole('button', { name: 'xx-paper-name' })
    expect(button).toHaveTextContent('[ xx-paper ]')
  })
})

describe('RegionalPage — Czech toggle (US3)', () => {
  it('reads [ papír ] with accessible name "papír" while night is active', () => {
    render(<RegionalPage region={CZECHIA} />)
    const button = screen.getByRole('button', { name: 'papír' })
    expect(button).toHaveTextContent('[ papír ]')
  })
})
