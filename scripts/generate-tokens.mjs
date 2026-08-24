/**
 * Generates styles/tokens.css from lib/tokens.ts.
 *
 * The palettes are defined once, in TypeScript, so the contrast test and the
 * shipped CSS read the same values. Running this on predev/prebuild means the
 * two cannot drift.
 *
 * Night lives on bare :root — absent `data-theme` means night (contract C3),
 * so a boot-script failure degrades to the correct default rather than to an
 * unstyled page.
 */
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const { PALETTES, TOKEN_NAMES } = await import(join(root, 'lib', 'tokens.ts'))

const declarations = (palette) =>
  TOKEN_NAMES.map((token) => `  --${token}: ${palette[token]};`).join('\n')

const css = `/*
 * GENERATED FILE — do not edit.
 * Source: lib/tokens.ts · Generator: scripts/generate-tokens.mjs
 * Edit the palette there; this file is rewritten on every dev and build run.
 */

:root {
${declarations(PALETTES.night)}
}

[data-theme='paper'] {
${declarations(PALETTES.paper)}
}
`

const out = join(root, 'styles', 'tokens.css')
writeFileSync(out, css, 'utf8')
console.log(`generate-tokens: wrote ${TOKEN_NAMES.length} tokens × 2 themes → styles/tokens.css`)
