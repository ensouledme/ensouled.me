import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Intro } from '@/components/homepage/intro'
import { Join } from '@/components/homepage/join'
import { Projects } from '@/components/homepage/projects'
import { Regions } from '@/components/homepage/regions'
import { SiteFooter } from '@/components/homepage/site-footer'
import { ToggleRow } from '@/components/homepage/toggle-row'
import { ThemeInitScript } from '@/components/theme-init-script'
import { COPYRIGHT, INTRO, JOIN, MEMBERS, PROJECTS_NOTE, REGIONS_INVITE } from '@/lib/content'
import { REGIONS, type Region } from '@/lib/regions'
import { THEME_INIT_SCRIPT } from '@/lib/theme-init'

describe('ToggleRow (D1)', () => {
  it('wraps the toggle in the theme-toggle region the order tests look for', () => {
    const { container } = render(<ToggleRow />)
    const row = container.querySelector('[data-region="theme-toggle"]')
    expect(row).not.toBeNull()
    expect(within(row as HTMLElement).getByRole('button')).toHaveAttribute('data-theme-toggle')
  })
})

describe('Intro (D3)', () => {
  it('renders the full intro with the brand emphasised', () => {
    const { container } = render(<Intro />)
    expect(container.textContent).toBe(`${INTRO.brand}${INTRO.rest}`)
    expect(container.querySelector('.strong')?.textContent).toBe(INTRO.brand)
  })
})

describe('Projects (D4)', () => {
  it('renders the /projects heading and the coming-soon line', () => {
    render(<Projects />)
    expect(screen.getByRole('heading', { name: '/ projects' })).toBeInTheDocument()
    expect(screen.getByText(PROJECTS_NOTE)).toBeInTheDocument()
  })

  it('lists no projects and no links', () => {
    const { container } = render(<Projects />)
    expect(container.querySelectorAll('[data-project-row]')).toHaveLength(0)
    expect(container.querySelectorAll('a')).toHaveLength(0)
  })

  it('is exposed under the #projects anchor', () => {
    const { container } = render(<Projects />)
    expect(container.querySelector('#projects')).not.toBeNull()
  })
})

describe('Regions (D4a)', () => {
  it('renders the /regions heading under the #regions anchor', () => {
    const { container } = render(<Regions />)
    expect(screen.getByRole('heading', { name: '/ regions' })).toBeInTheDocument()
    expect(container.querySelector('#regions')).not.toBeNull()
  })

  it('renders one row per region, in order', () => {
    const { container } = render(<Regions />)
    expect(container.querySelectorAll('[data-region-row]')).toHaveLength(REGIONS.length)
  })

  it('the Czech row: linked name, muted description, live status', () => {
    const { container } = render(<Regions />)
    const row = container.querySelector('[data-region-row]') as HTMLElement
    // The Czech region has its own origin, so the row links there.
    expect(within(row).getByRole('link', { name: 'Oduševnělí' })).toHaveAttribute(
      'href',
      'https://odusevneli.cz/',
    )
    expect(row.querySelector('[data-region-description]')?.textContent).toBe(' — Czechia, in Czech')
    expect(row.querySelector('[data-region-status="live"]')?.textContent).toBe('live')
  })

  it('the invitation reads verbatim with "Vlad" a mailto link', () => {
    const { container } = render(<Regions />)
    const invite = container.querySelector('[data-regions-invite]')
    expect(invite?.textContent).toBe(
      `${REGIONS_INVITE.before}${REGIONS_INVITE.link}${REGIONS_INVITE.after}`,
    )
    expect(within(invite as HTMLElement).getByRole('link', { name: 'Vlad' })).toHaveAttribute(
      'href',
      'mailto:vlad@kahoun.info',
    )
  })

  it('adding a region is adding data — a soon region renders muted with no link (FR-003)', () => {
    const soon: Region = {
      code: 'xx',
      name: 'Example',
      description: 'Example, in Example',
      status: 'soon',
    }
    const { container } = render(<Regions regions={[REGIONS[0]!, soon]} />)
    const rows = container.querySelectorAll('[data-region-row]')
    expect(rows).toHaveLength(2)
    const second = rows[1] as HTMLElement
    expect(second.querySelector('[data-region-status="soon"]')?.textContent).toBe('soon')
    expect(second.querySelector('a')).toBeNull()
    expect(second.textContent).toContain('Example')
  })
})

describe('Join (D5)', () => {
  it('renders the emphasised lead', () => {
    const { container } = render(<Join />)
    expect(screen.getByRole('heading', { name: '/ join' })).toBeInTheDocument()
    expect(container.querySelector('.strong')?.textContent).toBe(JOIN.lead)
  })

  it('renders every member with their name and links', () => {
    render(<Join />)
    const rows = document.querySelectorAll('[data-member]')
    expect(rows).toHaveLength(MEMBERS.length)
    for (const member of MEMBERS) {
      expect(screen.getByText(member.name)).toBeInTheDocument()
      for (const link of member.links) {
        expect(screen.getByRole('link', { name: link.label })).toHaveAttribute('href', link.href)
      }
    }
  })

  it('adding a member is adding content — the section renders whatever is in MEMBERS', () => {
    render(<Join />)
    const names = Array.from(document.querySelectorAll('[data-member-name]')).map(
      (el) => el.textContent,
    )
    expect(names).toEqual(MEMBERS.map((m) => m.name))
  })

  it('is exposed under the #join anchor', () => {
    const { container } = render(<Join />)
    expect(container.querySelector('#join')).not.toBeNull()
  })
})

describe('SiteFooter (D6)', () => {
  it('renders the copyright', () => {
    render(<SiteFooter />)
    expect(screen.getByRole('contentinfo')).toHaveTextContent(COPYRIGHT)
  })

  it('renders no links — the community has no official accounts', () => {
    render(<SiteFooter />)
    expect(within(screen.getByRole('contentinfo')).queryAllByRole('link')).toHaveLength(0)
  })

  it('renders no online-visitor count (CI-2)', () => {
    render(<SiteFooter />)
    expect(screen.getByRole('contentinfo')).not.toHaveTextContent('people online')
  })
})

describe('ThemeInitScript (C4)', () => {
  it('emits the boot script inline, with no async or defer', () => {
    const { container } = render(<ThemeInitScript />)
    const script = container.querySelector('script')
    expect(script).not.toBeNull()
    expect(script?.innerHTML).toBe(THEME_INIT_SCRIPT)
    expect(script?.hasAttribute('async')).toBe(false)
    expect(script?.hasAttribute('defer')).toBe(false)
    expect(script?.hasAttribute('src')).toBe(false)
  })
})
