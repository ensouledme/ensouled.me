/**
 * The two theme palettes — the single source of truth for every colour that
 * ships. `styles/tokens.css` is generated from this file by
 * `scripts/generate-tokens.mjs`, and `tests/unit/contrast.test.ts` asserts
 * against it, so the CSS and the contrast gate can never disagree.
 *
 * Values are verbatim from design/README.md. The paper `muted` and `live`
 * tokens were corrected for WCAG AA (spec FR-024) and adopted back into the
 * design source, so this table matches it exactly.
 */

export const TOKEN_NAMES = ['bg', 'body', 'strong', 'muted', 'rule', 'link', 'live'] as const
export type TokenName = (typeof TOKEN_NAMES)[number]

export type Palette = Readonly<Record<TokenName, string>>

export const PALETTES = {
  night: {
    bg: '#0e0e12',
    body: '#ededd2',
    strong: '#ffffd8',
    muted: '#9a9aa4',
    rule: '#26262e',
    link: '#98a8ff',
    live: '#00c39a',
  },
  paper: {
    bg: '#ffffd8',
    body: '#33332c',
    strong: '#16161a',
    muted: '#6f6f5c', // corrected from #8a8a72 (3.45:1) → 5.01:1
    rule: '#d9d9b4',
    link: '#2a4bff',
    live: '#00785d', // corrected from #00a37f (3.14:1) → 5.34:1
  },
} as const satisfies Record<string, Palette>

export type ThemeName = keyof typeof PALETTES
