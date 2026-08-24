/**
 * Launch gate — FR-027.
 *
 * The three footer social links ship as placeholders by design: the markup
 * matches design/README.md D6, but the destinations are not real yet. The page
 * must not reach production in that state.
 *
 * This is deliberately NOT part of the PR test suite. Failing every run would
 * block ordinary development on a content dependency; failing the deploy path
 * blocks exactly what needs blocking.
 *
 * To close it: replace the hrefs in lib/content.ts with the community's real
 * destinations.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Bare platform homepages. A social link pointing at one of these is a
 * placeholder, not a destination. Kept as a guard even now that all links are
 * real, so a future addition cannot ship half-finished.
 */
const PLACEHOLDERS = new Set([
  'https://x.com/',
  'https://www.linkedin.com/',
  'https://discord.com/',
  'https://www.discord.com/',
])

const source = readFileSync(join(process.cwd(), 'lib', 'content.ts'), 'utf8')
const links = [...source.matchAll(/\{\s*label:\s*'([^']+)',\s*href:\s*'([^']+)'\s*\}/g)].map(
  ([, label, href]) => ({ label, href }),
)

if (links.length === 0) {
  console.error('FAIL: could not parse SOCIAL_LINKS from lib/content.ts')
  process.exit(1)
}

const unresolved = links.filter((l) => PLACEHOLDERS.has(l.href))

for (const { label, href } of links) {
  console.log(`  ${PLACEHOLDERS.has(href) ? '✗' : '✓'} ${label.padEnd(9)} ${href}`)
}

if (unresolved.length > 0) {
  console.error(
    `\nNOT LAUNCH READY: ${unresolved.length} of ${links.length} social links are still placeholders.` +
      `\nReplace them in lib/content.ts with the real destinations (FR-027).`,
  )
  process.exit(1)
}

console.log('\nLaunch ready: all social links point at real destinations.')
