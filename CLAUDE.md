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

**When a new handoff lands**, run the tests first — `tests/unit/design-sync.test.ts` parses
`design/site-tokens.css` and asserts it matches `lib/tokens.ts`, and that the handoff's own
values meet WCAG AA. If it fails, the export changed something. Decide which side is right, then
update `lib/tokens.ts` to match; never edit `design/`, and never weaken the test. Then diff the rest
of `design/` by hand for copy and layout changes the tests cannot see.

**`design-system/SKILL.md`'s quick reference is not reliable.** It has shipped `#FAF7F1`/`#1A1714`
and the wrong type stack while `colors_and_type.css` beside it said `#FFFFD8`/`#16161A`. Trust
`design/site-tokens.css` and `colors_and_type.css`.

**Copy is frozen, except the projects section.** Every visible string comes verbatim from
`design/README.md` and lives in `lib/content.ts` (homepage) or `lib/regions/<code>.ts` (regional
pages). The lowercase brand name, em dashes, and straight
apostrophes are intentional. `tests/unit/content.test.ts` and `tests/unit/regions.test.ts` check the strings against the
design source and enforce the voice rules. A regional page's title, description, and toggle
accessible names are the only authored strings; they are listed in the content file's comment.

The regional header's link home reads "ensouled" (spec 002 FR-010, 2026-09-14): the brand name
says where the link goes. It was a departure from the frozen copy until the 2026-09-15 handoff
adopted it; `design/README.md` §Screens 3 now agrees. The field is still `header.international` in
`lib/regions/czechia.ts` because it names the link's role, not its label.

Four strings are ahead of the design source since 2026-12-02, shipped on the owner's instruction:
the homepage intro (cut to one future-tense sentence), the homepage join paragraph, and the Czech
intro and join paragraphs, all moved to the future tense because the community is not running yet.
`tests/unit/pending-copy.ts` lists each against the wording `design/README.md` still carries, and
fails once a handoff adopts one — delete the entry then. A re-export that still asserts the old
wording is expected; the request is in `docs/design-handoff-feedback.md`. Never add an entry there
without the owner asking.

There is one exception, the projects section. `design/README.md` D4 lists four projects with
`live`/`soon` statuses; since 2026-08-25 the page renders `PROJECTS_NOTE` — "Projects are coming
soon." — instead, because naming projects with no subpage behind them promises more than exists
(spec FR-004). A re-export will keep asserting the list: that is expected, not a regression, and
the correction belongs with the exporter. Do not restore the rows from a handoff diff without
asking. Restoring them deliberately means re-adding the entity in `data-model.md`, the row layout
in `contracts/homepage-content.md` D4, and the row markup. The `.row`/`.live`/`.soon` rules are
back in `components/homepage/homepage.module.css` since 2026-09-14, serving the regions section.

**Two root layouts share one shell.** `app/(home)/layout.tsx` renders `/` and
`app/(regions)/[region]/layout.tsx` renders every regional page; both exist because a regional page
declares its own language on `<html>`, which only a root layout renders. Both render
`components/document-shell.tsx`, which owns the font, the boot script, and the `<noscript>` rule.
Never write `<html>` anywhere else. Navigating between the two groups is a full page load by
design — the boot script runs on every arrival — so cross-shell links are plain `<a>`, not
`next/link`. Read the segment from the typed `params` prop, not `next/root-params`: with route
groups the type generator never recognises `/[region]` as a root layout and the getter is untyped.

**The 404 is `app/global-not-found.tsx`.** It sits behind `experimental.globalNotFound` in
`next.config.ts`. With no top-level layout, a top-level `app/not-found.tsx` aborts the build, and
omitting it ships Next's unstyled default. The flag is experimental: after any Next.js upgrade,
build and request `/xx` by hand and confirm the branded page comes back with a 404 status.

**Regions are data.** To add a region, append an entry to `REGIONS` in `lib/regions.ts` and add
`lib/regions/<code>.ts` with its `RegionalContent`. A `live` region must carry `page` — the type
enforces it — and a `soon` region cannot. Never add a folder under `app/(regions)/`; the route is
generated from the list. The code is the URL segment and must be lowercase. The toggle's labels
and accessible names live in the region's content record, not in the toggle. The homepage rows and
the set of routes both derive from `REGIONS`, so a live region always has a page.

**A region's domain is one table entry.** `lib/site.ts` `REGION_ORIGINS` maps a region code to
its origin (`https://odusevneli.cz`). From that one entry `next.config.ts` derives the host-keyed
rewrite (`/` on that host serves `/<code>`) and redirect (`/<code>` on `ensouled.me` goes there),
`lib/regions.ts` gives the region its `origin`, and every link to or from the region becomes
absolute. Keep that file dependency-free: the config loader resolves one level of TypeScript
import and fails on the alias inside `lib/regions.ts`. Nothing is keyed on localhost, so `/` and
`/czechia` both work in dev and E2E without any domain setup.

**The theme crosses domains on the link, never in storage.** `ensouled.me` and `odusevneli.cz`
share no storage and never can. Every link that leaves an origin is a `CrossSiteLink`
(`components/cross-site-link.tsx`, the second and last `"use client"` module), which adds
`?theme=<current>` as the link is followed; the boot script reads it before first paint, stores
it, and strips it (theme contract C11). Use a plain `<a>` for same-origin links and
`CrossSiteLink` for the rest — a plain `<a>` to the other site silently drops the visitor's
theme. The E2E suite serves the real domains from the local server (`tests/e2e/domains.ts`) and
blocks every other `https://` request; one early test reached the live `www.ensouled.me`.

**The font loads `latin-ext`.** Czech `ě š č ř ž ů` are Latin Extended-A and outside the `latin`
range; without the second subset they render from the fallback face. Do not drop it.

**`design-sync` reads `design/site-tokens.css`.** The 2026-09-14 handoff moved the palette out of
the README table into that file. The test parses its two `[data-theme]` blocks and also asserts
the README still names the file, so a future move fails on the README check rather than silently
parsing nothing.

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
  `reduced-motion`. The cross-cutting specs (theme, a11y, CSP, responsive, no-JS) iterate
  `tests/e2e/pages.ts`; a new page is an entry there. Set `E2E_PORT` if something else holds 3100 —
  `reuseExistingServer` would otherwise attach to it.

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

**The merge itself waits for the owner.** An agent finishes the work on the feature branch, runs
the gates above, commits, and then stops: it reports the branch name and what the gates said and
asks whether to merge. It never runs `git merge` into `main` on its own initiative, even when the
task was "implement and land". The merge is the review step while there is no second reviewer,
and it is the owner's to take. Merged branches are deleted locally once landed; they are never
pushed, so the merge commits on `main` are the record.

## Known open items

- **The launch gate stays on.** All contact links have been real since `9eb522f`, but
  `scripts/check-launch-ready.mjs` still runs on every push to `main` — not on pull requests — and
  fails if a link ever points at a bare platform homepage again (FR-027).
- **No observability provider is chosen.** Statically rendered routes are exempt from error
  reporting (constitution v1.1.0), but choosing a provider is a blocking prerequisite for the first
  route with server-side execution. A backend is planned, so expect to need this.
- **The CSP `'unsafe-inline'` rests on this site rendering no user input.** The first route that
  renders user input must move to a nonce-based policy; such a route is dynamic anyway, so the
  original objection to nonces no longer applies.
