<!--
SYNC IMPACT REPORT
==================
Version change: 1.3.0 → 1.4.0
Bump rationale: Scoped the code-review requirement to repositories with more than one
contributor, so the document stops asserting a control that cannot exist yet. MINOR:
guidance narrowed with an explicit, self-expiring condition; nothing removed.

Modified in 1.4.0:
- Amended: Development Workflow & Quality Gates §3 — an approving review is required once
  the repository has more than one contributor. During the solo period §1 (no direct commits
  to the default branch) and the review requirement are suspended; the §2 CI gates are not,
  and remain the only standing check. The clause expires by itself when a second person
  contributes, at which point branch protection MUST be enabled.
- Amended: §1 — cross-reference to the solo-period suspension.

Rationale for scoping rather than deleting: the Compliance review section requires that
principles which are routinely bypassed be either enforced by tooling or amended to reflect
reality. Every merge during feature 001 bypassed §1 and §3 because the repository has one
contributor and no CI runner. This records that honestly instead of leaving an untrue
requirement in force.

--- 1.3.0 ---
Version change: 1.2.0 → 1.3.0
Bump rationale: Principle V restructured around how the design handoff actually
arrives. MINOR: guidance materially expanded; no principle removed or redefined
incompatibly.

Modified in 1.3.0:
- Amended: V. Design system — `design/` is read-only input, because the handoff is unzipped
  over the whole directory and a re-export silently reverts anything written there (observed
  2026-08-24: an export removed a downstream-added token block and restored a stale palette).
  `lib/tokens.ts` becomes the enforced mirror and the definition of what ships, with
  tests/unit/design-sync.test.ts asserting the handoff and the code agree and that the
  handoff's own values meet WCAG AA. Replaces 1.2.0's "design system is the single authority"
  wording, which assumed a source the repo could rely on not to regress.

--- 1.2.0 ---
Version change: 1.1.0 → 1.2.0
Bump rationale: Resolved the Principle V dual-authority conflict, and added two scoped
conditions. MINOR: guidance materially expanded and narrowed, nothing redefined
incompatibly.

Modified in 1.2.0:
- Amended: V. Design system — design/design-system/ is now the single authority for colors,
  typography, spacing, and radii; the site's two themes are the `--theme-*` block in
  colors_and_type.css, marked CANONICAL. Page designs govern layout, structure, and copy, and
  MUST NOT restate token values. This closes the conflict formerly tracked as T062: the two
  sources no longer overlap, so no precedence clause is needed.
- Amended: Technology & Quality Constraints → Security — `script-src` may permit
  'unsafe-inline' only while no route renders user input; the first route that does MUST move
  to a nonce-based policy.
- Amended: Technology & Quality Constraints → Errors & observability — choosing a provider is
  a blocking prerequisite for the first route with server-side execution.

--- 1.1.0 ---
Version change: 1.0.0 → 1.1.0
Bump rationale: Added Principle V (Design system), and scoped the observability reporting
requirement to routes with server-side execution. MINOR: a principle was added and existing
guidance was materially narrowed, with no backward-incompatible redefinition.

Modified in 1.1.0:
- Added: V. Design system (renumbering former V. Performance Budgets → VI)
- Amended: Technology & Quality Constraints → Errors & observability — statically rendered
  routes with no server-side execution are exempt from error reporting; the error-boundary
  requirement is unchanged and still universal.
- Fixed stale cross-references introduced by the Principle V insertion: "five Core Principles"
  → "six"; two Governance references to "Principle V" for performance budgets → "Principle VI".

Outstanding (tracked as task T062 in specs/001-homepage-two-themes/tasks.md):
- Principle V still lacks a precedence clause for design/README.md vs
  design/design-system/SKILL.md, which conflict on typeface and palette.

--- 1.0.0 ---
Version change: (unversioned template) → 1.0.0
Bump rationale: Initial ratification. All placeholder tokens replaced with concrete,
enforceable governance for a Next.js application.

Modified principles:
- [PRINCIPLE_1_NAME] → I. Code Quality & Type Safety (NON-NEGOTIABLE)
- [PRINCIPLE_2_NAME] → II. Server-First Architecture
- [PRINCIPLE_3_NAME] → III. Test-First Development (NON-NEGOTIABLE)
- [PRINCIPLE_4_NAME] → IV. User Experience Consistency
- [PRINCIPLE_5_NAME] → V. Performance Budgets

Added sections:
- Technology & Quality Constraints (was [SECTION_2_NAME])
- Development Workflow & Quality Gates (was [SECTION_3_NAME])

Removed sections: none

Deferred TODOs: none
-->

# ensouled.me Constitution

## Core Principles

### I. Code Quality & Type Safety (NON-NEGOTIABLE)

TypeScript MUST run in `strict` mode; `any`, `@ts-ignore`, and `@ts-expect-error` are forbidden
except with an adjacent comment naming the external cause and a linked issue. Lint and format
checks (ESLint + Prettier, or Biome) MUST pass with zero warnings before merge — warnings are
errors in CI. Every module MUST have a single responsibility and a public surface small enough
to describe in one sentence; files exceeding ~300 lines or components exceeding ~150 lines MUST
be justified in review or split. Dead code, commented-out code, and unused exports MUST be
deleted rather than retained. Runtime input crossing a trust boundary (route handlers, Server
Actions, form submissions, third-party webhooks, environment variables) MUST be validated by an
explicit schema (e.g. Zod) — TypeScript types alone are not validation.

**Rationale**: A Next.js codebase mixes server and client execution in the same tree; ambiguous
types and unvalidated inputs turn into production-only failures that local development never
surfaces.

### II. Server-First Architecture

Components MUST default to React Server Components. `"use client"` MUST appear only at the
leaf-most component that genuinely needs interactivity, browser APIs, or client state, and each
occurrence MUST be justifiable in review. Data fetching MUST happen on the server (Server
Components, Server Actions, or route handlers); client-side fetching is reserved for
user-triggered or real-time updates. Secrets and privileged clients MUST NEVER be imported into
a client module; server-only code MUST be protected by the `server-only` package. Caching and
revalidation behavior MUST be explicit at each fetch site (`cache`, `revalidate`, or
`no-store`) — implicit defaults are not acceptable for data whose freshness matters.

**Rationale**: The server/client boundary is the single largest source of both bundle bloat and
credential leakage in Next.js apps; making the boundary deliberate keeps both under control.

### III. Test-First Development (NON-NEGOTIABLE)

Tests MUST be written before implementation, MUST fail first, and MUST pass only once the
feature is implemented — Red-Green-Refactor is enforced, not advisory. Required coverage by
layer:

- **Unit** (Vitest/Jest): pure logic, schema validators, utilities, reducers.
- **Component** (React Testing Library): every interactive client component, queried by
  accessible role and name — never by test-id when a role is available.
- **Integration**: every Server Action and route handler, covering the success path, each
  validation-failure path, and each authorization-failure path.
- **End-to-end** (Playwright): every user-facing critical path (authentication, primary
  conversion flow, payment or data-mutation flows).

Line coverage MUST be at least 80% overall and 100% on schema validators and authorization
logic. Every fixed bug MUST first be reproduced by a failing regression test. Tests MUST NOT
mock what they are meant to verify, and MUST NOT depend on execution order or wall-clock time.

**Rationale**: Server Actions and RSC boundaries have no compile-time guarantee of correct
behavior at runtime; executable tests are the only enforcement mechanism.

### IV. User Experience Consistency

All UI MUST be composed from the shared design-system components and design tokens; ad-hoc
colors, spacing values, font sizes, and one-off components are forbidden — extend the system
instead. Every asynchronous interaction MUST define all four states explicitly: loading
(`loading.tsx` or skeleton), empty, error (`error.tsx` with a recovery action), and success.
Accessibility is a release gate, not a task: WCAG 2.1 AA compliance is required — semantic HTML,
keyboard operability for every interactive element, visible focus indicators, labeled form
controls, 4.5:1 text contrast, and no automated axe violations. Forms MUST work without
JavaScript via progressive enhancement, MUST report errors adjacent to the offending field, and
MUST preserve user input on failure. Navigation, terminology, date/number formatting, and error
message tone MUST be consistent across all routes. Layout MUST be responsive from 320px upward
with no horizontal scrolling, and MUST honor `prefers-reduced-motion` and `prefers-color-scheme`.

**Rationale**: Inconsistency reads to users as breakage, and accessibility retrofitted after
launch costs an order of magnitude more than accessibility designed in.

### V. Design system

1. `design/` is **read-only input**. The handoff is unzipped over the whole directory, so a
   re-export replaces every file in it and silently reverts anything written there. Nothing in
   `design/` may be hand-edited: corrections go to the exporter, and repo-side notes live in
   repo-owned files. Read design/design-system/SKILL.md before any UI work, but treat its
   quick-reference summary as advisory — it has shipped values contradicting the CSS beside it.
2. Visual style is governed by `design/`: `design/design-system/` for the system, `design/README.md`
   for page layout, structure, and copy. Recreate high-fidelity; all copy is final and used verbatim.
   No colors, fonts, spacing, radii, or components outside it.
3. **`lib/tokens.ts` is the enforced mirror** and defines what ships. The design source states
   intent; the code states fact; automated tests arbitrate. `tests/unit/design-sync.test.ts` MUST
   assert that the handoff's token table and `lib/tokens.ts` agree and that the handoff's own values
   meet WCAG AA, and `tests/unit/contrast.test.ts` MUST assert the same of what ships. A design
   change reaches production by updating `lib/tokens.ts` to match the handoff — never by editing
   `design/`, and never by weakening either test.
4. Copy voice follows the design system's content rules: lowercase "ensouled", sentence case, no exclamation marks, no emoji, no marketing words.
5. Text-only site: no images, no icons, no CSS frameworks, no heavy client JS. The only client state is the theme toggle (localStorage key "ensouled-theme").

### VI. Performance Budgets

The following budgets are enforced in CI and a merge MUST be blocked on regression:

- **Core Web Vitals** (p75, field or Lighthouse CI): LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1.
- **Client JavaScript**: ≤ 170KB gzipped for the shared bundle; ≤ 100KB gzipped added by any
  single route.
- **Server response**: TTFB ≤ 600ms p75 for dynamic routes; ≤ 100ms p75 for static routes.
- **Lighthouse**: Performance ≥ 90 and Accessibility = 100 on all critical-path routes.

Images MUST use `next/image` with explicit dimensions; fonts MUST use `next/font` with
`display: swap` to avoid layout shift. Routes MUST be statically rendered unless they require
per-request data, and dynamic rendering MUST be scoped as narrowly as possible (Suspense
boundaries over whole-route opt-out). Heavy or below-the-fold client components MUST be loaded
with `next/dynamic`. Database access MUST NOT produce N+1 query patterns, and any query
exceeding 100ms MUST be indexed or restructured. Third-party scripts MUST be loaded via
`next/script` with a non-blocking strategy, and each new third-party dependency MUST be
justified against its measured bundle cost.

**Rationale**: Performance regresses continuously and invisibly unless it is measured on every
change; numeric budgets convert a vague goal into a pass/fail gate.

## Technology & Quality Constraints

- **Framework**: Next.js App Router. The Pages Router MUST NOT be used for new routes.
- **Language**: TypeScript in `strict` mode. Plain `.js`/`.jsx` source files are not permitted.
- **Validation**: A single schema library (Zod) is the project standard for all runtime
  validation, shared between client and server.
- **Styling**: One styling system project-wide, driven by design tokens. Mixing styling
  paradigms requires an amendment.
- **Dependencies**: Each new runtime dependency MUST state its purpose, bundle cost, and
  maintenance status in the PR description. Prefer the platform or an existing dependency.
- **Environment**: All environment variables MUST be declared in a typed, validated schema that
  fails fast at startup. Only variables intended to be public may carry the `NEXT_PUBLIC_`
  prefix, and each MUST be reviewed as a deliberate disclosure.
- **Errors & observability**: Every route segment MUST have an error boundary. Errors MUST be
  reported to the observability provider with request correlation **on any route with server-side
  execution** (Server Actions, route handlers, dynamically rendered routes). Statically rendered
  routes with no server-side execution are exempt from the reporting requirement — they still MUST
  have an error boundary. No provider has been chosen yet; choosing one is a **blocking prerequisite
  for the first route with server-side execution**, not for the static site. Internal error details
  MUST NOT reach the client.
- **Security**: Authorization MUST be re-checked inside every Server Action and route handler —
  never assumed from UI state or middleware alone. `script-src` MAY permit `'unsafe-inline'` only
  while no route renders user input — the framework emits inline scripts whose hashes change with
  page content, and a nonce would force dynamic rendering. The first route that renders user input
  (a form, a query parameter, user-generated content) MUST move to a nonce-based policy; that route
  is dynamic anyway, so the objection no longer applies. Security headers and a Content Security
  Policy MUST be configured before production release.

## Development Workflow & Quality Gates

1. **Branching**: Work happens on feature branches. Direct commits to the default branch are
   prohibited (suspended during the solo period — see §3).
2. **Pre-merge CI gates** — all MUST pass, with no exceptions and no manual overrides:
   type check, lint (zero warnings), unit and component tests, integration tests, E2E tests on
   critical paths, bundle-size budget check, Lighthouse CI budget check, and axe accessibility
   scan.
3. **Code review**: At least one approving review is required **once the repository has more than
   one contributor**. Reviewers MUST verify compliance with each of the six Core Principles; a PR
   that violates a principle MUST be rejected or accompanied by an approved amendment.

   **Solo period.** While the repository has a single contributor there is no one to review, so
   §1's prohibition on direct commits to the default branch and this review requirement are both
   suspended. The pre-merge CI gates in §2 are NOT suspended — they are the only standing check
   during this period and MUST pass before every merge, run locally if no CI runner is configured.
   Work SHOULD still happen on feature branches and land as merge commits, so the history reads the
   same before and after.

   **This clause expires on its own.** The first time a second person contributes, §1 and the
   review requirement apply in full and branch protection MUST be enabled on the default branch.
   No amendment is needed to switch them back on; leaving them off past that point is a violation.
4. **Definition of done**: Tests written first and passing, all gates green, accessibility
   verified by keyboard walkthrough, performance budgets measured on the changed routes, and
   user-facing behavior documented.
5. **Deployment**: Every PR gets a preview deployment. Production deploys MUST be reversible
   within 5 minutes. Post-deploy Core Web Vitals MUST be checked against the budgets in
   Principle VI; a sustained regression triggers a rollback.

## Governance

This constitution supersedes all other development practices, style preferences, and prior
conventions. Where any other document conflicts with it, this document controls.

**Amendments**: Any change to this constitution MUST be proposed as a pull request that states
the motivation, the exact text change, the version bump with its rationale, and a migration plan
for existing code that the change invalidates. Amendments require approval from a project
maintainer.

**Versioning policy**: This document follows semantic versioning.

- **MAJOR**: A principle is removed or redefined in a backward-incompatible way, or governance
  is materially restructured.
- **MINOR**: A new principle or section is added, or existing guidance is materially expanded.
- **PATCH**: Clarifications, wording, typo fixes, and other non-semantic refinements.

**Compliance review**: Every pull request review MUST verify compliance with the Core
Principles. Complexity that violates a principle MUST be justified in writing in the PR, and an
unjustified violation blocks the merge. A full constitution review occurs quarterly; principles
that are routinely bypassed MUST be either enforced by tooling or amended to reflect reality.
Numeric budgets in Principle VI MUST be re-evaluated at each quarterly review and MUST NOT be
relaxed without a recorded amendment.

**Runtime guidance**: `CLAUDE.md` holds day-to-day development guidance for AI agents and
contributors. It elaborates on this constitution and MUST NOT contradict it.

**Version**: 1.4.0 | **Ratified**: 2026-08-23 | **Last Amended**: 2026-08-24
