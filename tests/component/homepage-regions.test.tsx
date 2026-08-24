import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Intro } from '@/components/homepage/intro'
import { Join } from '@/components/homepage/join'
import { Projects } from '@/components/homepage/projects'
import { SiteFooter } from '@/components/homepage/site-footer'
import { ThemeInitScript } from '@/components/theme-init-script'
import { CONTACT_EMAIL, COPYRIGHT, INTRO, JOIN, PROJECTS, SOCIAL_LINKS } from '@/lib/content'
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
  it('renders the emphasised lead and a mailto link', () => {
    const { container } = render(<Join />)
    expect(screen.getByRole('heading', { name: '/ join' })).toBeInTheDocument()
    expect(container.querySelector('.strong')?.textContent).toBe(JOIN.lead)
    expect(screen.getByRole('link', { name: CONTACT_EMAIL })).toHaveAttribute(
      'href',
      `mailto:${CONTACT_EMAIL}`,
    )
  })

  it('is exposed under the #join anchor', () => {
    const { container } = render(<Join />)
    expect(container.querySelector('#join')).not.toBeNull()
  })
})

describe('SiteFooter (D6)', () => {
  it('renders the copyright and three social links', () => {
    render(<SiteFooter />)
    const footer = screen.getByRole('contentinfo')
    expect(footer).toHaveTextContent(COPYRIGHT)
    for (const social of SOCIAL_LINKS) {
      expect(within(footer).getByRole('link', { name: social.label })).toHaveAttribute(
        'href',
        social.href,
      )
    }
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
