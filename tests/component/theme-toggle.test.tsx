import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ThemeToggle } from '@/components/theme-toggle'

/** contracts/theme-contract.md C6. Queried by role and name, never by test-id. */

beforeEach(() => {
  document.documentElement.removeAttribute('data-theme')
})

afterEach(() => {
  document.documentElement.removeAttribute('data-theme')
})

describe('ThemeToggle — C6', () => {
  it('renders a real button', () => {
    render(<ThemeToggle />)
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('shows [ paper ] while night is active', () => {
    render(<ThemeToggle />)
    expect(screen.getByRole('button')).toHaveTextContent('[ paper ]')
  })

  it('has an accessible name conveying the action, not just the bracketed text', () => {
    render(<ThemeToggle />)
    const name = screen.getByRole('button').getAttribute('aria-label') ?? ''
    expect(name.toLowerCase()).toContain('paper')
    expect(name).not.toBe('[ paper ]')
    expect(name.length).toBeGreaterThan('[ paper ]'.length)
  })

  it('switches to paper and flips its label on click', async () => {
    const user = userEvent.setup()
    render(<ThemeToggle />)
    await user.click(screen.getByRole('button'))
    expect(document.documentElement.getAttribute('data-theme')).toBe('paper')
    expect(screen.getByRole('button')).toHaveTextContent('[ night ]')
  })

  it('switches back to night, removing the attribute entirely (C3)', async () => {
    const user = userEvent.setup()
    render(<ThemeToggle />)
    await user.click(screen.getByRole('button'))
    await user.click(screen.getByRole('button'))
    // Night is the bare default — data-theme="night" must never be emitted.
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false)
    expect(screen.getByRole('button')).toHaveTextContent('[ paper ]')
  })

  it('activates with Enter', async () => {
    const user = userEvent.setup()
    render(<ThemeToggle />)
    await user.tab()
    expect(screen.getByRole('button')).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(document.documentElement.getAttribute('data-theme')).toBe('paper')
  })

  it('activates with Space', async () => {
    const user = userEvent.setup()
    render(<ThemeToggle />)
    await user.tab()
    await user.keyboard(' ')
    expect(document.documentElement.getAttribute('data-theme')).toBe('paper')
  })

  it('carries the hook the noscript rule targets (C7)', () => {
    render(<ThemeToggle />)
    expect(screen.getByRole('button')).toHaveAttribute('data-theme-toggle')
  })

  it('does not navigate or submit', () => {
    render(<ThemeToggle />)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
  })

  it('renders only the button — the placement wrapper belongs to the page', () => {
    const { container } = render(<ThemeToggle />)
    expect(container.children).toHaveLength(1)
    expect(container.firstElementChild?.tagName).toBe('BUTTON')
  })
})

describe('ThemeToggle — localised labels and names (C6 as amended, feature 002)', () => {
  const cs = {
    labels: { paper: 'papír', night: 'noc' },
    names: { paper: 'papír', night: 'noc' },
  }

  it('shows the localised label for the theme it switches to', () => {
    render(<ThemeToggle labels={cs.labels} names={cs.names} />)
    expect(screen.getByRole('button')).toHaveTextContent('[ papír ]')
  })

  it('uses the localised accessible name as given', () => {
    render(<ThemeToggle labels={cs.labels} names={cs.names} />)
    expect(screen.getByRole('button', { name: 'papír' })).toBeInTheDocument()
  })

  it('flips both the label and the name on activation', async () => {
    const user = userEvent.setup()
    render(<ThemeToggle labels={cs.labels} names={cs.names} />)
    await user.click(screen.getByRole('button'))
    expect(screen.getByRole('button')).toHaveTextContent('[ noc ]')
    expect(screen.getByRole('button', { name: 'noc' })).toBeInTheDocument()
  })
})
