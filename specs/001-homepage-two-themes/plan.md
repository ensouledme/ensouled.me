# Implementation Plan: ensouled homepage with night and paper themes

**Branch**: `001-homepage-two-themes` | **Date**: 2026-08-23 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-homepage-two-themes/spec.md`

## Summary

Build the single ensouled homepage as a statically rendered Next.js App Router route: five text
regions (theme toggle, intro, projects, join, footer) with copy taken verbatim from
`design/README.md`, presented in one of two token-defined themes.

The whole feature reduces to one hard technical problem — **applying a stored theme before the
first paint** — plus a large amount of exactness (verbatim copy, token fidelity, WCAG AA). The
pre-paint requirement is solved by a blocking inline script in `<head>` that reads
`localStorage['ensouled-theme']` and stamps `data-theme` on `<html>` before the body renders; every
colour is a CSS custom property keyed off that attribute, so the paint is correct on frame one with
no server involvement and no dynamic rendering. React never owns the initial theme, only subsequent
toggles.

Everything else is deliberately boring: no data fetching, no forms, no images, no authentication,
no server state. One client component (the toggle) and one runtime-validated value (the stored
preference).

## Technical Context

**Language/Version**: TypeScript 6.0.3 in `strict` mode (pinned below 7.x — see research R7)

**Primary Dependencies**: Next.js 16.3.2 (App Router), React 19.2.8, Zod 4.4.3. No UI, styling, or
utility libraries.

**Storage**: Browser `localStorage`, one key (`ensouled-theme`). No database, no server-side state,
no cookies.

**Testing**: Vitest 4.1.11 (unit), @testing-library/react 16 (component), Playwright 1.62.1 (E2E +
pre-paint verification), @axe-core/playwright (accessibility), Lighthouse CI (budgets)

**Target Platform**: Static-rendered web page; evergreen browsers, 320px viewport upward. Node
≥20.9 for build only.

**Project Type**: Web application — single statically rendered route, no backend

**Performance Goals**: LCP ≤ 2.5s, INP ≤ 200ms, CLS 0 (not merely ≤0.1 — the page has no images and
no async content, so any shift is a defect), TTFB ≤ 100ms p75 (static route), Lighthouse
Performance ≥ 90 and Accessibility = 100

**Constraints**: Zero night-theme frames for a visitor with a stored paper preference; client JS
budget ≤ 170KB gzipped shared (expected actual: well under 10KB, since the page ships one small
client component); full content and link usability with scripts disabled; WCAG 2.1 AA on every text
element in both themes

**Scale/Scope**: 1 route, 5 page regions, 4 project rows, 2 themes, 7 colour tokens each, 1 stored
value. No traffic-driven scaling concerns — the page is static and CDN-cacheable indefinitely.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Evaluated against Constitution v1.3.0.

| Principle | Status | Notes |
|-----------|--------|-------|
| **I. Code Quality & Type Safety** | PASS | `strict` mode, no `any`. `localStorage` is untrusted input crossing a trust boundary, so the stored theme is parsed by a Zod schema (research R6), not a cast. All modules are single-responsibility and far below the size limits. |
| **II. Server-First Architecture** | PASS | The page and every content region are Server Components. `"use client"` appears exactly once, on the toggle — the only element that needs interactivity. No data fetching, no secrets, no privileged clients. Caching is moot: the route is statically rendered at build time. |
| **III. Test-First Development** | PASS | Tests precede implementation at every layer. The theme resolver is a validator and therefore requires 100% line coverage; overall target 80%. E2E covers the pre-paint guarantee, which no lower layer can prove. |
| **IV. User Experience Consistency** | **VIOLATION** | `prefers-color-scheme` is deliberately not honoured — see Complexity Tracking #2. Everything else passes: WCAG AA (via the palette correction recorded as #3, now resolved upstream), keyboard operability, visible focus, 320px responsive, `prefers-reduced-motion` respected. The four async states and the forms clause are N/A — the page has neither. |
| **V. Design system** | PASS | Both former violations are resolved. #3: the handoff adopted the corrected paper tokens. #4: constitution v1.3.0 makes `design/` read-only input and `lib/tokens.ts` the enforced mirror, with `tests/unit/design-sync.test.ts` arbitrating — so the two sources cannot silently diverge, and a regressing re-export fails CI instead of landing unnoticed. |
| **VI. Performance Budgets** | PASS | Static route, no images, one small client component. `next/font` with `display: swap` and metric-adjusted fallback. Budgets enforced in CI. |
| **Errors & observability** | PASS | Every route segment gets an error boundary. Error *reporting* to an observability provider does not apply: constitution v1.1.0 exempts statically rendered routes with no server-side execution, which is this whole feature. |
| **Environment variables** | N/A *(for now)* | This feature declares none, so the typed env schema the constitution mandates has nothing to validate. Recorded rather than silently skipped — and it stops being N/A with the planned backend. |
| **Tech constraints** | PASS w/ note | Next.js App Router and TypeScript strict as mandated — though heavier than this page needs; see Complexity Tracking #1. Zod is the validation standard. One styling system: CSS Modules over CSS custom properties, no CSS framework. |
| **Workflow & gates** | PASS | Feature branch `001-homepage-two-themes`. All Constitution §2 gates apply and are enforced by `.github/workflows/ci.yml` (task T064) — not by local runs alone. |

**Gate result**: PROCEED. Two live violations remain (#1, #2), both recorded and justified in
Complexity Tracking. #2 originates in the specification rather than in this plan's technical
choices, and #1 is now positively justified by planned backend growth rather than merely tolerated.
Two further entries (#3, #4) were live when this plan was written and have since been resolved; they
are kept in the table as a record, marked resolved.

**Post-Phase 1 re-check**: Unchanged — see [Post-Design Constitution Re-Check](#post-design-constitution-re-check).

## Project Structure

### Documentation (this feature)

```text
specs/001-homepage-two-themes/
├── plan.md              # This file
├── spec.md              # Feature specification
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   ├── theme-contract.md
│   └── homepage-content.md
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 output (/speckit-tasks — NOT created here)
```

### Source Code (repository root)

```text
app/
├── layout.tsx                  # <html> shell, font, inline theme script, CSP-relevant head
├── page.tsx                    # Homepage — Server Component, composes the five regions
├── error.tsx                   # Route error boundary (Constitution: every segment)
├── global-error.tsx            # Root error boundary
└── not-found.tsx               # 404 for every path other than /

components/
├── theme-init-script.tsx       # Server Component emitting the blocking inline <script>
├── theme-toggle.tsx            # "use client" — the ONLY client component
├── theme-toggle.module.css
└── homepage/
    ├── intro.tsx
    ├── projects.tsx
    ├── join.tsx
    ├── site-footer.tsx
    └── homepage.module.css

lib/
├── tokens.ts                   # Both palettes — single source for tokens.css and the contrast test
├── theme.ts                    # STORAGE_KEY, Zod schema, resolveTheme(), Theme type
├── theme-init.ts               # The inline script source string + its SHA-256 (single source)
└── content.ts                  # Verbatim copy constants from design/README.md

scripts/
└── generate-tokens.mjs         # Emits styles/tokens.css from lib/tokens.ts

styles/
├── tokens.css                  # :root and [data-theme] custom properties — both palettes
└── global.css                  # Reset, base type, link rules, transition, reduced-motion

tests/
├── unit/
│   ├── theme.test.ts           # Resolver + Zod schema — 100% coverage required
│   ├── theme-init.test.ts      # Inline script agrees with resolveTheme; hash matches source
│   └── contrast.test.ts        # Every token pair ≥ 4.5:1 in both themes
├── component/
│   └── theme-toggle.test.tsx   # Label, roles, keyboard, storage failure handling
└── e2e/
    ├── homepage-content.spec.ts        # Structure, verbatim copy, statuses, links
    ├── homepage-nojs.spec.ts           # Scripts disabled
    ├── homepage-responsive.spec.ts     # 320px, 200% zoom
    ├── theme-switch.spec.ts            # Toggle behaviour, data-theme attribute
    ├── theme-layout-stability.spec.ts  # Identical layout across themes
    ├── theme-nojs.spec.ts              # Toggle absent without scripting
    ├── theme-persistence.spec.ts       # Persistence, invalid/blocked storage
    ├── pre-paint.spec.ts               # Zero night frames with stored paper preference
    ├── a11y.spec.ts                    # axe, both themes, keyboard traversal
    └── csp.spec.ts                     # Header shape, no violations

next.config.ts                  # CSP headers incl. inline-script hash, static rendering
lighthouserc.json               # Performance/accessibility budgets
vitest.config.ts
playwright.config.ts
eslint.config.mjs
tsconfig.json
package.json
```

**Structure Decision**: A single Next.js App Router project at the repository root — no
`frontend/`/`backend/` split, because there is no backend and never will be for this feature. The
`app/` directory holds routing and the document shell; `components/` holds presentation, split so
that exactly one file carries `"use client"`; `lib/` holds the three pieces of real logic (theme
resolution, the inline script, the frozen copy); `styles/` holds the token definitions that both
themes key off. Tests mirror the constitution's four layers rather than the source tree, because
the interesting guarantees here (pre-paint, contrast, no-JS) are cross-cutting and do not belong to
any single module.

## Post-Design Constitution Re-Check

*Re-evaluated after Phase 1 artifacts were produced.*

**Result at Phase 1: unchanged — no new violations, no violations resolved.** The four entries in
Complexity Tracking stood and no fifth appeared.

**Updated 2026-08-23**: #3 has since been resolved — `design/README.md` and the design reference
files adopted the corrected paper tokens, so the palette no longer diverges from its source. Three
violations remain live (#1, #2, #4).

Phase 1 did surface three things worth recording, none of which changes the gate:

- **The design tightened rather than loosened Principle II.** Working through the component
  breakdown confirmed `"use client"` is needed in exactly one file. The initial theme never passes
  through React at all — the boot script owns it — so the client boundary is smaller than a typical
  themed site's.
- **Principle I is satisfied more substantively than expected.** `localStorage` initially looked
  like it had no trust boundary to validate. It does: the value is user- and attacker-writable and
  persists across deploys, so `resolveTheme` is a genuine schema validator and correctly carries the
  100%-coverage obligation (research R6).
- **One new constraint emerged from the CSP analysis**, and it is a constraint rather than a
  violation: the inline boot script forces hash-based CSP, because nonce-based CSP would require
  per-request generation and therefore dynamic rendering — which would itself violate Principle VI's
  static-rendering requirement. The two requirements are compatible only via the hash approach
  (research R3, theme-contract C5). Worth flagging to reviewers, since the nonce recipe is the one
  most Next.js documentation shows.

## Complexity Tracking

> Violations of the Constitution Check above, with justification.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| **#1** Next.js App Router + React + full test matrix for one static text page | Constitution "Technology & Quality Constraints" mandates Next.js App Router and forbids non-TypeScript sources; Governance states the constitution supersedes conflicting documents. | `design/README.md` explicitly advises "a static-first stack… Astro or plain HTML + a tiny JS snippet… Avoid heavy frameworks", which is the better engineering fit for one page of text. Rejected because the constitution controls — and, as of 2026-08-23, because it is also the wrong call on the merits: the site is planned to grow a substantial backend. **The earlier recommendation to revisit this with a static generator is withdrawn.** Next.js App Router is proportionate to what is coming, not to the single page shipped first. |
| **#2** `prefers-color-scheme` is not honoured; night is the default for every first-time visitor | Principle IV requires honouring it, but `design/README.md` and the feature description both fix night as the default. A visitor requesting light mode still receives night. | Honouring the OS preference on first visit would contradict an explicit, twice-stated product decision. Mitigated by the toggle being the first element on the page and the choice persisting. |
| **#3** ~~Paper `muted` and `live` differ from the `design/README.md` palette~~ — **RESOLVED 2026-08-23** | Principle V forbids colours outside the design system, but Principles IV and VI make 4.5:1 contrast and Accessibility = 100 release gates. The shipped values fail at 3.45:1 and 3.14:1. Two principles collide; accessibility wins. | Keeping the exact palette fails a hard CI gate and harms readability for the visitors most likely to choose paper. Enlarging the text to reach the large-text threshold would break the design's type scale. Resolved per the spec's Q2 decision. **Upstream fix applied 2026-08-23**: `design/README.md` and the design reference files now carry `#6f6f5c` and `#00785d`, so the design source and this plan agree and the next page inherits the accessible values. |
| **#4** ~~This plan treats `design/README.md` as authoritative over `design/design-system/SKILL.md`~~ — **RESOLVED 2026-08-23** | Principle V makes both authoritative over typography and colour, and they disagree (Fraunces + Inter on `#FAF7F1`/`#1A1714` vs JetBrains Mono alone on `#FFFFD8`/`#0E0E12`). A choice is unavoidable. | Following the design system instead would contradict the screenshots the feature description names as the acceptance reference. **Resolved by tooling** (constitution v1.3.0). Reconciling the documents by hand failed: `design/` is unzipped over wholesale, and a re-export on 2026-08-24 reverted the edits within a day. The durable fix inverts the approach — `design/` is read-only input, `lib/tokens.ts` is the enforced mirror, and `tests/unit/design-sync.test.ts` asserts the handoff's token table matches the code and meets WCAG AA. Divergence is now a failing test rather than a document to police. |
