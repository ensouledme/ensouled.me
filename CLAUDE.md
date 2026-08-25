@AGENTS.md

# ensouled.me — working notes

Day-to-day guidance for agents and contributors, per the Governance section of
[`.specify/memory/constitution.md`](.specify/memory/constitution.md). The constitution governs; if
anything here appears to contradict it, the constitution wins and this file is the bug.

Setup and scripts live in [`README.md`](README.md). This file covers the things that are easy to
break by accident.

## Where decisions live

| | |
|---|---|
| Governance, principles, budgets | `.specify/memory/constitution.md` |
| Feature spec, plan, contracts | `specs/001-homepage-two-themes/` |
| Why the code looks like this | `specs/001-homepage-two-themes/research.md` (R1–R11) |
| The cross-page theme contract | `specs/001-homepage-two-themes/contracts/theme-contract.md` |
| Design tokens (canonical) | `design/design-system/colors_and_type.css`, the `--theme-*` block |
| Page layout and copy | `design/README.md` |

## Rules that are easy to violate accidentally

**`lib/theme.ts` must stay dependency-free.** It is the only lib module the client component
imports, so anything imported into it ships to the browser. An earlier version re-exported the Zod
schema from here and put ~63KB of Zod into the client bundle to obtain two string constants.
Runtime validation belongs in `lib/theme-schema.ts`, which the client never imports.

**Never move theme selection into React.** The initial theme is set by a blocking inline script in
`<head>` (`lib/theme-init.ts`) before the first paint. If it is ever applied from a component
instead, `tests/e2e/pre-paint.spec.ts` fails and the flash is architectural, not cosmetic. The
`data-theme` attribute on `<html>` is the single source of truth during a page view; the toggle
subscribes to it with `useSyncExternalStore` rather than mirroring it into state.

**Night is the bare default.** `data-theme="paper"` is set; night removes the attribute entirely and
must never be written as `data-theme="night"`. That way a boot-script failure degrades to the
correct palette instead of an unstyled page.

**Do not add a hash to `script-src`.** Per the CSP spec, a hash *disables* `'unsafe-inline'`, which
Next's own inline scripts require — hydration then silently stops and the page always renders the
default theme. `'unsafe-eval'` is development-only and guarded on `NODE_ENV`;
`tests/e2e/csp.spec.ts` asserts it never reaches production.

**`styles/tokens.css` is generated.** Edit the palette in `lib/tokens.ts`, which mirrors the
canonical `--theme-*` block in the design system. `scripts/generate-tokens.mjs` regenerates the CSS
on every dev and build run, and `tests/unit/contrast.test.ts` reads the same source, so the shipped
colours and the accessibility gate cannot drift.

**`design/` is read-only — never hand-edit it.** The handoff is unzipped over the whole directory,
so a re-export replaces every file and silently reverts anything written there. This has already
happened: an export removed a token block added downstream and restored a stale palette in
`design-system/SKILL.md`. Corrections go to the exporter; repo-side notes go here.

**When a new handoff lands**, run the tests first — `tests/unit/design-sync.test.ts` parses the
token table in `design/README.md` and asserts it matches `lib/tokens.ts`, and that the handoff's own
values meet WCAG AA. If it fails, the export changed something. Decide which side is right, then
update `lib/tokens.ts` to match; never edit `design/`, and never weaken the test. Then diff the rest
of `design/` by hand for copy and layout changes the tests cannot see.

**`design-system/SKILL.md`'s quick reference is not reliable.** It has shipped `#FAF7F1`/`#1A1714`
and the wrong type stack while `colors_and_type.css` beside it said `#FFFFD8`/`#16161A`. Trust the
CSS and the token table in `design/README.md`.

**Copy is frozen, except the projects section.** Every visible string comes verbatim from
`design/README.md` and lives in `lib/content.ts`. The lowercase brand name, em dashes, and straight
apostrophes are intentional. `tests/unit/content.test.ts` checks the strings against the design
source and enforces the voice rules.

The one exception is the projects section. `design/README.md` D4 lists four projects with
`live`/`soon` statuses; since 2026-08-25 the page renders `PROJECTS_NOTE` — "Projects are coming
soon." — instead, because naming projects with no subpage behind them promises more than exists
(spec FR-004). A re-export will keep asserting the list: that is expected, not a regression, and
the correction belongs with the exporter. Do not restore the rows from a handoff diff without
asking. Restoring them deliberately means re-adding the entity in `data-model.md`, the row layout
in `contracts/homepage-content.md` D4, and the `.row`/`.live`/`.soon` rules removed from
`components/homepage/homepage.module.css`.

**Do not set a global `line-height`.** The design applies `1.9` to the intro and join paragraphs
only. Setting it on `body` inflates the project-row pitch from 35px to 44px and breaks the reference
screenshots.

## Version pins — do not bump casually

- **TypeScript `~6.0.3`.** `typescript-eslint` peer-requires `<6.1.0`; TypeScript 7 puts type-aware
  linting outside its supported range and breaks the zero-warning lint gate.
- **ESLint `^9.39.5`.** `eslint-config-next@16` bundles an `eslint-plugin-react` calling
  `context.getFilename()`, removed in ESLint 10 — linting crashes outright despite the peer range
  claiming `>=9.0.0`.

## Testing

Tests are written before implementation and must fail first (Principle III, non-negotiable).

- `tests/unit/` — resolver, boot-script parity and hash, contrast, frozen copy. `lib/theme.ts` and
  `lib/theme-schema.ts` require 100% coverage as validators; 80% overall.
- `tests/component/` — queried by accessible role and name, never test-id.
- `tests/e2e/` — three Playwright projects: default, `nojs` (JavaScript disabled), and
  `reduced-motion`.

CSP, static rendering, and performance only behave correctly in a production build. Validating any
of them against `npm run dev` will mislead you.

## Workflow while this is a solo repo

Constitution §3 suspends the approving-review requirement and §1's ban on direct commits to `main`
while the repository has one contributor. **The §2 CI gates are not suspended** — with no CI runner
configured yet, run them locally before every merge:

```
npm run typecheck && npm run lint && npx vitest run --coverage && npm run test:e2e && node scripts/check-bundle-size.mjs && npm run lighthouse
```

Still work on a feature branch and land it with `git merge --no-ff`, so the history reads the same
once review switches back on. That happens automatically the first time a second person
contributes — at which point branch protection on `main` becomes mandatory.

## Known open items

- **Social links are placeholders** (FR-027). `scripts/check-launch-ready.mjs` blocks the deploy path
  — push to `main` only, not pull requests — so this cannot reach production but does not block
  ordinary development.
- **No observability provider is chosen.** Statically rendered routes are exempt from error
  reporting (constitution v1.1.0), but choosing a provider is a blocking prerequisite for the first
  route with server-side execution. A backend is planned, so expect to need this.
- **The CSP `'unsafe-inline'` rests on this site rendering no user input.** The first route that
  renders user input must move to a nonce-based policy; such a route is dynamic anyway, so the
  original objection to nonces no longer applies.
