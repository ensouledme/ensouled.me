'use client'

import { useSyncExternalStore } from 'react'
import { DEFAULT_THEME, type Theme, writeStoredTheme } from '@/lib/theme'
import styles from './theme-toggle.module.css'

/**
 * The only client component in the project (Principle II).
 *
 * It does not own the *initial* theme — the inline boot script in <head> sets
 * `data-theme` before the first paint, so React never races it (FR-013). The
 * `data-theme` attribute on <html> is the single source of truth during a page
 * view, so this subscribes to it as an external store rather than mirroring it
 * into component state.
 *
 * `getServerSnapshot` returns the default, matching what the statically
 * rendered HTML contains. That keeps the first client render identical to the
 * server's — which is what stops a hydration mismatch from patching away the
 * attribute the boot script just set — and React re-reads the real value
 * immediately after hydrating.
 */

function readTheme(): Theme {
  return document.documentElement.getAttribute('data-theme') === 'paper' ? 'paper' : DEFAULT_THEME
}

function subscribe(onStoreChange: () => void): () => void {
  const observer = new MutationObserver(onStoreChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })
  return () => {
    observer.disconnect()
  }
}

function serverSnapshot(): Theme {
  return DEFAULT_THEME
}

function applyTheme(theme: Theme): void {
  // Contract C3: night is the bare default, so switching to night removes the
  // attribute rather than setting data-theme="night".
  if (theme === 'paper') {
    document.documentElement.setAttribute('data-theme', 'paper')
  } else {
    document.documentElement.removeAttribute('data-theme')
  }
}

/** A pair of strings, one per theme the toggle can switch *to*. */
export interface ThemeStrings {
  readonly paper: string
  readonly night: string
}

const DEFAULT_LABELS: ThemeStrings = { paper: 'paper', night: 'night' }
const DEFAULT_NAMES: ThemeStrings = {
  paper: 'switch to the paper theme',
  night: 'switch to the night theme',
}

interface ThemeToggleProps {
  /** Bracketed label text; defaults to the English theme names. */
  readonly labels?: ThemeStrings
  /**
   * Accessible name. Defaults to an action phrase; regional pages pass the
   * localised theme name so it matches the visible label exactly (contract C6
   * as amended by feature 002).
   */
  readonly names?: ThemeStrings
}

/**
 * Renders only the `<button>`. Where it sits — its own right-aligned row on
 * the homepage, inline in the header on regional pages — is the page's
 * decision, made in a Server Component around this one.
 */
export function ThemeToggle({ labels = DEFAULT_LABELS, names = DEFAULT_NAMES }: ThemeToggleProps) {
  const theme = useSyncExternalStore(subscribe, readTheme, serverSnapshot)
  const next: Theme = theme === 'paper' ? 'night' : 'paper'

  // Switching themes must move nothing (C9, 002 FR-023). The two labels can
  // differ in length — "papír" and "noc" do — so the button reserves the
  // wider one's width and right-aligns its text. The face is monospace, so
  // `ch` is exact; the 4 covers the brackets and their inner spaces. Where
  // both labels are the same length, as on the homepage, this is a no-op.
  const reserve = Math.max(labels.paper.length, labels.night.length) + 4

  return (
    <button
      type="button"
      className={styles.toggle}
      style={{ minWidth: `${reserve}ch` }}
      data-theme-toggle
      aria-label={names[next]}
      onClick={() => {
        applyTheme(next)
        // Failures are swallowed inside writeStoredTheme: blocked or full
        // storage must never break the in-view switch (VR-4).
        writeStoredTheme(next)
      }}
    >
      {`[ ${labels[next]} ]`}
    </button>
  )
}
