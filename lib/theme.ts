/**
 * Client-safe theme primitives. **This module must stay dependency-free.**
 *
 * The theme toggle is the only client component in the project, and it imports
 * from here. Anything imported into this file lands in the client bundle: an
 * earlier version re-exported the Zod schema from here and pulled ~63KB of Zod
 * into the browser to obtain two string constants. Runtime validation lives in
 * `lib/theme-schema.ts`, which the client never imports.
 *
 * See contracts/theme-contract.md C1.
 */

export const THEME_STORAGE_KEY = 'ensouled-theme'

export const THEMES = ['night', 'paper'] as const

export type Theme = (typeof THEMES)[number]

export const DEFAULT_THEME: Theme = 'night'

/**
 * The query parameter that carries a theme across origins (contract C11).
 * Storage is per origin and ensouled.me and odusevneli.cz share nothing, so a
 * cross-site link appends `?theme=<current>`; the boot script on the other
 * side applies it before first paint, stores it, and strips it from the URL.
 */
export const THEME_QUERY_PARAM = 'theme'

/** The theme the document is showing right now — the C3 attribute, read back. */
export function readDocumentTheme(): Theme {
  return document.documentElement.getAttribute('data-theme') === 'paper' ? 'paper' : DEFAULT_THEME
}

/**
 * `href` with `?theme=<theme>` added before any hash, replacing an existing
 * theme parameter rather than adding a second. Pure; safe on the server.
 */
export function hrefWithTheme(href: string, theme: Theme): string {
  const hashAt = href.indexOf('#')
  const hash = hashAt === -1 ? '' : href.slice(hashAt)
  const beforeHash = hashAt === -1 ? href : href.slice(0, hashAt)
  const queryAt = beforeHash.indexOf('?')
  const path = queryAt === -1 ? beforeHash : beforeHash.slice(0, queryAt)
  const params = queryAt === -1 ? [] : beforeHash.slice(queryAt + 1).split('&')
  const kept = params.filter((p) => p !== '' && !p.startsWith(`${THEME_QUERY_PARAM}=`))
  kept.push(`${THEME_QUERY_PARAM}=${theme}`)
  return `${path}?${kept.join('&')}${hash}`
}

/**
 * Persists the choice. A throw is swallowed: the in-page theme change must
 * still apply for the current view (VR-4).
 */
export function writeStoredTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Storage unavailable or full — the attribute change still stands.
  }
}
