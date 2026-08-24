/**
 * Launch gate — FR-027.
 *
 * Every contact link on the page must point at a real destination. A link to a
 * bare platform homepage is a placeholder, not a contact, and must not reach
 * production.
 *
 * This is deliberately NOT part of the PR test suite. Failing every run would
 * block ordinary development on a content dependency; failing the deploy path
 * blocks exactly what needs blocking.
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
  console.error('FAIL: could not parse member links from lib/content.ts')
  process.exit(1)
}

const unresolved = links.filter((l) => PLACEHOLDERS.has(l.href))

for (const { label, href } of links) {
  console.log(`  ${PLACEHOLDERS.has(href) ? '✗' : '✓'} ${label.padEnd(9)} ${href}`)
}

if (unresolved.length > 0) {
  console.error(
    `\nNOT LAUNCH READY: ${unresolved.length} of ${links.length} contact links are placeholders.` +
      `\nReplace them in lib/content.ts with real destinations (FR-027).`,
  )
  process.exit(1)
}

console.log('\nLaunch ready: all contact links point at real destinations.')
