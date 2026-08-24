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
import { existsSync, readFileSync } from 'node:fs'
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

const htmlPath = [
  join(ROOT, '.next', 'server', 'app', 'index.html'),
  join(ROOT, '.next', 'server', 'app', 'page.html'),
].find(existsSync)
if (!htmlPath) {
  console.error('FAIL: could not find the prerendered homepage HTML.')
  process.exit(1)
}

const html = readFileSync(htmlPath, 'utf8')
const srcs = [...new Set([...html.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1]))]
const routeTotal = srcs
  .map((src) => join(ROOT, '.next', src.replace(/^\/_next\//, '')))
  .filter((file) => existsSync(file) && !sharedNames.has(basename(file)))
  .reduce((sum, file) => sum + gzipOf(file), 0)

console.log(`shared bundle:      ${kb(sharedTotal)} gz  (budget ${kb(SHARED_BUDGET)})`)
console.log(`homepage route adds:${kb(routeTotal).padStart(9)} gz  (budget ${kb(PER_ROUTE_BUDGET)})`)
console.log(`total on first load:${kb(sharedTotal + routeTotal).padStart(9)} gz`)

let failed = false
if (sharedTotal > SHARED_BUDGET) {
  console.error(`FAIL: shared bundle over by ${kb(sharedTotal - SHARED_BUDGET)}`)
  failed = true
}
if (routeTotal > PER_ROUTE_BUDGET) {
  console.error(`FAIL: homepage route over by ${kb(routeTotal - PER_ROUTE_BUDGET)}`)
  failed = true
}
if (failed) process.exit(1)

console.log(
  `PASS: ${kb(SHARED_BUDGET - sharedTotal)} shared headroom, ` +
    `${kb(PER_ROUTE_BUDGET - routeTotal)} route headroom`,
)
