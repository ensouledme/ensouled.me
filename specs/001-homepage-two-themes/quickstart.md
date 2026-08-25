# Quickstart & Validation: ensouled homepage

**Feature**: `001-homepage-two-themes` | **Date**: 2026-08-23

How to run the homepage and prove it meets its spec. Written for someone who has just checked out
the branch. For *what* to build, see [plan.md](./plan.md) and the
[contracts](./contracts/); this file is only about running and validating.

---

## Prerequisites

| Requirement | Version | Note |
|-------------|---------|------|
| Node.js | ≥ 20.9 | Next.js 16 engine requirement; 22.x verified |
| npm | 10.x | |
| Playwright browsers | — | `npx playwright install --with-deps` after first install |

> **Do not upgrade TypeScript past 6.x.** `typescript-eslint` peer-requires `<6.1.0`; TypeScript 7
> silently breaks type-aware linting, which is a blocking CI gate. See research R7.

---

## Setup

```bash
npm install
npx playwright install --with-deps
```

## Run

```bash
npm run dev            # http://localhost:3000
npm run build && npm start   # production build — use this for any perf or CSP check
```

CSP headers and static rendering only behave correctly in a production build. Validating either one
against `npm run dev` will mislead you.

---

## Validation scenarios

Each scenario maps to spec requirements. Run them in order; the later ones assume the page renders
at all.

### V1 — Content and copy (US1)

```bash
npm run test:e2e -- homepage-content.spec.ts
```

**Expected**: The page shows, in order, intro, `/ projects` with the single line "Projects are
coming soon." and no rows (FR-004, amended 2026-08-25), `/ join`, and the
footer. The toggle arrives with US2 and is not expected at the MVP checkpoint. Every string matches `lib/content.ts` character for character. `hello@ensouled.org`
is a `mailto:` link. No `<img>` or `<svg>` on the page. No "people online" text.

Covers FR-001–FR-008, SC-002.

### V2 — Theme switching (US2)

```bash
npm run test:e2e -- theme-switch.spec.ts theme-layout-stability.spec.ts
```

**Expected**: Activating the toggle flips `data-theme` on `<html>` and the label between
`[ paper ]` and `[ night ]`. Every element's bounding box is byte-identical before and after the
switch (FR-016). Under emulated `prefers-reduced-motion: reduce`, no transition is applied.

Covers FR-009–FR-011, FR-015, FR-016, SC-005.

### V3 — Pre-paint, the one that matters (US3)

```bash
npm run test:e2e -- pre-paint.spec.ts theme-persistence.spec.ts
```

**Expected**: With `ensouled-theme=paper` seeded before navigation, across 20 consecutive loads,
the computed root background is the paper colour at the earliest observable moment and at
`DOMContentLoaded` — never the night colour. Zero night-theme frames.

This is the scenario most likely to regress silently, because a flash still ends in the correct
final state. A failure here means the theme is being applied by React rather than by the boot
script.

Covers FR-012–FR-014, SC-004.

**Manual confirmation**, worth doing once by eye:

1. `npm run build && npm start`
2. Load the page, switch to paper, close the tab.
3. Reopen with DevTools → Network throttled to Slow 3G and CPU 4× slowdown.
4. Watch the load. Any dark flash, however brief, is a failure.

### V4 — Accessibility (release gate)

```bash
npm run test:e2e -- a11y.spec.ts
npm run test:unit -- contrast.test.ts
```

**Expected**: Zero axe violations in **both** themes. Every text token measures ≥ 4.5:1 against its
background — including the two corrected paper values (`muted` `#6f6f5c`, `live` `#00785d`). Every
interactive element is keyboard-reachable with a visible focus ring.

Covers FR-022–FR-025, SC-003, SC-008.

> If `contrast.test.ts` fails after a palette edit, the palette is wrong — not the test. The
> original design values fail this check by design (3.45:1 and 3.14:1); see plan Complexity
> Tracking #3 before "fixing" it by loosening the threshold.

### V5 — Scripts disabled

Run `npm run test:e2e -- homepage-nojs.spec.ts theme-nojs.spec.ts` (JS-disabled Playwright project).

**Expected**: Full content renders in night theme. Every link works. The toggle is **absent** — not
visible-but-inert.

Manual check: DevTools → Settings → Debugger → Disable JavaScript, then reload.

Covers FR-006 scenario, SC-006.

### V6 — Responsive and zoom

Run `npm run test:e2e -- homepage-responsive.spec.ts`.

**Expected**: No horizontal scrollbar at 320px width, or at 200% zoom. No text truncation.

Covers FR-023, SC-006.

### V7 — Performance budgets

```bash
npm run build
npm run lighthouse
```

**Expected**: Performance ≥ 90, Accessibility = 100, LCP ≤ 2.5s, CLS = 0, client JS well under the
170KB shared budget (this page ships one small client component, so a figure in the tens of
kilobytes suggests something unintended has been pulled in).

Covers SC-007 and Constitution Principle VI.

### V8 — CSP

```bash
npm run build && npm start
curl -sI http://localhost:3000 | grep -i content-security-policy
npm run test:e2e -- csp.spec.ts
```

**Expected**: A `script-src` containing `'self'` and a `sha256-` hash — and **no** `'unsafe-inline'`.
Load the page with the console open: no CSP violation reports, and theming still works. A blocked
boot script shows up as the page always rendering night regardless of stored preference.

Covers theme-contract C5.

---

## Full gate

```bash
npm run typecheck && npm run lint && npm run test:unit && npm run test:component && npm run test:e2e && npm run lighthouse
```

All must pass with zero warnings before merge (Constitution, Development Workflow §2).

---

## Known incomplete at feature end

These are expected and are **not** test failures:

| Item | Status |
|------|--------|
| ~~Social link URLs~~ | **Resolved 2026-08-24** — x and linkedin wired; discord omitted until the server exists. |
| ~~`design/README.md` palette~~ | **Resolved 2026-08-23** — corrected upstream to `#6f6f5c` / `#00785d`. |
| Screenshots | Stale in two respects: they show the four-row projects list withdrawn by FR-004 on 2026-08-25, and "the commons" as a link. The paper screenshots were regenerated with the corrected colours. Authoritative for everything else. |
| Constitution Principle V | Still lacks a precedence clause for the `design/README.md` vs `design/design-system/SKILL.md` conflict. Will recur on the next page. |
