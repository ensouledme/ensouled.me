import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_THEME, THEME_STORAGE_KEY } from '@/lib/theme'
import { readStoredTheme, resolveTheme, themeSchema } from '@/lib/theme-schema'

/** contracts/theme-contract.md C2 — the resolution table both implementations must agree on. */
export const RESOLUTION_TABLE: ReadonlyArray<readonly [unknown, 'night' | 'paper', string]> = [
  ['paper', 'paper', 'the only value that resolves to paper'],
  ['night', 'night', 'explicit night'],
  [null, 'night', 'key absent'],
  [undefined, 'night', 'undefined'],
  ['', 'night', 'empty string'],
  ['Paper', 'night', 'case-sensitive: capitalised'],
  ['PAPER', 'night', 'case-sensitive: upper'],
  ['dark', 'night', 'unrecognised value'],
  ['light', 'night', 'unrecognised value'],
  [' paper ', 'night', 'whitespace is not trimmed'],
  ['{"theme":"paper"}', 'night', 'JSON is not unwrapped'],
  [42, 'night', 'non-string number'],
  [{ theme: 'paper' }, 'night', 'non-string object'],
  [['paper'], 'night', 'non-string array'],
  [true, 'night', 'non-string boolean'],
]

describe('theme contract C1 — storage key', () => {
  it('is the exact shared key', () => {
    expect(THEME_STORAGE_KEY).toBe('ensouled-theme')
  })
})

describe('theme contract C2 — resolveTheme', () => {
  it.each(RESOLUTION_TABLE)('resolveTheme(%o) === %s (%s)', (input, expected) => {
    expect(resolveTheme(input)).toBe(expected)
  })

  it('never throws, for any input (VR-5)', () => {
    const hostile: unknown[] = [Symbol('paper'), () => 'paper', new Map(), NaN, Infinity, -0, 0n]
    for (const value of hostile) {
      expect(() => resolveTheme(value)).not.toThrow()
      expect(resolveTheme(value)).toBe(DEFAULT_THEME)
    }
  })

  it('defaults to night (FR-010)', () => {
    expect(DEFAULT_THEME).toBe('night')
  })

  it('accepts exactly the two valid values via the schema', () => {
    expect(themeSchema.safeParse('night').success).toBe(true)
    expect(themeSchema.safeParse('paper').success).toBe(true)
    expect(themeSchema.safeParse('dusk').success).toBe(false)
  })
})

describe('readStoredTheme — storage failures are never fatal', () => {
  it('returns the stored value when readable', () => {
    const storage = { getItem: vi.fn().mockReturnValue('paper') }
    expect(readStoredTheme(storage)).toBe('paper')
    expect(storage.getItem).toHaveBeenCalledWith(THEME_STORAGE_KEY)
  })

  it('returns night when reading throws (VR-3)', () => {
    const storage = {
      getItem: vi.fn(() => {
        throw new DOMException('SecurityError')
      }),
    }
    expect(readStoredTheme(storage)).toBe('night')
  })

  it('returns night when storage is entirely unavailable', () => {
    expect(readStoredTheme(null)).toBe('night')
    expect(readStoredTheme(undefined)).toBe('night')
  })

  it('returns night when the stored value is invalid (VR-2)', () => {
    expect(readStoredTheme({ getItem: () => 'dark' })).toBe('night')
  })
})
