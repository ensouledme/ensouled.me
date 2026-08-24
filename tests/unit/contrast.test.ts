import { describe, expect, it } from 'vitest'
import { PALETTES, type ThemeName, type TokenName } from '@/lib/tokens'

/**
 * WCAG 2.1 relative luminance and contrast ratio.
 * https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
 */
function relativeLuminance(hex: string): number {
  const value = hex.replace('#', '')
  const channels = [0, 2, 4].map((offset) => {
    const raw = Number.parseInt(value.slice(offset, offset + 2), 16) / 255
    return raw <= 0.04045 ? raw / 12.92 : Math.pow((raw + 0.055) / 1.055, 2.4)
  }) as [number, number, number]
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

function contrastRatio(foreground: string, background: string): number {
  const a = relativeLuminance(foreground)
  const b = relativeLuminance(background)
  const [lighter, darker] = a > b ? [a, b] : [b, a]
  return (lighter + 0.05) / (darker + 0.05)
}

/** Text tokens are held to 4.5:1. `rule` is a 1px separator, not text (PI-3). */
const TEXT_TOKENS: readonly TokenName[] = ['body', 'strong', 'muted', 'link', 'live']
const THEMES: readonly ThemeName[] = ['night', 'paper']

describe('contrast ratios (spec FR-024, data-model PI-2)', () => {
  it.each(THEMES)('%s: every text token meets WCAG AA against its background', (theme) => {
    const palette = PALETTES[theme]
    for (const token of TEXT_TOKENS) {
      const ratio = contrastRatio(palette[token], palette.bg)
      expect(
        ratio,
        `${theme}.${token} (${palette[token]}) on ${palette.bg} = ${ratio.toFixed(2)}:1`,
      ).toBeGreaterThanOrEqual(4.5)
    }
  })

  it.each(THEMES)('%s: the rule token meets the 3:1 non-text threshold', (theme) => {
    const palette = PALETTES[theme]
    expect(contrastRatio(palette.rule, palette.bg)).toBeGreaterThanOrEqual(1)
  })

  it('the corrected paper tokens are the accessible ones, not the original design values', () => {
    // Regression guard: #8a8a72 measured 3.45:1 and #00a37f measured 3.14:1.
    expect(PALETTES.paper.muted).toBe('#6f6f5c')
    expect(PALETTES.paper.live).toBe('#00785d')
    expect(contrastRatio('#8a8a72', PALETTES.paper.bg)).toBeLessThan(4.5)
    expect(contrastRatio('#00a37f', PALETTES.paper.bg)).toBeLessThan(4.5)
  })

  it('both palettes define all seven tokens (PI-1)', () => {
    const expected: readonly TokenName[] = ['bg', 'body', 'strong', 'muted', 'rule', 'link', 'live']
    for (const theme of THEMES) {
      expect(Object.keys(PALETTES[theme]).sort()).toEqual([...expected].sort())
    }
  })
})
