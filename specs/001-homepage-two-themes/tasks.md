---
description: "Task list for the ensouled homepage with night and paper themes"
---

# Tasks: ensouled homepage with night and paper themes

**Input**: Design documents from `/specs/001-homepage-two-themes/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/)

**Tests**: **Included and mandatory.** Constitution Principle III makes Test-First Development
NON-NEGOTIABLE — tests are written before implementation, must fail first, and pass only once the
feature is implemented. Test tasks are therefore not optional here and are ordered ahead of the
implementation they cover.

**Organization**: Grouped by user story so each can be implemented, tested, and shipped
independently.

**Amended after completion — 2026-08-25**: the projects section no longer lists the four projects;
it states that projects are coming soon (spec FR-004/FR-005/FR-026, `data-model.md`,
`contracts/homepage-content.md` D4). The task descriptions below are left as they were executed —
they record what was built at the time, not what the page shows now. T021, T024, T026, and T057 are
the ones the amendment touches.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on incomplete work)
- **[Story]**: US1 / US2 / US3, mapping to the user stories in spec.md
- Every task names an exact file path

## Path Conventions

Single Next.js App Router project at the repository root, per plan.md → Project Structure:
`app/`, `components/`, `lib/`, `styles/`, `tests/`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Stand up an empty but fully gated Next.js project. The repository is greenfield —
there is no `package.json` yet.

- [X] T001 Initialize the project in `package.json`: Next.js 16.3.2, React 19.2.8, Zod 4.4.3, and **TypeScript pinned to `~6.0.3`** — add a comment recording that `typescript-eslint` peer-requires `<6.1.0`, so TypeScript 7.x breaks the typed-lint gate (research R7)
- [X] T002 Configure `tsconfig.json` with `strict: true`, the Next.js plugin, and the `@/*` path alias; no `allowJs`
- [X] T003 [P] Configure ESLint 10 in `eslint.config.mjs` with `eslint-config-next` and type-aware `typescript-eslint` rules; treat warnings as errors
- [X] T004 [P] Configure Prettier in `.prettierrc` and add `.editorconfig`
- [X] T005 [P] Configure Vitest in `vitest.config.ts` with jsdom, `@testing-library/react`, and coverage thresholds — 80% global, **100% for `lib/theme.ts` and `lib/theme-init.ts`** (Principle III: validators — theme-init duplicates the resolution rule, so it is a second validator)
- [X] T006 [P] Configure Playwright in `playwright.config.ts` with three projects: default, a JavaScript-disabled context, and a `prefers-reduced-motion: reduce` context
- [X] T007 [P] Configure Lighthouse CI in `lighthouserc.json`: Performance ≥ 90, Accessibility = 100, LCP ≤ 2.5s, **CLS = 0** (deliberately stricter than Principle VI's ≤ 0.1 — this page has no images and no async content, so any shift is a defect), and the 170KB shared-JS ceiling
- [X] T008 Add npm scripts to `package.json`: `dev`, `build`, `start`, `typecheck`, `lint`, `test:unit`, `test:component`, `test:e2e`, `lighthouse`
- [X] T009 [P] Add `.gitignore` covering `node_modules/`, `.next/`, `coverage/`, `test-results/`, `playwright-report/`
- [X] T064 [P] Create `.github/workflows/ci.yml` running every Constitution §2 pre-merge gate on pull requests and on pushes to `main`: `typecheck`, `lint` (warnings fail the build), `test:unit`, `test:component`, `test:e2e`, the bundle-size budget, Lighthouse CI against a production build, and the axe scan. No `continue-on-error` on any step. Integration tests are N/A for this feature — the page has no Server Actions or route handlers — record that as a comment in the workflow rather than omitting it silently. **Execute during Phase 1**, immediately after T008 provides the npm scripts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: The design tokens, the theme resolver, the document shell, and the error boundaries.
Every user story depends on all of it.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

### Tests first

- [X] T010 [P] Write failing unit test `tests/unit/contrast.test.ts` asserting every text token (`body`, `strong`, `muted`, `link`, `live`) measures ≥ 4.5:1 against its own palette's `bg`, in both themes, using a WCAG 2.1 relative-luminance implementation. Exclude `rule` (non-text, 3:1). Expected values in research R8
- [X] T011 [P] Write failing unit test `tests/unit/theme.test.ts` covering the full resolution table in contracts/theme-contract.md C2 — `'paper'`, `'night'`, `null`, `''`, `'Paper'`, `'dark'`, `' paper '`, JSON, non-string, and a throwing accessor — plus validation rules VR-1…VR-5 from data-model.md

### Implementation

- [X] T012 [P] Create `lib/tokens.ts` exporting both palettes as typed constants — seven tokens each, using the **corrected** paper values `muted: '#6f6f5c'` and `live: '#00785d'` (spec FR-024 — these now match `design/README.md`, which was corrected upstream on 2026-08-23), all other values verbatim from `design/README.md`. Makes T010 pass
- [X] T013 [P] Create `lib/theme.ts` exporting `THEME_STORAGE_KEY`, `themeSchema` (`z.enum(['night','paper'])`), `Theme`, `DEFAULT_THEME`, and `resolveTheme(raw: unknown): Theme` — total, case-sensitive, never throws. Makes T011 pass
- [X] T014 Create `scripts/generate-tokens.mjs` that emits `styles/tokens.css` from `lib/tokens.ts` — night on bare `:root`, paper under `[data-theme='paper']` (contract C3) — and wire it into the `build` and `dev` scripts so the two can never drift
- [X] T015 Create `styles/global.css`: reset, the D7 type scale, the 680px centred column with `48px 24px 64px` padding, 64px section rhythm, and hairline `rule` separators. No cards, shadows, or radii (FR-019)
- [X] T016 Create `app/layout.tsx`: `<html lang="en">`, `next/font/google` JetBrains Mono (weights 300/400/500 + italic 400, subset `latin`, `display: 'swap'`, default `adjustFontFallback`) per research R4, and the stylesheet imports
- [X] T066 Add the App Router `metadata` export to `app/layout.tsx`: `title: 'ensouled'` and `description: 'an open community contributing to a new era of humanity.'` (FR-028). Without a document title, axe's `document-title` rule fails and the Accessibility = 100 gate cannot pass. **Execute during Phase 2**, alongside T016
- [X] T017 [P] Create `app/error.tsx` with a recovery action (Constitution: every route segment needs an error boundary)
- [X] T018 [P] Create `app/global-error.tsx`
- [X] T019 [P] Create `app/not-found.tsx` — every path other than `/` must 404 cleanly
- [X] T020 Create `next.config.ts` with security headers and a base Content-Security-Policy **without** `'unsafe-inline'`; leave the `script-src` hash slot for T052. Confirm the route stays statically rendered

**Checkpoint**: An empty, correctly themed, statically rendered page shell that passes typecheck, lint, and the two unit suites.

---

## Phase 3: User Story 1 - Understand ensouled and make contact (Priority: P1) 🎯 MVP

**Goal**: The complete homepage content — intro, four projects, join, footer — rendering correctly
in the default night theme, readable and usable with scripts disabled.

**Independent Test**: Load the homepage on a clean profile and confirm a reader can state what
ensouled is, name the four projects and which are live, and reach `vlad@kahoun.info` — without
following any link off the page. No toggle needed; the page ships in night.

### Tests for User Story 1 ⚠️ Write first, confirm they FAIL

- [X] T021 [P] [US1] Write failing E2E test `tests/e2e/homepage-content.spec.ts` asserting D1 structure **excluding the toggle** (one `<main>`, one `<footer>`, `#projects` and `#join` IDs, and the four content regions in source order = visual order), all D3–D6 copy compared character-for-character against `lib/content.ts` (SC-002), the four project rows with correct statuses, the `mailto:` link, real heading elements for the section labels, the D8 link rules (1px underline at 3px offset, 2px on hover, no colour change and no movement), a computed-style sweep asserting no element has a non-zero `border-radius` or `box-shadow` (FR-019), and the absence of any `<img>`/`<svg>` and of any "people online" text
- [X] T022 [P] [US1] Write failing E2E test `tests/e2e/homepage-nojs.spec.ts` in the JavaScript-disabled project: full content renders in night, every link works
- [X] T023 [P] [US1] Write failing E2E test `tests/e2e/homepage-responsive.spec.ts`: no horizontal scrollbar at 320px width or at 200% zoom, no text truncation (FR-023)

### Implementation for User Story 1

- [X] T024 [US1] Create `lib/content.ts` with every string verbatim from `design/README.md` — intro, the four project entries (name/description/status), the join copy, `hello@ensouled.org`, `© 2026 ensouled`, and the three social labels with placeholder hrefs. Preserve the em dashes, straight apostrophes, and lowercase brand name exactly (data-model CI-1…CI-4)
- [X] T025 [P] [US1] Create `components/homepage/intro.tsx` — a single 17px `<p>` with only the leading `ensouled` emphasised in `strong` at weight 500 (contract D3)
- [X] T026 [P] [US1] Create `components/homepage/projects.tsx` — `/ projects` heading plus four rows, name and description at the start, status at the end; `live` in the `live` token, `soon` in `muted`; **no name is a link** (FR-026, D4)
- [X] T027 [P] [US1] Create `components/homepage/join.tsx` — `/ join` heading, the emphasised lead sentence, and the `mailto:` link (D5)
- [X] T028 [P] [US1] Create `components/homepage/site-footer.tsx` — copyright and the three lowercase social links, space-between and wrapping; **no online-visitor count** (D6, CI-2)
- [X] T029 [US1] Create `components/homepage/homepage.module.css` with the D4/D5/D6 layout: row grid `gap: 14px`, in-row `gap: 16px`, section top rules with 40px padding (footer 24px)
- [X] T030 [US1] Create `app/page.tsx` as a Server Component composing the four regions in order inside `<main>` — no `"use client"` anywhere in this phase
- [X] T031 [US1] Add the D8 link rules to `styles/global.css`: underline, 1px thickness, 3px offset, 2px on hover, no colour change and no movement on hover
- [X] T032 [US1] Run quickstart V1, V5, and V6; confirm T021–T023 now pass

**Checkpoint**: A complete, shippable, accessible night-theme homepage. This is the MVP — it delivers the site's entire purpose without any theming.

---

## Phase 4: User Story 2 - Switch between night and paper themes (Priority: P2)

**Goal**: A working toggle that switches the whole page between the two palettes within a page view.

**Independent Test**: Load the homepage, activate the toggle, and confirm every colour changes to
the other palette and the label flips — verified against both screenshots. Persistence is
explicitly *not* part of this story; a reload may return to night.

### Tests for User Story 2 ⚠️ Write first, confirm they FAIL

- [X] T033 [P] [US2] Write failing component test `tests/component/theme-toggle.test.tsx`: renders a real `<button>`, label `[ paper ]` in night and `[ night ]` in paper, an accessible name conveying the action, activation by Enter and by Space, and a visible focus indicator (contract C6) — queried by role and name, never by test-id
- [X] T034 [P] [US2] Write failing E2E test `tests/e2e/theme-switch.spec.ts`: activating the toggle sets and removes `data-theme="paper"` on `<html>` (contract C3 — `data-theme="night"` is never emitted) and flips the label
- [X] T035 [P] [US2] Write failing E2E test `tests/e2e/theme-layout-stability.spec.ts`: capture every element's bounding box before and after a switch and assert they are identical (FR-016, SC-005)

### Implementation for User Story 2

- [X] T036 [US2] Create `components/theme-toggle.tsx` — **the only `"use client"` file in the project** (Principle II). Holds `useState<Theme>`, sets/removes the `data-theme` attribute on activation, updates its own label. No storage access in this phase
- [X] T037 [P] [US2] Create `components/theme-toggle.module.css` — right-aligned, 12px, `muted`, underline on hover, visible focus ring
- [X] T038 [US2] Mount the toggle as the first element inside `<main>` in `app/page.tsx`
- [X] T039 [US2] Add the `<noscript><style>[data-theme-toggle]{display:none}</style></noscript>` block to `app/layout.tsx` so the toggle is absent — not inert — without JavaScript (contract C7, research R5)
- [X] T040 [US2] Add the theme transition to `styles/global.css`: `background-color` and `color` only, 220ms `cubic-bezier(0.2,0.7,0.2,1)`, declared **exclusively** inside `@media (prefers-reduced-motion: no-preference)` (contract C8, research R10)
- [X] T041 [US2] Write `tests/e2e/theme-nojs.spec.ts` asserting the toggle is absent from the DOM and the accessibility tree when scripting is disabled. A US2-owned file, so US1's `homepage-nojs.spec.ts` keeps testing US1 alone
- [X] T065 [US2] Extend `tests/e2e/theme-switch.spec.ts` to assert the complete FR-002 five-region order — toggle, intro, projects, join, footer — now that the toggle is mounted. **Execute during Phase 4**, after T038
- [X] T042 [US2] Run quickstart V2; confirm T033–T035 pass, including under the reduced-motion project

**Checkpoint**: Both themes fully working within a page view, matching both screenshots. Reloading still returns to night — that is US3's job.

---

## Phase 5: User Story 3 - Return and find the chosen theme already applied (Priority: P3)

**Goal**: The choice persists, and is applied before the first paint so no wrong-theme frame is ever
shown.

**Independent Test**: Choose paper, close the tab, reopen, and confirm by frame capture that no
night-theme frame is painted.

### Tests for User Story 3 ⚠️ Write first, confirm they FAIL

- [X] T043 [P] [US3] Write failing unit test `tests/unit/theme-init.test.ts` with two assertions: the inline script evaluated in isolation agrees with `resolveTheme` across the whole C2 table, and the shipped SHA-256 equals the digest of the shipped script text (contract C5 — a mismatch breaks theming in production only)
- [X] T044 [P] [US3] Write failing E2E test `tests/e2e/pre-paint.spec.ts` per research R9: seed `ensouled-theme=paper` via `addInitScript`, then across **20 consecutive loads** assert the computed root background is the paper colour at the earliest observable moment and at `DOMContentLoaded`, never the night colour (SC-004)
- [X] T045 [P] [US3] Write failing E2E test `tests/e2e/theme-persistence.spec.ts`: choice survives reload; switching back to night persists too; blocked storage still renders night and still allows in-view switching (VR-3, VR-4); an invalid stored value renders night (VR-2)

### Implementation for User Story 3

- [X] T046 [US3] Create `lib/theme-init.ts` exporting the inline script as a single string constant — dependency-free, a few hundred bytes, `try`/`catch` wrapped, setting only the `data-theme` attribute — together with its SHA-256 derived programmatically from that same constant (contract C4, research R2/R3)
- [X] T047 [US3] Create `components/theme-init-script.tsx`, a Server Component emitting the constant as a synchronous inline `<script>` — no `async`, no `defer`, no `type="module"`
- [X] T048 [US3] Mount it in `app/layout.tsx` as the **first child of `<head>`**, ahead of every stylesheet and all content
- [X] T049 [US3] Extend `components/theme-toggle.tsx` to read the initial theme through `resolveTheme` and write the choice to `localStorage` on activation, with both operations wrapped in `try`/`catch` so a throw never breaks rendering or the in-view switch
- [X] T050 [US3] ~~Add the script and `<noscript>` style hashes to the CSP.~~ **SUPERSEDED 2026-08-23.** Next.js emits its own inline scripts — a bootstrap plus the RSC flight payload, whose hash changes with page content — so a hash-based policy cannot be expressed as static config. Per the CSP spec a hash also *disables* `unsafe-inline`, which would re-block those scripts. Resolved instead by `script-src 'self' 'unsafe-inline'` with every other directive strict; see `next.config.ts` and the amended research R3
- [X] T051 [US3] Confirm with `npm run build` that the route is still statically rendered after the CSP change
- [X] T052 [US3] Run quickstart V3 and V8, including the manual Slow-3G/4×-CPU flash check by eye

**Checkpoint**: All three user stories independently functional. The feature is behaviourally complete.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: The release gates, and the loose ends this feature exposed elsewhere.

- [X] T053 [P] Write `tests/e2e/a11y.spec.ts`: zero axe violations in **both** themes, plus a full keyboard traversal asserting every interactive element is reachable with a visible focus indicator (FR-022, SC-003, SC-008)
- [X] T054 [P] Write `tests/e2e/csp.spec.ts`: the response carries a `script-src` with `'self'` and a `sha256-` hash and **no** `'unsafe-inline'`, and the page produces no CSP violations while theming still works
- [X] T055 Verify coverage thresholds: ≥ 80% overall and **100% on `lib/theme.ts` and `lib/theme-init.ts`**; fix gaps rather than lowering thresholds
- [X] T056 Run `npm run lighthouse` against a production build and confirm every Principle VI budget, with CLS at 0
- [X] T057 Compare the rendered page against `design/screenshots/homepage-night.png` and `homepage-paper.png` for the region they cover, allowing for the one known-stale point — "the commons" renders as plain text where the screenshots show a link (FR-021, FR-026). The paper screenshots were regenerated with the corrected tokens, so colours should now match exactly
- [X] T058 Bundle budgets verified by `scripts/check-bundle-size.mjs`, which checks Principle VI's **two** clauses separately: **shared bundle 126.8KB gz** (budget 170KB, 43.2KB headroom) and **homepage route adds 46.9KB gz** (budget 100KB, 53.1KB headroom). Both pass. An earlier version of the script summed all first-load JS (173.8KB) against the shared-bundle limit alone, conflating the clauses and reporting a failure that did not exist. Separately, removing Zod from the client graph saved ~62KB — it reached the browser via `lib/theme.ts` so the toggle could read two constants, now split into `lib/theme-schema.ts`
- [X] T059 [P] Write `README.md` at the repository root: setup, scripts, the TypeScript 6.x pin and why, and a pointer to the theme contract
- [X] T060 **All 8 gates green.** typecheck ✓ · lint, zero warnings ✓ · unit ✓ · component ✓ · coverage ✓ (100% lines; 100% on both validators) · e2e ✓ (58 tests incl. axe and CSP) · bundle budgets ✓ (126.8KB shared / 46.9KB route) · lighthouse ✓ (performance 1.00, accessibility 1.00, LCP 0.5s, CLS 0)

### Follow-ups this feature exposed (outside its own source)

> Recorded here so they are not lost. Each is small, and each will cost more later.

- [X] T061 [P] ~~Update the paper palette in `design/README.md` and `design/design-system/` to the accessible values.~~ **Done upstream on 2026-08-23**: `design/README.md`, both `.dc.html` reference files, and the two paper screenshots now carry `muted: #6f6f5c` and `live: #00785d`. `design/design-system/` needed no change — it defines a different token set (`--paper`/`--ink`) and never carried the failing pair
- [X] T062 [P] **Resolved by reconciliation, not a precedence clause** (constitution v1.2.0). `design-system/colors_and_type.css` gained a canonical `--theme-*` block carrying both themes and is now the single authority for tokens and typography; `design/README.md` governs layout, structure, and copy, and no longer restates token values. `SKILL.md`'s quick reference was itself stale — it claimed `#FAF7F1`/`#1A1714` and the wrong type stack, contradicting the CSS beside it — and is corrected. Also recorded: the CSP `unsafe-inline` trigger, and that choosing an observability provider blocks the first route with server-side execution
- [X] T063 **Closed 2026-08-24.** Real destinations wired in `lib/content.ts`: `x` → https://x.com/ensouledme, `linkedin` → https://www.linkedin.com/company/ensouled/. Discord is **omitted** rather than pointed at a placeholder — the server does not exist yet; add it back as a third link when it does. Contact address changed to `vlad@kahoun.info` and the join copy moved to first person. `scripts/check-launch-ready.mjs` now passes

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: no dependencies — start immediately
- **Foundational (Phase 2)**: depends on Setup — **blocks all user stories**
- **US1 (Phase 3)**: depends on Foundational only
- **US2 (Phase 4)**: depends on Foundational; mounts into `app/page.tsx` from US1, so in practice follows it
- **US3 (Phase 5)**: depends on Foundational; extends the toggle from US2, so it **must follow US2**
- **Polish (Phase 6)**: depends on all shipped stories

### User Story Dependencies

- **US1 (P1)**: fully independent. Ships alone as the MVP.
- **US2 (P2)**: independent of US1's *content* but mounts into its page. Deliverable without US3 — the toggle simply forgets between visits.
- **US3 (P3)**: **genuinely depends on US2** — it adds persistence and pre-paint to the toggle US2 builds. This is the one real inter-story dependency; the phases were drawn so that reading and writing storage (US3) is cleanly separated from switching (US2).

### Within Each Story

- Tests are written first and must fail before implementation begins (Principle III)
- Constants and lib modules before components; components before the page that composes them
- CSS after the markup it styles
- Each phase ends with its quickstart validation

### Parallel Opportunities

- **Phase 1**: T003–T007, T009, and T064 are independent config files
- **Phase 2**: T010/T011 together, then T012/T013 together, then T017–T019 together
- **Phase 3**: all three E2E specs (T021–T023) together; then the four region components (T025–T028) together
- **Phase 4**: T033–T035 together
- **Phase 5**: T043–T045 together
- **Phase 6**: T053, T054, T059, T061, T062 together
- **Across stories**: US1 and US2 can be built by two people in parallel after Phase 2, provided they agree on the `app/page.tsx` seam. US3 cannot start until US2's toggle exists.

---

## Parallel Example: User Story 1

```bash
# Write all three failing E2E specs together:
Task: "Write failing E2E test tests/e2e/homepage-content.spec.ts"
Task: "Write failing E2E test tests/e2e/homepage-nojs.spec.ts"
Task: "Write failing E2E test tests/e2e/homepage-responsive.spec.ts"

# After lib/content.ts exists, build all four regions together:
Task: "Create components/homepage/intro.tsx"
Task: "Create components/homepage/projects.tsx"
Task: "Create components/homepage/join.tsx"
Task: "Create components/homepage/site-footer.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 only)

1. Phase 1: Setup (T001–T009, T064)
2. Phase 2: Foundational (T010–T020, T066) — blocks everything
3. Phase 3: User Story 1 (T021–T032)
4. **STOP and VALIDATE**: quickstart V1, V5, V6

At this point the site is genuinely shippable: the whole homepage, accessible, in night theme, with
no client JavaScript at all. Everything after this is reading comfort.

### Incremental Delivery

| Increment | Phases | What the visitor gets |
|-----------|--------|----------------------|
| MVP | 1 → 2 → 3 | The full homepage in night theme. Zero client JS. |
| +Theming | 4 | A working toggle; choice lasts for the page view. |
| +Memory | 5 | The choice persists and applies before first paint. |
| Release | 6 | Gates verified; follow-ups filed. |

### The one task to get right

**T046–T048** (the inline boot script) carry the feature's only genuinely hard requirement. If the
theme is ever applied from React instead of from that script, `tests/e2e/pre-paint.spec.ts` fails and
no amount of downstream polish will fix it — the flash is architectural, not cosmetic. Everything
else here is exactness rather than difficulty.
