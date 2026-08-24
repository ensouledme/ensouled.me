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

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, readTheme, serverSnapshot)
  const next: Theme = theme === 'paper' ? 'night' : 'paper'

  return (
    <div className={styles.wrapper} data-region="theme-toggle">
      <button
        type="button"
        className={styles.toggle}
        data-theme-toggle
        aria-label={`switch to the ${next} theme`}
        onClick={() => {
          applyTheme(next)
          // Failures are swallowed inside writeStoredTheme: blocked or full
          // storage must never break the in-view switch (VR-4).
          writeStoredTheme(next)
        }}
      >
        {`[ ${next} ]`}
      </button>
    </div>
  )
}
