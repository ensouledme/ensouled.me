# Quickstart & Validation: regions section and the Czech regional page

**Feature**: `002-regions-czech-page` | **Date**: 2026-09-14

How to run both pages and prove the feature meets its spec. Assumes the
[001 quickstart](../001-homepage-two-themes/quickstart.md) setup — same Node, npm, and Playwright
prerequisites, same pins. For *what* to build see [plan.md](./plan.md), the
[data model](./data-model.md), and the [contracts](./contracts/); this file is only about running
and validating.

---

## Setup

```bash
npm install
npx playwright install --with-deps
npx next typegen        # generates the next/root-params types tsc needs; also run by `pretypecheck`
```

## Run

```bash
npm run dev                    # http://localhost:3000  and  http://localhost:3000/cs
npm run build && npm start     # production build — required for CSP, 404, static-render, and perf checks
```

Two things only behave correctly in a production build here, on top of the 001 list: the
`global-not-found` page (dev synthesises layouts it will not have in production) and the
`dynamicParams = false` 404 for unknown regions.

---

## Validation scenarios

Each maps to spec requirements. V1 and V2 are the content; V3 onward assume both pages render.

### V1 — The Czech page reads and links correctly (US1)

```bash
npm run test:e2e -- regional-content.spec.ts
```

**Expected**: `/czechia` has `<html lang="cs">`; in order: header (`oduševnělí` → `/czechia`,
`international` → `/#regions`, toggle), breadcrumb `/ regions / česko` with `regions` → `/#regions`,
the intro character for character with `Oduševnělí` emphasised and `ensouled` → `/`, `/ zapojte se`
with the lead emphasised and the same members as the homepage, and a footer with
`© 2026 ensouled` and `← zpět na ensouled` → `/`. No `#projects` section. Following `international`
and `regions` lands on the homepage with `#regions` in the URL; following `Oduševnělí` from the
homepage lands on `/czechia`.

Covers FR-007–FR-014, FR-017, SC-001, SC-002, SC-010.

### V2 — The homepage regions section (US2)

```bash
npm run test:e2e -- homepage-content.spec.ts
npm run test:component -- homepage-regions
```

**Expected**: content regions in order intro, projects, regions, join, footer. `/ regions` is a
heading; one row `Oduševnělí — Czechia, in Czech · live` with the name linking to `/czechia` and the
status in the `live` colour; the invitation paragraph with `Vlad` as a `mailto:`. The projects
section still reads "Projects are coming soon." with no rows. The component test renders the
section with a two-entry list and gets two rows, the second without a link when its status is
`soon`.

Covers FR-001–FR-006, SC-005.

**SC-005 dry run, 2026-09-14**: a throwaway second region (`code: 'xx'`, live, placeholder
content) was added on top of the finished feature. `npm run build` listed `/xx` as a static route
alongside `/czechia`, `/xx` rendered with `lang="xx"`, and the homepage rendered two rows. The only
files touched were `lib/regions.ts` (+2 lines) and the new `lib/regions/xx.ts`. Both were then
removed.

### V3 — Theme across pages (US3)

```bash
npm run test:e2e -- theme-cross-page.spec.ts pre-paint.spec.ts theme-switch.spec.ts theme-persistence.spec.ts
```

**Expected**: with `paper` chosen on `/`, twenty loads of `/czechia` sample the root background as
paper at the earliest observable moment — never night; then with `night` chosen on `/czechia`, twenty
loads of `/` sample night. On `/czechia` the toggle reads `[ papír ]` in night and `[ noc ]` in paper,
its accessible name is `papír` / `noc`, and activating it flips `data-theme` exactly as on the
homepage. The `reduced-motion` project shows no transition on either page.

Covers FR-015, FR-022, FR-023, SC-003.

### V4 — Accessibility on both pages (release gate)

```bash
npm run test:e2e -- a11y.spec.ts
npm run test:unit -- contrast
```

**Expected**: zero axe violations on `/` and `/czechia` in both themes. `/czechia` has title `oduševnělí`
and the Czech description. Every interactive element on each page is reached in one Tab pass with
a visible focus ring — on `/czechia` the order is header name, `international`, toggle, `regions`,
`ensouled`, member links, footer link.

Covers FR-026, SC-004, SC-009.

### V5 — Scripts disabled (both pages)

```bash
npm run test:e2e -- --project=nojs
```

**Expected**: `/czechia` renders all content in night; every link works; the toggle is absent from the
DOM and the accessibility tree (the header holds two links). Same for `/` as before.

Covers FR-024, SC-006.

### V6 — Responsive and zoom (both pages)

```bash
npm run test:e2e -- homepage-responsive.spec.ts
```

**Expected**: no horizontal scrolling at 320px or at 200% zoom on either page; the Czech intro
wraps without truncation and renders in JetBrains Mono (no fallback face for the diacritics).

Covers FR-026, SC-006.

### V7 — Design-source sync and frozen copy

```bash
npm run test:unit -- design-sync content regions
```

**Expected**: `design-sync.test.ts` parses `design/site-tokens.css`, finds seven tokens in each
theme, and every value equals `lib/tokens.ts` — the two assertions that failed on 2026-09-14
("no token table found", "defines every token") now pass against the new source, with no value
changed. It also asserts `design/README.md` still names `site-tokens.css` as the source of truth.
`content.test.ts` finds the regions label and invitation verbatim in the README;
`regions.test.ts` finds every Czech string verbatim, the voice rules hold, codes are unique, and
every live region has a page.

Covers FR-028–FR-030, SC-007.

### V8 — 404 and unknown regions (production build only)

```bash
npm run build && npm start
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/xx      # 404
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/a/b     # 404
curl -s http://localhost:3000/xx | grep -c 'this page does not exist'  # 1
```

**Expected**: both return 404 with the branded page — site typeface, night palette by default,
`back to home` link — not Next's default 404. Open one in the browser with paper stored: it
renders paper from the first frame, because the global not-found page uses the same
`DocumentShell` and boot script.

Covers research R2, spec edge case "unknown region route". This is the one place the experimental
`globalNotFound` flag matters, so check it by eye after any Next.js upgrade.

### V9 — CSP and headers (both pages)

```bash
npm run test:e2e -- csp.spec.ts
curl -sI http://localhost:3000/cs | grep -i content-security-policy
```

**Expected**: the same header on `/czechia` as on `/` — `script-src 'self' 'unsafe-inline'`, no
`'unsafe-eval'`, every other directive strict; no CSP violations in the console; theming works.

Covers theme-contract C5 as corrected.

### V10 — Budgets (both routes)

```bash
npm run build
node scripts/check-bundle-size.mjs
npm run lighthouse
```

**Expected**: the bundle check prints a line per route (`index.html`, `czechia.html`) and the `/czechia`
route addition is within a few bytes of the homepage's — both far under 100KB. Lighthouse runs
`/` and `/czechia`: Performance ≥ 90, Accessibility = 100, LCP ≤ 2.5s, CLS 0 on both.

Covers SC-008, Principle VI.

**Measured 2026-09-14** (production build, gzip):

| Route | Adds | Budget |
|-------|------|--------|
| `/` | 43.5KB | 100KB |
| `/czechia` | 43.5KB | 100KB |
| shared bundle | 126.6KB | 170KB |

Lighthouse, median of three runs per route: Performance 100, Accessibility 100, CLS 0 on both;
LCP 595ms on `/` and 585ms on `/czechia`.

### V11 — Visual comparison (manual)

1. `npm run build && npm start`; set the browser viewport to 924×540.
2. Open `/czechia` in night and compare with `design/screenshots/regional-cs-night.png`; switch to
   paper and compare with `regional-cs-paper.png`. The screenshots cover the header through the
   second line of the join paragraph: check the header baseline alignment, the 80px gap below it,
   the breadcrumb, the intro's wrap points and emphasis, the hairline, and the join label.
3. Open `/` and scroll to the regions section. The homepage screenshots end inside the projects
   list and do not show it, so compare against the regions block of
   `design/Ensouled Site.dc.html` opened in a browser: row layout, em dash spacing, `live` colour
   at the row end, the invitation's line-height.
4. Both pages, both themes: no element moves when the theme switches.

Covers FR-021, FR-025.

**Performed 2026-09-14.** Two findings:

1. **The content column was 632px, not 680px** — a feature 001 defect surfaced by this check. The
   global `box-sizing: border-box` reset made the column's `max-width: 680px` include its 24px
   side padding; the design file uses content-box, so its text runs the full 680px. Every wrap
   point on both pages was off against the screenshots. Fixed in `styles/global.css` by giving
   `.column` `box-sizing: content-box`, so the numbers read exactly as the design states them.
2. **Headless Chromium on Linux rounds glyph advances to whole pixels** (10px per character at
   17px where JetBrains Mono's true advance is 10.2px). On one borderline line — the homepage
   intro's first — that lets "humanity." fit where the design wraps it. Launching Chromium with
   `--font-render-hinting=none` restores fractional advances, and with it both pages match the
   design screenshots line for line: identical wrap points on every intro line, the header,
   breadcrumb, hairline, and join label within a pixel or two. This is a rendering-environment
   difference, not a CSS one.

One deliberate deviation: in paper theme the design screenshot shows "international" shifted
right because `[ noc ]` is narrower than `[ papír ]`. The shipped page holds it in place — the
toggle reserves the wider label's width (contract C9, FR-023 as amended in the theme contract).

---

## Full gate

```bash
npm run typecheck && npm run lint && npx vitest run --coverage && npm run test:e2e && node scripts/check-bundle-size.mjs && npm run lighthouse
```

All must pass with zero warnings before merge (Constitution, Development Workflow §2; solo-period
rules per CLAUDE.md — feature branch, `git merge --no-ff`).

---

## Known incomplete at feature end

Expected, and **not** test failures:

| Item | Status |
|------|--------|
| Homepage screenshots | Still 924×540 and still end inside the four-row projects list, which stays held back. They show neither the coming-soon line nor the regions section. Authoritative for the toggle, intro, and projects label only. |
| `design/README.md` still lists four projects | Expected; the projects section stays "coming soon" per CLAUDE.md. Not restored here. |
| `design/design-system/SKILL.md` quick reference | Re-worded again by this export; still advisory, still not the source of truth. |
| `experimental.globalNotFound` | Experimental flag carrying the branded 404. Re-check V8 after any Next.js upgrade. Verified 2026-09-14: `/xx`, `/a/b`, `/CS` all return 404 with the branded page through the shared shell. `next start` logs `Error: Internal: NoFallbackError` for each — Next's internal note that `dynamicParams = false` rejected the segment; the response is correct. |
| `next/root-params` | Not used. With route groups Next's type generator never recognises `/[region]` as a root layout, so the getter is untyped and fails the zero-warning lint gate. The regional layout reads the typed `params` prop instead (research R1 and R9 stand corrected on this point). |
