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
