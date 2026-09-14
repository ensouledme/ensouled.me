/**
 * Constitution Principle VI, Client JavaScript:
 *
 *   "≤ 170KB gzipped for the shared bundle; ≤ 100KB gzipped added by any
 *    single route."
 *
 * Two distinct budgets, checked separately. An earlier version of this script
 * summed everything the page loads and compared that single figure against the
 * 170KB shared-bundle limit — conflating the two clauses into a check stricter
 * than the rule, and reporting a failure that did not exist.
 *
 * "Shared bundle" maps to Next's `rootMainFiles` in build-manifest.json: the
 * framework chunks loaded on every route. Everything else a route pulls in is
 * that route's own addition.
 */
import { gzipSync } from 'node:zlib'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { basename, join } from 'node:path'

const SHARED_BUDGET = 170 * 1024
const PER_ROUTE_BUDGET = 100 * 1024
const ROOT = process.cwd()

const kb = (n) => `${(n / 1024).toFixed(1)}KB`
const gzipOf = (file) => (existsSync(file) ? gzipSync(readFileSync(file)).length : 0)

const manifestPath = join(ROOT, '.next', 'build-manifest.json')
if (!existsSync(manifestPath)) {
  console.error('FAIL: no build manifest. Run `npm run build` first.')
  process.exit(1)
}

const rootMainFiles = JSON.parse(readFileSync(manifestPath, 'utf8')).rootMainFiles ?? []
const sharedTotal = rootMainFiles.reduce((sum, f) => sum + gzipOf(join(ROOT, '.next', f)), 0)
const sharedNames = new Set(rootMainFiles.map((f) => basename(f)))

/**
 * Every prerendered route: index.html for `/` plus each top-level `<route>.html`
 * (today `czechia.html`). Each route is held to the per-route budget separately.
 */
const appDir = join(ROOT, '.next', 'server', 'app')
const routeHtml = existsSync(appDir)
  ? readdirSync(appDir)
      .filter((f) => f.endsWith('.html') && !f.startsWith('_'))
      .sort((a, b) => (a === 'index.html' ? -1 : b === 'index.html' ? 1 : a.localeCompare(b)))
  : []
if (routeHtml.length === 0) {
  console.error('FAIL: could not find any prerendered route HTML under .next/server/app/.')
  process.exit(1)
}

const routeAddition = (file) => {
  const html = readFileSync(join(appDir, file), 'utf8')
  const srcs = [...new Set([...html.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1]))]
  return srcs
    .map((src) => join(ROOT, '.next', src.replace(/^\/_next\//, '')))
    .filter((f) => existsSync(f) && !sharedNames.has(basename(f)))
    .reduce((sum, f) => sum + gzipOf(f), 0)
}
const routeName = (file) => (file === 'index.html' ? '/' : `/${file.replace(/\.html$/, '')}`)
const routes = routeHtml.map((file) => ({ route: routeName(file), total: routeAddition(file) }))

console.log(`shared bundle:      ${kb(sharedTotal)} gz  (budget ${kb(SHARED_BUDGET)})`)
for (const { route, total } of routes) {
  console.log(`route ${route.padEnd(9)} adds: ${kb(total).padStart(9)} gz  (budget ${kb(PER_ROUTE_BUDGET)})`)
}

let failed = false
if (sharedTotal > SHARED_BUDGET) {
  console.error(`FAIL: shared bundle over by ${kb(sharedTotal - SHARED_BUDGET)}`)
  failed = true
}
for (const { route, total } of routes) {
  if (total > PER_ROUTE_BUDGET) {
    console.error(`FAIL: route ${route} over by ${kb(total - PER_ROUTE_BUDGET)}`)
    failed = true
  }
}
if (failed) process.exit(1)

const worst = Math.max(...routes.map((r) => r.total))
console.log(
  `PASS: ${kb(SHARED_BUDGET - sharedTotal)} shared headroom, ` +
    `${kb(PER_ROUTE_BUDGET - worst)} route headroom on the heaviest route`,
)
