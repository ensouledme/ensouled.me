import { z } from 'zod'
import { DEFAULT_THEME, THEME_STORAGE_KEY, THEMES, type Theme } from './theme'

/**
 * Runtime validation for the stored theme preference.
 *
 * `localStorage` is untrusted input crossing a trust boundary: user-writable,
 * surviving deploys, and possibly holding values written by an earlier version
 * of the site or an unrelated tool on the same origin. Constitution Principle I
 * requires a schema here, not a cast.
 *
 * Kept out of `lib/theme.ts` so Zod never reaches the client bundle — the
 * toggle needs the constants, not the validator. See contracts C2.
 */

export const themeSchema = z.enum(THEMES)

/**
 * Total and case-sensitive: anything the schema rejects becomes night.
 * Accepts `unknown` so it also absorbs non-string values (VR-2, VR-5).
 */
export function resolveTheme(raw: unknown): Theme {
  const parsed = themeSchema.safeParse(raw)
  return parsed.success ? parsed.data : DEFAULT_THEME
}

/** The subset of the Storage interface this module needs. */
export interface ThemeStorage {
  getItem(key: string): string | null
}

/**
 * Reads the stored preference, tolerating every failure mode: absent storage,
 * a throwing accessor (Safari private mode, blocked site data), or an
 * unrecognised value. Never throws (VR-3).
 */
export function readStoredTheme(storage: ThemeStorage | null | undefined): Theme {
  if (!storage) return DEFAULT_THEME
  try {
    return resolveTheme(storage.getItem(THEME_STORAGE_KEY))
  } catch {
    return DEFAULT_THEME
  }
}
