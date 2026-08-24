import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PALETTES, TOKEN_NAMES, type ThemeName, type TokenName } from '@/lib/tokens'

/**
 * Keeps `design/` and `lib/tokens.ts` honest about each other.
 *
 * `design/` is read-only input: the handoff is unzipped over the whole
 * directory, so a re-export replaces every file in it and silently reverts any
 * edit made here. That has already happened once — a re-export removed a block
 * added downstream and restored a stale palette elsewhere in the bundle.
 *
 * Rather than policing that by hand, this test parses the token table the
 * exporter reliably produces in design/README.md and asserts it matches what
 * actually ships. A re-export that changes a token now fails here, loudly, at
 * the moment it lands — instead of the design source and the code drifting
 * apart unnoticed.
 *
 * When it fails, that is not a bug in the test. Decide which side is right,
 * then update `lib/tokens.ts` to match the design, or go back to the designer.
 */

const README = readFileSync(join(process.cwd(), 'design', 'README.md'), 'utf8')

interface DesignToken {
  readonly token: string
  readonly night: string
  readonly paper: string
}

/** Parses the `| Token | night | paper | Used for |` table out of the handoff. */
function parseTokenTable(markdown: string): DesignToken[] {
  const rows: DesignToken[] = []
  for (const line of markdown.split('\n')) {
    const match = /^\|\s*(\w+)\s*\|\s*(#[0-9a-fA-F]{6})\s*\|\s*(#[0-9a-fA-F]{6})\s*\|/.exec(line)
    if (match) {
      rows.push({ token: match[1]!, night: match[2]!.toLowerCase(), paper: match[3]!.toLowerCase() })
    }
  }
  return rows
}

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

const designTokens = parseTokenTable(README)
const TEXT_TOKENS: readonly TokenName[] = ['body', 'strong', 'muted', 'link', 'live']

describe('design/README.md token table is parseable', () => {
  it('the handoff still contains a token table', () => {
    expect(
      designTokens.length,
      'No token table found in design/README.md. A re-export may have changed its shape — ' +
        'update the parser in this test to match, do not delete the check.',
    ).toBeGreaterThan(0)
  })

  it('defines every token the code expects', () => {
    expect(designTokens.map((t) => t.token).sort()).toEqual([...TOKEN_NAMES].sort())
  })
})

describe('the design source and lib/tokens.ts agree', () => {
  it.each(designTokens)('$token matches in both themes', (row) => {
    const themes: readonly ThemeName[] = ['night', 'paper']
    for (const theme of themes) {
      const shipped = PALETTES[theme][row.token as TokenName]
      expect(
        shipped.toLowerCase(),
        `design/README.md says ${theme}.${row.token} is ${row[theme]}, but lib/tokens.ts ships ` +
          `${shipped}. A re-export may have changed the design source. Decide which is right, ` +
          `then update lib/tokens.ts — do not edit design/, it is regenerated wholesale.`,
      ).toBe(row[theme])
    }
  })
})

describe('the design source itself meets WCAG AA', () => {
  // Guards the upstream values, not just what we mirrored. The paper `muted`
  // and `live` tokens once shipped at 3.45:1 and 3.14:1; this catches a
  // re-export reintroducing anything similar at the source.
  it.each(designTokens.filter((t) => TEXT_TOKENS.includes(t.token as TokenName)))(
    '$token clears 4.5:1 in both themes as written in the handoff',
    (row) => {
      const bg = designTokens.find((t) => t.token === 'bg')
      expect(bg).toBeDefined()
      for (const theme of ['night', 'paper'] as const) {
        const ratio = contrastRatio(row[theme], bg![theme])
        expect(
          ratio,
          `design/README.md ships ${theme}.${row.token} = ${row[theme]} on ${bg![theme]}, ` +
            `which measures ${ratio.toFixed(2)}:1 and fails WCAG AA for normal-size text.`,
        ).toBeGreaterThanOrEqual(4.5)
      }
    },
  )
})
