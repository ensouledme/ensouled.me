import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { CrossSiteLink } from '@/components/cross-site-link'

/**
 * contracts/theme-contract.md C11 — a link that leaves this origin carries the
 * current theme as ?theme=… so the other site can paint it before first frame.
 * The href is decorated on interaction, not at render: the static HTML cannot
 * know the visitor's theme, and the C3 attribute is the live source of truth.
 */

beforeEach(() => {
  document.documentElement.removeAttribute('data-theme')
})

afterEach(() => {
  document.documentElement.removeAttribute('data-theme')
})

const HREF = 'https://ensouled.me/#regions'

describe('CrossSiteLink — C11', () => {
  it('renders a plain link with the bare href, so it works without scripting', () => {
    render(<CrossSiteLink href={HREF}>ensouled</CrossSiteLink>)
    const link = screen.getByRole('link', { name: 'ensouled' })
    expect(link).toHaveAttribute('href', HREF)
    expect(link.tagName).toBe('A')
  })

  it('adds the current theme on pointer down — night when the attribute is absent', () => {
    render(<CrossSiteLink href={HREF}>ensouled</CrossSiteLink>)
    const link = screen.getByRole('link', { name: 'ensouled' })
    fireEvent.pointerDown(link)
    expect(link).toHaveAttribute('href', 'https://ensouled.me/?theme=night#regions')
  })

  it('adds paper when the document is in paper', () => {
    document.documentElement.setAttribute('data-theme', 'paper')
    render(<CrossSiteLink href={HREF}>ensouled</CrossSiteLink>)
    const link = screen.getByRole('link', { name: 'ensouled' })
    fireEvent.pointerDown(link)
    expect(link).toHaveAttribute('href', 'https://ensouled.me/?theme=paper#regions')
  })

  it('also decorates on focus, so keyboard activation carries the theme', () => {
    document.documentElement.setAttribute('data-theme', 'paper')
    render(<CrossSiteLink href={HREF}>ensouled</CrossSiteLink>)
    const link = screen.getByRole('link', { name: 'ensouled' })
    fireEvent.focus(link)
    expect(link).toHaveAttribute('href', 'https://ensouled.me/?theme=paper#regions')
  })

  it('reflects the theme at the moment of interaction, not at render', () => {
    render(<CrossSiteLink href={HREF}>ensouled</CrossSiteLink>)
    const link = screen.getByRole('link', { name: 'ensouled' })
    fireEvent.pointerDown(link)
    expect(link).toHaveAttribute('href', 'https://ensouled.me/?theme=night#regions')
    document.documentElement.setAttribute('data-theme', 'paper')
    fireEvent.pointerDown(link)
    expect(link).toHaveAttribute('href', 'https://ensouled.me/?theme=paper#regions')
  })

  it('passes className and other anchor attributes through', () => {
    render(
      <CrossSiteLink href={HREF} className="mutedLink" data-x="1">
        ensouled
      </CrossSiteLink>,
    )
    const link = screen.getByRole('link', { name: 'ensouled' })
    expect(link).toHaveClass('mutedLink')
    expect(link).toHaveAttribute('data-x', '1')
  })
})
