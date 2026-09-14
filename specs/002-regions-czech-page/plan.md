# Implementation Plan: regions section and the Czech regional page

**Branch**: `002-regions-czech-page` | **Date**: 2026-09-14 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-regions-czech-page/spec.md`

## Summary

Reconcile the site with the 2026-09-14 handoff: a `/ regions` section on the homepage between
projects and join, and a Czech regional page at `/czechia` that is the template for every regional page
to come. Tokens do not change; no existing copy changes.

The one structural decision is that the Czech page declares Czech on its `<html>` element
(clarification 1). In the App Router only a root layout renders `<html>`, so the site moves from
one root layout to two — route groups `(home)` and `(regions)` — both rendering a shared
`DocumentShell` that owns the font, the blocking boot script, and the `<noscript>` rule. Regional
pages are one dynamic route, `app/(regions)/[region]/`, statically generated from the `REGIONS`
list; a live region carries its page content as data, so adding a region touches `lib/` only.
Because two root layouts leave no single layout to compose a 404 from, the branded 404 moves to
`app/global-not-found.tsx` behind Next's `experimental.globalNotFound` flag — verified in the app
loader source, and the only way to keep the 404 styled (research R2).

Everything else is small: the toggle takes localised label and accessible-name props, the member
list becomes a shared component, the projects row pattern returns to the stylesheet for regions,
the design-sync test reads the handoff's new token file, and the theme and budget suites run over
both pages.

## Technical Context

**Language/Version**: TypeScript 6.0.3 in `strict` mode (pinned; see 001 research R7)

**Primary Dependencies**: Next.js 16.3.2 (App Router), React 19.2.8, Zod 4.4.3. No additions.

**Storage**: Browser `localStorage`, the one existing key `ensouled-theme`, now read by two pages.

**Testing**: Vitest 4.1.11 (unit, component), Playwright 1.62.1 (E2E over `default`, `nojs`,
`reduced-motion` projects), @axe-core/playwright, Lighthouse CI, `scripts/check-bundle-size.mjs`.

**Target Platform**: Two statically rendered routes, `/` and `/czechia`; evergreen browsers from 320px.

**Project Type**: Single Next.js App Router project at the repository root, unchanged.

**Performance Goals**: Per Principle VI on both routes — LCP ≤ 2.5s, CLS 0, Lighthouse
Performance ≥ 90 and Accessibility 100, ≤ 100KB gzipped added per route. The Czech page ships the
same single client component as the homepage, so its route addition should match the homepage's
within bytes (SC-008).

**Constraints**: `design/` is read-only. `lib/theme.ts` stays dependency-free. Theme selection
stays in the boot script, never in React. Night stays the bare default. No hash in `script-src`.
No global `line-height`. Copy verbatim from `design/README.md`; the projects section stays
"coming soon". Token values unchanged.

**Scale/Scope**: Two pages, one region today; the template must absorb further regions as data.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle / constraint | Status | How this feature satisfies it |
|---|---|---|
| I. Code quality & type safety | Pass | Strict TS throughout. The region route parameter is the only new input from outside; it is constrained at the router (`dynamicParams = false`, `generateStaticParams` from `REGIONS`) so no unvalidated value reaches a component. The `Region` discriminated union makes "live without a page" a compile error. |
| II. Server-first | Pass | Still exactly one `"use client"` module, the toggle, and it shrinks to the bare `<button>` (research R5). `DocumentShell`, the regional template, the member list, and the regions section are Server Components. Cross-shell links are plain anchors. |
| III. Test-first | Pass | Every new behaviour has a failing test first: unit (regions data, Czech copy, re-pointed design-sync), component (regions section, regional template, toggle props), E2E (regional content, no-JS, cross-page theme, parameterised theme and a11y suites). Coverage thresholds unchanged; `lib/theme.ts` untouched. |
| IV. UX consistency & accessibility | Pass, one inherited deviation | Same tokens, typeface, spacing, link rules, focus ring. `lang="cs"` on the Czech document. axe on both pages in both themes. `prefers-color-scheme` still not consulted — inherited from 001 (Complexity #2 there), unchanged here. |
| V. Design system | Pass | `design/` untouched. `lib/tokens.ts` untouched; `design-sync` re-pointed at the handoff's declared source without loosening any assertion (research R6). Copy verbatim, machine-checked (R7). Projects list stays held back per CLAUDE.md. |
| VI. Performance budgets | Pass | Both routes static. Lighthouse and the bundle check run over both routes (R10). No new dependency, no image, no extra client JS. |
| Framework / language / validation / styling | Pass | App Router, TypeScript only, Zod remains the validation library (nothing new to validate at runtime), CSS Modules + custom properties. |
| Errors & observability | Pass | Both routes static, so exempt from reporting. Every segment keeps an error boundary: `error.tsx` inside each route group, `global-error.tsx` at the root (R2). |
| Security | Pass | CSP unchanged. The Czech page renders no user input, so the `'unsafe-inline'` justification still holds (CLAUDE.md, 001 R3 as amended). |
| Workflow §2 gates | Pass | Run locally before merge: typecheck (now preceded by `next typegen`, R9), lint, unit+component with coverage, E2E, bundle size, Lighthouse. |

**Gate result before Phase 0: pass.** One new item for Complexity Tracking — the experimental
`globalNotFound` flag — is a risk, not a principle violation, and is justified below.

## Project Structure

### Documentation (this feature)

```text
specs/002-regions-czech-page/
├── plan.md                              # This file
├── spec.md                              # Feature specification (clarified 2026-09-14)
├── research.md                          # Phase 0 output — R1..R11
├── data-model.md                        # Phase 1 output — Region, RegionalContent, homepage additions
├── quickstart.md                        # Phase 1 output — run and validate
├── contracts/
│   ├── homepage-regions.md              # D4a — the new section, inserted into 001's homepage contract order
│   ├── regional-page.md                 # E1–E8 — the regional template's rendered DOM
│   └── theme-contract-amendment.md      # C6 (localised labels/names) and a C5 correction
├── checklists/
│   └── requirements.md
└── tasks.md                             # Phase 2 output (/speckit-tasks — NOT created here)
```

### Source Code (repository root)

Only files this feature adds, moves, or changes are listed. Everything else in the 001 plan's tree
stays as it is.

```text
app/
├── global-error.tsx                     # unchanged — renders its own document
├── global-not-found.tsx                 # NEW — branded 404 via DocumentShell (replaces app/not-found.tsx)
├── (home)/
│   ├── layout.tsx                       # MOVED from app/layout.tsx — root layout for /, DocumentShell lang="en", metadata
│   ├── page.tsx                         # MOVED from app/page.tsx — adds <Regions /> between <Projects /> and <Join />
│   └── error.tsx                        # MOVED from app/error.tsx
└── (regions)/
    └── [region]/
        ├── layout.tsx                   # NEW — root layout: typed params → content → DocumentShell lang={content.lang};
        │                                #       generateStaticParams (live regions), dynamicParams = false, generateMetadata
        ├── page.tsx                     # NEW — <RegionalPage content={…} />
        └── error.tsx                    # NEW — same copy as (home)/error.tsx

components/
├── document-shell.tsx                   # NEW — <html lang className><head boot script + noscript /><body>{children}
│                                        #       (the body of today's app/layout.tsx, parameterised by lang;
│                                        #        font subsets latin + latin-ext — research R12)
├── theme-toggle.tsx                     # CHANGED — renders only the <button>; optional `labels` and `names` props
├── theme-toggle.module.css              # CHANGED — .wrapper removed (moves to homepage.module.css)
├── member-list.tsx                      # NEW — the MEMBERS grid extracted from join.tsx; used by both pages
├── homepage/
│   ├── toggle-row.tsx                   # NEW — right-aligned wrapper, data-region="theme-toggle", 64px margin
│   ├── regions.tsx                      # NEW — section#regions: label, one row per REGIONS entry, invitation
│   ├── join.tsx                         # CHANGED — uses <MemberList />
│   └── homepage.module.css              # CHANGED — .toggleRow, .regions, .rows, .row, .description, .live, .soon, .invite
└── regional/
    ├── regional-page.tsx                # NEW — the template: header, breadcrumb+intro, join, footer
    └── regional.module.css              # NEW — header, breadcrumb, intro, join, footer rules per contract E-sections

lib/
├── content.ts                           # CHANGED — adds LABELS.regions and REGIONS_INVITE; MEMBERS unchanged
├── regions.ts                           # NEW — Region union, REGIONS list, liveRegions(), getRegion(code)
├── regional-content.ts                  # NEW — RegionalContent interface (the template's data shape)
└── regions/
    └── cs.ts                            # NEW — the Czech RegionalContent record, verbatim from design/README.md §3

scripts/
└── check-bundle-size.mjs                # CHANGED — checks every prerendered route HTML, not only index.html

tests/
├── unit/
│   ├── design-sync.test.ts              # CHANGED — parses design/site-tokens.css; README must still name it
│   ├── content.test.ts                  # CHANGED — covers the regions label and invitation
│   └── regions.test.ts                  # NEW — REGIONS shape, live ⇒ page, cs strings verbatim, voice rules
├── component/
│   ├── homepage-regions.test.tsx        # CHANGED — Regions section: rows, statuses, links, invitation, adding a region
│   ├── regional-page.test.tsx           # NEW — template renders every field of a content record
│   └── theme-toggle.test.tsx            # CHANGED — default names still convey the action; custom labels/names render
└── e2e/
    ├── pages.ts                         # NEW — [{ path, toggleName, title, description, lang }] for / and /czechia
    ├── homepage-content.spec.ts         # CHANGED — six-region order; regions section content and links
    ├── regional-content.spec.ts         # NEW — E1–E8 against lib/regions/czechia.ts; links land on /#regions and /
    ├── regional-nojs.spec.ts            # NEW — nojs project: content, links, night, toggle absent
    ├── theme-cross-page.spec.ts         # NEW — choose on one page, first frame on the other, ×20 each way
    ├── a11y.spec.ts                     # CHANGED — parameterised over pages (axe both themes, title, keyboard)
    ├── csp.spec.ts                      # CHANGED — parameterised over pages
    ├── homepage-responsive.spec.ts      # CHANGED — parameterised over pages
    ├── pre-paint.spec.ts                # CHANGED — parameterised over pages
    ├── theme-switch.spec.ts             # CHANGED — parameterised; label expectations from pages.ts
    ├── theme-persistence.spec.ts        # CHANGED — parameterised over pages
    └── theme-layout-stability.spec.ts   # CHANGED — parameterised over pages

next.config.ts                           # CHANGED — experimental.globalNotFound: true
lighthouserc.json                        # CHANGED — collects /czechia as well as /
package.json                             # CHANGED — "pretypecheck": "next typegen"
specs/001-homepage-two-themes/contracts/theme-contract.md   # CHANGED — C6 amended, C5 corrected (see contracts/theme-contract-amendment.md)
CLAUDE.md                                # CHANGED — notes: two root layouts, global-not-found, regions are data, design-sync source
```

**Structure Decision**: The single-project layout from 001 stands. The only topological change
is inside `app/`: two route groups, each with its own root layout, and a dynamic `[region]`
segment for regional pages. `components/regional/` holds the template; `components/homepage/`
gains the regions section; `lib/regions/` holds one file per region's content. Tests keep
mirroring the constitution's layers, with one shared `pages.ts` so cross-cutting guarantees are
asserted on every page rather than copied per page.

## Post-Design Constitution Re-Check

*Re-evaluated after Phase 1 artifacts were produced.*

**Result: pass, unchanged.** No principle violation was introduced; #2 from feature 001 is
inherited as-is. Phase 1 surfaced three things worth recording:

- **Principle II got tighter, not looser.** Extracting the toggle's wrapper to the server side
  (research R5) means the client bundle now contains exactly one `<button>` and its handler. The
  regional header and the homepage row are both Server Components around the same client leaf.
- **Principle I's validation obligation is met at the router, not in code.** The only new
  external input is the `[region]` URL segment. With `dynamicParams = false` and
  `generateStaticParams` derived from `REGIONS`, no value outside the list ever reaches a
  component, so there is no runtime validator to hold to 100% coverage. The data-model records
  this as an invariant (RI-4) and `tests/unit/regions.test.ts` asserts the list's shape.
- **The experimental flag is the one real risk.** `globalNotFound` is documented for exactly this
  case but is not stable API. Its blast radius is the 404 page only; the quickstart checks the 404
  by hand after every build, and if a Next.js upgrade removes the flag the fallback is a bare
  default 404, not a broken site. Recorded in Complexity Tracking.

## Complexity Tracking

> Violations or notable risks against the Constitution Check above, with justification.

| Item | Why Needed | Simpler Alternative Rejected Because |
|------|------------|-------------------------------------|
| **#1** Two root layouts (route groups `(home)` and `(regions)`) instead of one | Clarification 1: the Czech document declares `lang="cs"` on `<html>`, which only a root layout renders (research R1). | A `lang` attribute on a content wrapper under the shared English shell was option B in the clarification and was declined — the title, description, and page would then be declared English. |
| **#2** `experimental.globalNotFound` in production config | With no top-level layout, a custom `app/not-found.tsx` aborts the build and omitting it ships Next's unstyled default 404 (research R2, verified in the loader source). The flag is the documented mechanism for the multiple-root-layouts case. | Accepting the unstyled 404 puts an off-brand, untheme-able page in production. A `not-found.tsx` per group does not catch URLs that match no group. |
| **#3** (inherited from 001) `prefers-color-scheme` not honoured; night is the default | Unchanged product decision; both pages behave identically. | See 001 Complexity Tracking #2. |
