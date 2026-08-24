import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Intro } from '@/components/homepage/intro'
import { Join } from '@/components/homepage/join'
import { Projects } from '@/components/homepage/projects'
import { SiteFooter } from '@/components/homepage/site-footer'
import { ThemeInitScript } from '@/components/theme-init-script'
import { COPYRIGHT, INTRO, JOIN, MEMBERS, PROJECTS } from '@/lib/content'
import { THEME_INIT_SCRIPT } from '@/lib/theme-init'

describe('Intro (D3)', () => {
  it('renders the full intro with the brand emphasised', () => {
    const { container } = render(<Intro />)
    expect(container.textContent).toBe(`${INTRO.brand}${INTRO.rest}`)
    expect(container.querySelector('.strong')?.textContent).toBe(INTRO.brand)
  })
})

describe('Projects (D4)', () => {
  it('renders the /projects heading and four rows in order', () => {
    render(<Projects />)
    expect(screen.getByRole('heading', { name: '/ projects' })).toBeInTheDocument()
    const names = Array.from(document.querySelectorAll('[data-project-name]')).map(
      (el) => el.textContent,
    )
    expect(names).toEqual(PROJECTS.map((p) => p.name))
  })

  it('renders each status, and no project name is a link (FR-026)', () => {
    render(<Projects />)
    const statuses = Array.from(document.querySelectorAll('[data-project-status]')).map(
      (el) => el.textContent,
    )
    expect(statuses).toEqual(['live', 'live', 'soon', 'soon'])
    expect(document.querySelectorAll('[data-project-name] a')).toHaveLength(0)
  })

  it('is exposed under the #projects anchor', () => {
    const { container } = render(<Projects />)
    expect(container.querySelector('#projects')).not.toBeNull()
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
