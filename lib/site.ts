/**
 * Where the sites live. Dependency-free on purpose: next.config.ts imports
 * this file to derive its host rules, and the config loader resolves only
 * one level of TypeScript imports — pulling in lib/regions.ts from there
 * fails on its path alias. So the domains are declared here, once, and
 * lib/regions.ts reads them; tests/unit/regions.test.ts asserts every entry
 * belongs to a live region.
 */

/** The international site. Regional pages link back to it with absolute URLs. */
export const INTERNATIONAL_ORIGIN = 'https://ensouled.me'

/**
 * Regions that have their own domain, by region code: `https://host`, no
 * path, no trailing slash. A region listed here is served at that origin's
 * root — next.config rewrites `/` on that host to `/<code>` and redirects
 * `/<code>` on the international host there — and every link to it is
 * absolute (feature 003). A region not listed here lives at `/<code>` only.
 */
export const REGION_ORIGINS: Readonly<Record<string, string>> = {
  czechia: 'https://odusevneli.cz',
}
