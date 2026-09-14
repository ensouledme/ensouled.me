---
description: "Task list for the regions section and the Czech regional page"
---

# Tasks: regions section and the Czech regional page

**Input**: Design documents from `/specs/002-regions-czech-page/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: **Included and mandatory.** Constitution Principle III makes Test-First Development
NON-NEGOTIABLE — every test task is ordered ahead of the implementation it covers, must be run and
seen to fail before that implementation starts, and passes only once the implementation lands.
Where a task changes an existing test, the change must fail against the current code first.

**Organization**: Grouped by user story. Foundational work (the two-root-layout shell, the region
data model, the toggle props, the shared member list, the parameterised E2E harness) is done once
in Phase 2 because every story stands on it.

**Amended after completion — 2026-09-14**: the region code is `czechia`, not `cs`, so the route is
`/czechia` and the content file is `lib/regions/czechia.ts` exporting `CZECHIA_CONTENT`. The task
descriptions below are left as they were executed; every `/cs`, `cs.ts`, and `CS_CONTENT` in them
now reads `czechia`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on incomplete work)
- **[Story]**: US1 / US2 / US3 / US4, mapping to the user stories in spec.md
- Every task names an exact file path

## Path Conventions

Single Next.js App Router project at the repository root, per plan.md → Project Structure:
`app/`, `components/`, `lib/`, `styles/`, `scripts/`, `tests/`. `design/` is read-only and is
never touched by any task below.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Config and gate changes that every later phase relies on. None of these change what
the site renders.

- [X] T001 Add `"pretypecheck": "next typegen"` to the `scripts` block of `package.json` so `npm run typecheck` resolves the `next/root-params` types on a clean checkout (research R9); run `npm run typecheck` to confirm it still passes
- [X] T002 [P] Add `experimental: { globalNotFound: true }` to `nextConfig` in `next.config.ts` with a comment naming why: two root layouts leave no single layout to compose a 404 from, and a custom `app/not-found.tsx` without a top-level layout aborts the build (research R2)
- [X] T003 [P] Add `"http://127.0.0.1:3101/cs"` to `ci.collect.url` in `lighthouserc.json` so both critical-path routes are measured (research R10)
- [X] T004 [P] Change `scripts/check-bundle-size.mjs` to check every prerendered route HTML under `.next/server/app/` (`index.html` plus each `*.html` at the top level, e.g. `cs.html`) against `PER_ROUTE_BUDGET`, printing one line per route and failing if any route is over; keep the shared-bundle check unchanged
- [X] T005 [P] Create `tests/e2e/pages.ts` exporting `PAGES: readonly PageUnderTest[]` where `PageUnderTest = { path: string; lang: string; title: string; description: string; toggleName: RegExp; toggleTabStop: number; labels: { paper: string; night: string } }` (`toggleTabStop` is how many Tab presses from page load reach the toggle — contract E2 puts it third on regional pages), seeded with the homepage only for now: `{ path: '/', lang: 'en', title: 'ensouled', description: 'an open community contributing to a new era of humanity.', toggleName: /theme/i, toggleTabStop: 1, labels: { paper: 'paper', night: 'night' } }`. The `/cs` entry is added in T033

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: The document shell that lets each page declare its own language, the branded 404 that
survives it, the region data model, the toggle's localisation props, the shared member list, the
re-pointed design-sync test, and the E2E harness running every cross-cutting guarantee over a list
of pages. Every user story depends on all of it.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

### Design-source sync (currently red — see research R6)

- [X] T006 Rewrite the parser in `tests/unit/design-sync.test.ts` to read `design/site-tokens.css`: split on `}` into rule blocks, classify a block as `night` when its selector list contains `[data-theme="night"]` and `paper` when it contains `[data-theme="paper"]`, collect every `--theme-(\w+):\s*(#[0-9a-fA-F]{6})` declaration in each; keep every existing assertion (seven tokens per theme, equality with `PALETTES` in `lib/tokens.ts`, text tokens ≥ 4.5:1); add one assertion that `design/README.md` contains the string `site-tokens.css`; update the file's header comment to describe the new source. Run `npx vitest run tests/unit/design-sync.test.ts` — the two assertions that failed on 2026-09-14 must now pass with no change to `lib/tokens.ts`

### Region data model (tests first)

- [X] T007 [P] Write failing unit test `tests/unit/regions.test.ts` against `@/lib/regions` and `@/lib/regions/cs`: RI-1 (codes unique, match `/^[a-z][a-z-]*$/`), RI-2 (every `status: 'live'` entry has a `page`, every `'soon'` entry has none — assert at runtime, not just by type), RI-3 (`page.lang` matches `/^[a-z]{2,3}$/`; `cs.lang === 'cs'`), RC-1 (walk every string leaf of `CS_CONTENT` except `title`, `description`, `toggle.names.paper`, `toggle.names.night` and assert each appears in `design/README.md`), RC-2 (the concatenation has no `Ensouled`/`ENSOULED`, no `!`, no `\p{Extended_Pictographic}` after stripping `©®™`, no marketing word), RC-4 (`toggle.labels` and `toggle.names` non-empty), and that `REGIONS[0]` is `{ code: 'cs', name: 'Oduševnělí', description: 'Czechia, in Czech', status: 'live' }` with `page === CS_CONTENT`
- [X] T008 [P] Create `lib/regional-content.ts` exporting the `RegionalContent` interface exactly as in data-model.md §2 (`lang`, `title`, `description`, `header`, `breadcrumb`, `intro`, `join`, `footer`, `toggle.labels`, `toggle.names`), with a header comment stating that every field except `title`, `description`, and `toggle.names` is verbatim design copy
- [X] T009 [P] Create `lib/regions/cs.ts` exporting `CS_CONTENT: RegionalContent` with the Czech values from data-model.md §2, character for character — including the leading space in `intro.beforeLink` and `join.rest`, the em dashes, and the `←` in `footer.back`; title `oduševnělí`, description `česká část otevřené komunity ensouled, která přispívá k nové éře lidství.`, toggle labels `papír`/`noc`, toggle names `papír`/`noc`
- [X] T010 Create `lib/regions.ts` exporting the `Region` discriminated union (data-model.md §1), `REGIONS: readonly Region[]` containing the single Czech entry with `page: CS_CONTENT`, `liveRegions()` returning the live entries, and `getRegion(code)` returning the live entry for a code or `undefined`; header comment: adding a region is appending here plus one content file under `lib/regions/`. Run T007 — green

### Theme toggle props (tests first — research R4, R5)

- [X] T011 Extend `tests/component/theme-toggle.test.tsx`: keep every existing assertion for the default render; add a `describe('localised labels and names')` block rendering `<ThemeToggle labels={{ paper: 'papír', night: 'noc' }} names={{ paper: 'papír', night: 'noc' }} />` and asserting the button text is `[ papír ]`, its `aria-label` is `papír`, and after a click the text is `[ noc ]` and the `aria-label` is `noc`; also assert the component renders a `<button>` as its only element (no wrapper `div`). Run — the new block fails
- [X] T012 Change `components/theme-toggle.tsx`: accept optional props `labels?: { paper: string; night: string }` and `names?: { paper: string; night: string }` defaulting to `{ paper: 'paper', night: 'night' }` and `{ paper: 'switch to the paper theme', night: 'switch to the night theme' }`; render `[ ${labels[next]} ]` and `aria-label={names[next]}`; remove the wrapper `div` and `data-region` so the component returns only the `<button>`; update the doc comment to cite theme-contract C6 as amended. Remove `.wrapper` from `components/theme-toggle.module.css`. Run T011 — green
- [X] T013 Create `components/homepage/toggle-row.tsx` (Server Component) rendering `<div className={styles.toggleRow} data-region="theme-toggle"><ThemeToggle /></div>`, and add `.toggleRow { display: flex; justify-content: flex-end; margin-bottom: 64px; }` to `components/homepage/homepage.module.css`; replace `<ThemeToggle />` with `<ToggleRow />` in `app/page.tsx`. Run `npm run test:e2e -- theme-switch.spec.ts homepage-content.spec.ts` — the region-order assertions still pass

### Shared member list

- [X] T014 Create `components/member-list.tsx` (Server Component) by moving the `MEMBERS` grid markup out of `components/homepage/join.tsx` unchanged — `styles.members`, `styles.member`, `styles.memberLinks`, `data-member`, `data-member-name`, `.strong` name — importing the three class rules from `components/homepage/homepage.module.css`; make `join.tsx` render `<MemberList />`. Run `npx vitest run --project=component` and `npm run test:e2e -- homepage-content.spec.ts` — unchanged results

### Document shell and two root layouts (research R1, R2, R12)

- [X] T015 Write E2E test `tests/e2e/not-found.spec.ts`: `GET /xx` and `GET /a/b` return status 404 and the body contains `this page does not exist` and a link named `back to home`; the response `<html>` carries the site's font class and, with `ensouled-theme=paper` seeded via `addInitScript`, the root background is the paper colour at `domcontentloaded` (the 404 must use the shared shell). **This test passes today** — `app/not-found.tsx` renders inside `app/layout.tsx`, which already emits the boot script — so it cannot fail first. It is the regression guard for T017: moving the 404 to `global-not-found` must not lose the branded shell or the pre-paint theme. Run it before T017 to record green, and again after
- [X] T016 Create `components/document-shell.tsx` (Server Component) exporting `DocumentShell({ lang, children })`: the `JetBrains_Mono` call moved from `app/layout.tsx` with `subsets: ['latin', 'latin-ext']` (research R12) and the same weights, styles, `display: 'swap'`, `variable: '--font-mono'`; the `NOSCRIPT_STYLE` constant; `<html lang={lang} className={jetbrainsMono.variable} suppressHydrationWarning>` with `<ThemeInitScript />` first in `<head>` and the `<noscript><style>` after it, then `<body>{children}</body>`; imports of `@/styles/tokens.css` and `@/styles/global.css`. Copy the existing comments across
- [X] T017 Create route group `app/(home)/`: move `app/layout.tsx` to `app/(home)/layout.tsx` and reduce it to `export const metadata` (unchanged title and description) plus `export default function HomeLayout({ children }) { return <DocumentShell lang="en">{children}</DocumentShell> }`; move `app/page.tsx` to `app/(home)/page.tsx` and `app/error.tsx` to `app/(home)/error.tsx` unchanged. Delete `app/not-found.tsx`. Create `app/global-not-found.tsx` rendering `<DocumentShell lang="en"><main className="column"><p>this page does not exist.</p><p><a href="/">back to home</a></p></main></DocumentShell>` with `metadata` title `ensouled` and description `this page does not exist.`; leave `app/global-error.tsx` in place. Run `npm run build` — it must succeed — then T015 and the full existing E2E suite — green
- [X] T018 Parameterise the cross-cutting E2E specs over `PAGES` from `tests/e2e/pages.ts` using `for (const page of PAGES) test.describe(page.path, …)`: `tests/e2e/a11y.spec.ts` (axe both themes, `toHaveTitle(page.title)`, description, keyboard pass, focus ring — locate the toggle with `getByRole('button', { name: page.toggleName })`), `tests/e2e/csp.spec.ts`, `tests/e2e/homepage-responsive.spec.ts` (320px and 200% zoom; keep the projects-note check homepage-only), `tests/e2e/pre-paint.spec.ts`, `tests/e2e/theme-persistence.spec.ts`, `tests/e2e/theme-layout-stability.spec.ts`, `tests/e2e/theme-switch.spec.ts` (label expectations from `page.labels`: `[ ${labels.paper} ]` while night, `[ ${labels.night} ]` while paper; the keyboard-reachability test presses Tab `page.toggleTabStop` times before expecting the toggle focused, instead of once; keep the six-region order test homepage-only), and `tests/e2e/theme-nojs.spec.ts`. With only `/` in `PAGES` every result is unchanged — run the suite to prove it

**Checkpoint**: Foundation ready. The site renders exactly as before, from two root layouts, with a
branded 404, a green design-sync test, and a harness ready to take a second page.

---

## Phase 3: User Story 1 — Read about Oduševnělí in Czech and make contact (Priority: P1) 🎯 MVP

**Goal**: `/cs` exists, declares `lang="cs"` on its root element, and renders the header,
breadcrumb, intro, join, and footer with the Czech copy verbatim, the shared member list, and every
link working. The toggle is present in the header with its default labels (localised in US3).

**Independent Test**: Load `/cs` on a clean profile in night. A Czech reader can state what
Oduševnělí is, see it belongs to ensouled, and reach `vlad@kahoun.info` without leaving the page;
`tests/e2e/regional-content.spec.ts` and `regional-nojs.spec.ts` pass.

### Tests for User Story 1 (write first, must fail)

- [X] T019 [P] [US1] Write failing component test `tests/component/regional-page.test.tsx` rendering `<RegionalPage content={CS_CONTENT} code="cs" />`: a `banner` landmark (`<header>`) whose first link is named `oduševnělí` with `href="/cs"` and no underline class, a link `international` with `href="/#regions"`, a `button` present; the breadcrumb text `/ regions / česko` with `regions` a link to `/#regions`; the intro paragraph's `textContent` equals `intro.name + intro.beforeLink + intro.link + intro.afterLink`, `.strong.brand` contains `Oduševnělí`, and `ensouled` is a link to `/`; a heading `/ zapojte se`; the join paragraph's `p .strong` text is `Změna je možná.` and the paragraph contains `join.rest`; `[data-member]` count equals `MEMBERS.length`; a `contentinfo` landmark containing `© 2026 ensouled` and a link `← zpět na ensouled` to `/`; no `#projects` element; no `img`/`svg`
- [X] T020 [P] [US1] Write failing E2E test `tests/e2e/regional-content.spec.ts` (`page.goto('/cs')`) for contract E1–E6: `html[lang="cs"]`; one `main`, one `header`, one `footer`, no `#projects`; `[data-region]` order `regional-header, regional-intro, regional-join, regional-footer`; header name link href `/cs`, `international` href `/#regions`; breadcrumb `regions` href `/#regions`; intro `innerText` (whitespace-normalised) equals the concatenated `CS_CONTENT.intro` fields; `ensouled` link href `/`; join heading, lead, rest, and member rows/links exactly as `homepage-content.spec.ts` asserts them; footer copyright and back link; the intro paragraph renders its diacritics in the self-hosted face: after `document.fonts.ready`, read the intro element's computed `font-family`, take the first family in the list (`next/font` ships the face under a hashed name, never as `"JetBrains Mono"`), and assert `document.fonts.check(`17px ${family}`, 'ěščřžů')` is `true`; as a cross-check assert `[...document.fonts].some((f) => f.family === family && f.status === 'loaded')`; no `img`/`svg`/`picture`. Navigation: clicking `Oduševnělí` on `/` lands on `/cs`; clicking `international` and `regions` on `/cs` land on a URL ending `/#regions` with `#regions` in the viewport (SC-010)
- [X] T021 [P] [US1] Write failing E2E test `tests/e2e/regional-nojs.spec.ts` (runs in the `nojs` project by its filename): `/cs` renders `main`, the intro contains `Oduševnělí`, the footer contains `© 2026 ensouled`, member links keep their hrefs, `html` has no `data-theme`, the root background is the night colour, and `[data-theme-toggle]` has zero visible instances — the header holds exactly two links

### Implementation for User Story 1

- [X] T022 [P] [US1] Create `components/regional/regional.module.css` per contract E2, E3, E4, E5, E6, E8: `.header` (flex, space-between, baseline, gap 16px, wrap, margin-bottom 80px, font-size 12px), `.headerName` (color `var(--strong)`, font-weight 500, text-decoration none), `.headerLinks` (flex, gap 20px, baseline), `.headerLink` and `.breadcrumbLink` and `.footerLink` (color `var(--muted)`), `.intro` region wrapper (margin-bottom 64px), `.breadcrumb` (12px muted, margin-bottom 20px), `.introText` (17px, line-height 1.9, margin 0), `.join` (border-top 1px `var(--rule)`, padding-top 40px, margin-bottom 96px), `.joinBody` (16px, line-height 1.9, margin 0 0 20px), `.footer` (border-top, padding-top 24px, 12px muted, flex space-between gap 16px wrap). No new colours, sizes, or radii
- [X] T023 [US1] Create `components/regional/regional-page.tsx` (Server Component) exporting `RegionalPage({ content, code }: { content: RegionalContent; code: string })` that renders contract E1–E6: `<main className="column">` containing `<header data-region="regional-header">` (name link to `/${code}`, then a span with the `international` link to `/#regions` and `<ThemeToggle />` with default props — labels wired in T034), `<div data-region="regional-intro">` with the breadcrumb (`/ `, link `regions` → `/#regions`, ` / `, `breadcrumb.place`) and the intro `<p>` (`<span className="strong brand">{intro.name}</span>{intro.beforeLink}<a href="/">{intro.link}</a>{intro.afterLink}`), `<section id="join" data-region="regional-join">` with `<h2 className="label">{join.label}</h2>`, the paragraph (`<span className="strong">{join.lead}</span>{join.rest}`), and `<MemberList />`; then `<footer data-region="regional-footer">` with `COPYRIGHT` and the back link to `/`. Plain `<a>` for every cross-shell link (research R1). Run T019 — green. **As executed**: the toggle labels and names were wired here rather than left for T036, because the content record already carries them and the template is data-driven; T036 became verification only
- [X] T024 [US1] Create `app/(regions)/[region]/layout.tsx`: `import { region } from 'next/root-params'`; `export const dynamicParams = false`; `export async function generateStaticParams() { return liveRegions().map((r) => ({ region: r.code })) }`; `export async function generateMetadata(): Promise<Metadata>` returning `{ title, description }` from `getRegion(await region())!.page`; default export rendering `<DocumentShell lang={content.lang}>{children}</DocumentShell>` where `content = getRegion(await region())?.page` — call `notFound()` if undefined as a belt-and-braces guard even though `dynamicParams = false` makes it unreachable. Create `app/(regions)/[region]/page.tsx` rendering `<RegionalPage content={content} code={code} />` from the same lookup, and `app/(regions)/[region]/error.tsx` as a copy of `app/(home)/error.tsx`. Run `npm run typecheck`. **As executed**: `next/root-params` was replaced by the typed `params` prop — with route groups, Next's type generator resolves the home layout to `/` and treats it as an ancestor of every layout, so `/[region]` is never seen as a root layout and `region()` is untyped (`any`), which fails the zero-warning lint gate. `LayoutProps<'/[region]'>` / `PageProps<'/[region]'>` from the generated `routes.d.ts` are correct and both consumers receive `params` directly
- [X] T025 [US1] Run `npm run build` and confirm the output lists `/cs` as a static route (`○`) generated from `app/(regions)/[region]/layout.tsx`, then run T020, T021, and T015 — green. Confirm `GET /xx` is still the branded 404 (`dynamicParams = false` routes it to `global-not-found`)

**Checkpoint**: `/cs` is live and correct in Czech. Toggle labels are still English on this page —
that is US3. The homepage does not yet link to it — that is US2.

---

## Phase 4: User Story 2 — Discover regional communities from the homepage (Priority: P2)

**Goal**: The homepage gains the `/ regions` section between projects and join, listing every
region in `REGIONS` as a row with its status, linking live names to their pages, followed by the
invitation to write to Vlad. Nothing else on the homepage changes.

**Independent Test**: Load `/`. Six regions in order; `/ regions` heading; one row
`Oduševnělí — Czechia, in Czech · live` linking to `/cs`; invitation with a `mailto:` link;
projects still "coming soon". `tests/e2e/homepage-content.spec.ts` and the regions component
tests pass.

### Tests for User Story 2 (write first, must fail)

- [X] T026 [P] [US2] Extend `tests/unit/content.test.ts`: CI-1 asserts `LABELS.regions` (`/ regions`) and `REGIONS_INVITE.before + REGIONS_INVITE.link + REGIONS_INVITE.after` (`Want to start ensouled in your country or language? Write to Vlad.`) appear verbatim in `design/README.md`, and `REGIONS_INVITE.href === 'mailto:vlad@kahoun.info'`; add the new strings to the voice-rules `allCopy` array. Run — fails on the missing exports
- [X] T027 [P] [US2] Extend `tests/component/homepage-regions.test.tsx` with a `describe('Regions (D4a)')` block: renders `<Regions />` with a heading `/ regions`, `#regions` present, `[data-region-row]` count equals `REGIONS.length`, the first row's link is named `Oduševnělí` with `href="/cs"`, the row contains `— Czechia, in Czech` in a `[data-region-description]` element and `live` in a `[data-region-status="live"]` element; the invitation paragraph text equals the concatenated `REGIONS_INVITE` strings with `Vlad` a link to `mailto:vlad@kahoun.info`. Add a test rendering `<Regions regions={[REGIONS[0], { code: 'xx', name: 'Example', description: 'Example, in Example', status: 'soon' }]} />` expecting two rows, the second with `[data-region-status="soon"]` and **no** `<a>` in its name. Run — fails
- [X] T028 [P] [US2] Extend `tests/e2e/homepage-content.spec.ts`: the content-region order becomes `['intro', 'projects', 'regions', 'join', 'site-footer']`; `#regions` exists; a heading `/ regions` is visible; the region row assertions from T027 against the live DOM; the invitation copy and `mailto:`; the projects-note assertions unchanged. In `tests/e2e/theme-switch.spec.ts` change the full-order test to the six regions `['theme-toggle', 'intro', 'projects', 'regions', 'join', 'site-footer']`. Run both — fail on the missing section

### Implementation for User Story 2

- [X] T029 [US2] Add to `lib/content.ts`: `LABELS.regions: '/ regions'` and `export const REGIONS_INVITE = { before: 'Want to start ensouled in your country or language? Write to ', link: 'Vlad', after: '.', href: 'mailto:vlad@kahoun.info' } as const` with a comment citing `design/README.md` §Screens 1.4. Run T026 — green
- [X] T030 [US2] Add to `components/homepage/homepage.module.css` per contract D4a and D7: `.regions` (border-top 1px `var(--rule)`, padding-top 40px, margin-bottom 64px), `.rows` (display grid, gap 14px, font-size 16px, margin-bottom 20px), `.row` (display flex, justify-content space-between, gap 16px), `.description` (color `var(--muted)`), `.status` (flex none), `.live` (color `var(--live)`), `.soon` (color `var(--muted)`), `.invite` (margin 0, font-size 16px, line-height 1.9). Update the header comment of the file to name D4a
- [X] T031 [US2] Create `components/homepage/regions.tsx` (Server Component) exporting `Regions({ regions = REGIONS }: { regions?: readonly Region[] })`: `<section className={styles.regions} id="regions" data-region="regions">`, `<h2 className="label">{LABELS.regions}</h2>`, a `<div className={styles.rows}>` with one `<div className={styles.row} data-region-row>` per region — name as `<a href={`/${region.code}`}>` when `status === 'live'`, plain text otherwise; then `<span className={styles.description} data-region-description> — {description}</span>`; then `<span className={`${styles.status} ${styles[region.status]}`} data-region-status={region.status}>{region.status}</span>` — and the invitation `<p className={styles.invite}>{REGIONS_INVITE.before}<a href={REGIONS_INVITE.href}>{REGIONS_INVITE.link}</a>{REGIONS_INVITE.after}</p>`. Run T027 — green
- [X] T032 [US2] Insert `<Regions />` between `<Projects />` and `<Join />` in `app/(home)/page.tsx`. Run T028, then `npm run test:e2e` in full — green

**Checkpoint**: The homepage lists the Czech region and links to it; US1 and US2 together are the
complete visitor journey.

---

## Phase 5: User Story 3 — Keep the chosen theme across pages (Priority: P3)

**Goal**: The Czech page's toggle reads `[ papír ]` / `[ noc ]` with accessible names `papír` /
`noc`, and a theme chosen on either page is the first frame painted on the other. Every theme
guarantee from feature 001 is proven on `/cs` as well as `/`.

**Independent Test**: Choose paper on `/`, open `/cs` — paper from frame one, toggle `[ noc ]`;
choose night there, open `/` — night from frame one. `tests/e2e/theme-cross-page.spec.ts` and the
parameterised theme specs pass on both pages.

### Tests for User Story 3 (write first, must fail)

- [X] T033 [P] [US3] Add the `/cs` entry to `PAGES` in `tests/e2e/pages.ts`: `{ path: '/cs', lang: 'cs', title: 'oduševnělí', description: 'česká část otevřené komunity ensouled, která přispívá k nové éře lidství.', toggleName: /^(papír|noc)$/, toggleTabStop: 3, labels: { paper: 'papír', night: 'noc' } }`. Run `npm run test:e2e` — the parameterised specs from T018 now run on `/cs` and the label/name assertions fail (the page still renders the English toggle); everything else on `/cs` should already pass
- [X] T034 [P] [US3] Write failing E2E test `tests/e2e/theme-cross-page.spec.ts` (SC-003, research R8): visit `/`, click the toggle to paper; then for 20 iterations `goto('/cs', { waitUntil: 'domcontentloaded' })` with the same `addInitScript` sampler as `pre-paint.spec.ts` and assert every sample is the paper background and the `/cs` toggle reads `[ noc ]`; then on `/cs` click the toggle to night and repeat 20 loads of `/` asserting every sample is the night background and the toggle reads `[ paper ]`. Also assert `localStorage['ensouled-theme']` is the value just chosen after each click. Run — the label assertions fail
- [X] T035 [P] [US3] Add to `tests/e2e/regional-content.spec.ts`: the toggle `aria-label` is `papír` in night and `noc` after activation. (Reduced motion on `/cs` needs no new test: `theme-switch.spec.ts` runs in the `reduced-motion` Playwright project and is parameterised over `PAGES` by T018, so T033 brings `/cs` under it.) Run — the name assertion fails

### Implementation for User Story 3

- [X] T036 [US3] In `components/regional/regional-page.tsx` pass `labels={content.toggle.labels}` and `names={content.toggle.names}` to `<ThemeToggle />` in the header. Extend `tests/component/regional-page.test.tsx` (T019) to assert the button text is `[ papír ]` and its `aria-label` is `papír`. Run T033, T034, T035, and the component test — green. **As executed**: wiring happened in T023; this step surfaced a real defect instead — `[ papír ]` and `[ noc ]` differ in width, so the header shifted 14px on a theme change on `/cs` (contract C9, FR-023). Fixed in `components/theme-toggle.tsx` by reserving the wider label's width in `ch` units and right-aligning the text; no-op on the homepage where both labels are the same length
- [X] T037 [US3] Run the full `npm run test:e2e` across all three Playwright projects and confirm every parameterised spec passes on `/` and `/cs`, including `theme-nojs.spec.ts` and `regional-nojs.spec.ts` in the `nojs` project

**Checkpoint**: One theme choice for the whole site, proven frame-accurately in both directions.

---

## Phase 6: User Story 4 — Add the next region by adding content (Priority: P4)

**Goal**: Adding a region is one entry in `REGIONS` and one file under `lib/regions/`; the homepage
row and the page both appear with no change to `app/`, `components/`, or any stylesheet.

**Independent Test**: In a scratch working copy add a second region with placeholder content; the
homepage shows two rows and the second page renders with identical structure; `git diff --stat`
shows only `lib/regions.ts` and `lib/regions/<code>.ts`.

### Tests for User Story 4 (write first, must fail where noted)

- [X] T038 [P] [US4] Extend `tests/component/regional-page.test.tsx` with a second content record built inline (`lang: 'xx'`, distinct strings for every field) rendered as `<RegionalPage content={XX_CONTENT} code="xx" />`, asserting every field lands in the same place as the Czech one: header name and href `/xx`, breadcrumb place, intro concatenation, join label/lead/rest, footer back text, toggle text `[ ${XX_CONTENT.toggle.labels.paper} ]` and `aria-label` `XX_CONTENT.toggle.names.paper`; and that `[data-member]` count is `MEMBERS.length` (the member list is shared, not per region). This passes against T023/T036 as built — it is the template's regression guard, and the two-entry homepage test (T027) is its counterpart
- [X] T039 [P] [US4] Extend `tests/unit/regions.test.ts`: `liveRegions()` returns exactly the entries with `status: 'live'` in list order; `getRegion('cs')?.page === CS_CONTENT`; `getRegion('xx')` and `getRegion('CS')` are `undefined` (case-sensitive, RI-1). Add to `tests/e2e/not-found.spec.ts`: `GET /CS` returns 404 (the segment is case-sensitive and `dynamicParams` is `false`). Run — the `/CS` case may already pass; keep it as the RI-4 guard

### Implementation for User Story 4

- [X] T040 [US4] Perform the SC-005 dry run: on a scratch branch add `{ code: 'xx', name: 'Example', description: 'Example, in Example', status: 'live', page: XX_CONTENT }` to `REGIONS` with a throwaway `lib/regions/xx.ts`; run `npm run build`, confirm `/xx` is listed as a static route and `/` shows two rows; confirm `git diff --stat` touches only the two `lib/` files; then discard the branch. Record the outcome as a line in `specs/002-regions-czech-page/quickstart.md` under V2
- [X] T041 [P] [US4] Add a section to `CLAUDE.md` under "Rules that are easy to violate accidentally" titled **Regions are data**: to add a region, append to `REGIONS` in `lib/regions.ts` and add `lib/regions/<code>.ts`; a `live` region must carry `page` (the type enforces it); never add a folder under `app/(regions)/`; the toggle labels and accessible names for a region live in its content record; the code is the URL segment and must be lowercase

**Checkpoint**: The template is proven by a second, throwaway region; adding a real one is data
only.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Documentation that must not drift from what shipped, the theme contract amendment,
and the full gate.

- [X] T042 [P] Apply `specs/002-regions-czech-page/contracts/theme-contract-amendment.md` to `specs/001-homepage-two-themes/contracts/theme-contract.md` in place: replace the C6 table and add the labels/names paragraph; replace the C5 body with the corrected text; update the C5 and C6 rows of its verification map and add the cross-page row. Leave a one-line note under the title: "Amended 2026-09-14 by feature 002 — C5 corrected, C6 localised."
- [X] T043 [P] Update `CLAUDE.md` "Rules that are easy to violate accidentally": add **Two root layouts share one shell** (`app/(home)` and `app/(regions)/[region]` each render `components/document-shell.tsx`; never add `<html>` anywhere else; navigating between them is a full page load by design), **The 404 is `app/global-not-found.tsx`** (behind `experimental.globalNotFound`; a top-level `not-found.tsx` would abort the build; re-check the 404 after any Next.js upgrade), **`design-sync` reads `design/site-tokens.css`** (the README table is gone; the test also asserts the README still names that file), and **The font loads `latin-ext`** (Czech diacritics; do not drop it). Update the "When a new handoff lands" paragraph to name `site-tokens.css` as what the test parses, and the `npm run typecheck` note that `next typegen` runs first
- [X] T044 [P] Update `README.md` (repo root) if it lists routes or the `app/` layout: add `/cs`, the route groups, and the `next typegen` step under setup
- [X] T045 Run `npx vitest run --coverage` and confirm thresholds hold: 80% overall, 100% on `lib/theme.ts`, `lib/theme-schema.ts`, `lib/theme-init.ts`; `lib/regions.ts` and `components/regional/regional-page.tsx` are covered by T007/T019/T038/T039
- [X] T046 Run `npm run build && node scripts/check-bundle-size.mjs` and record the per-route figures for `/` and `/cs` in `specs/002-regions-czech-page/quickstart.md` under V10; the `/cs` route addition must be within a few KB of the homepage's (SC-008)
- [X] T047 Run `npm run lighthouse` against the production build with the two URLs in `lighthouserc.json` and confirm Performance ≥ 90, Accessibility = 100, LCP ≤ 2.5s, CLS = 0 on both `/` and `/cs`
- [X] T048 Perform quickstart V8 (404 by hand in a production build, night and paper) and V11 (visual comparison at 924×540 against `design/screenshots/regional-cs-night.png` and `regional-cs-paper.png`, and the homepage regions section against the regions block of `design/Ensouled Site.dc.html`); note any deviation in `specs/002-regions-czech-page/quickstart.md` "Known incomplete at feature end"
- [X] T049 Run the full gate from CLAUDE.md — `npm run typecheck && npm run lint && npx vitest run --coverage && npm run test:e2e && node scripts/check-bundle-size.mjs && npm run lighthouse` — with zero warnings, then land the branch on `main` with `git merge --no-ff` per the solo-period workflow

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies. T002–T005 in parallel after T001.
- **Foundational (Phase 2)**: T006 is independent. T007–T010 (data model) are independent of
  T011–T018. T011 → T012 → T013. T014 independent. T015 → T016 → T017 → T018. **Blocks every
  user story.**
- **US1 (Phase 3)**: After Phase 2. T019–T021 in parallel, then T022 ∥ (T023 → T024) → T025.
- **US2 (Phase 4)**: After Phase 2; the row link target exists only after US1, so run its E2E
  navigation assertion after T025. T026–T028 in parallel, then T029 → T030 → T031 → T032.
- **US3 (Phase 5)**: After US1 (the toggle it localises is in the regional header). T033–T035 in
  parallel, then T036 → T037.
- **US4 (Phase 6)**: After US1 and US2 (it proves the template both render). T038, T039, T041 in
  parallel; T040 after them.
- **Polish (Phase 7)**: After all four stories. T042–T044 in parallel; T045–T049 in order.

### User Story Dependencies

- **US1 (P1)**: Foundational only. The MVP.
- **US2 (P2)**: Foundational; its live row links to US1's page, so the link-follow assertion needs
  US1 complete. The section itself renders without US1.
- **US3 (P3)**: US1 — it changes the props of the toggle US1 places in the header.
- **US4 (P4)**: US1 and US2 — it exercises both the row and the page with a second region.

### Within Each User Story

- Tests first, seen failing, then implementation. Where a test cannot fail (T038, parts of T039)
  the task says so and names what it guards.
- Data before components before routes.

### Parallel Opportunities

- Phase 1: T002, T003, T004, T005 together after T001.
- Phase 2: T006 ∥ T007 ∥ T008 ∥ T009 ∥ T011 ∥ T014 ∥ T015 at the start.
- Phase 3: T019 ∥ T020 ∥ T021, then T022 ∥ T023.
- Phase 4: T026 ∥ T027 ∥ T028.
- Phase 5: T033 ∥ T034 ∥ T035.
- Phase 6: T038 ∥ T039 ∥ T041.
- Phase 7: T042 ∥ T043 ∥ T044.

---

## Parallel Example: User Story 1

```bash
# Write the three failing tests together:
Task: "Component test for the regional template in tests/component/regional-page.test.tsx"
Task: "E2E content and navigation test in tests/e2e/regional-content.spec.ts"
Task: "E2E no-JS test in tests/e2e/regional-nojs.spec.ts"

# Then the stylesheet alongside the template:
Task: "Create components/regional/regional.module.css"
Task: "Create components/regional/regional-page.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 (Setup) and Phase 2 (Foundational) — the site is unchanged to a visitor but now has two
   root layouts, a branded 404, and a green design-sync test.
2. Phase 3 (US1) — `/cs` exists and is correct in Czech.
3. **Stop and validate**: quickstart V1, V4, V5, V6 on `/cs`.

### Incremental Delivery

1. Foundation → nothing visible changes; every existing test green.
2. US1 → the Czech page. Shareable by link.
3. US2 → the homepage lists and links it. The visitor journey is complete.
4. US3 → localised toggle and the cross-page proof.
5. US4 → the template proven with a throwaway second region; CLAUDE.md tells the next person how.
6. Polish → contract amendment, docs, budgets, visual check, full gate, merge.

### Notes

- `design/` is never edited. The handoff's `Oduševnělí.dc.html` link targets are design-tool
  artefacts; the real destination is `/cs`.
- `lib/tokens.ts` is never edited in this feature. If `design-sync` fails after T006 for a value,
  stop: that is a palette change, not a parser problem.
- The projects section stays "coming soon". The row rules return for regions only (contract D4a).
- Cross-shell links are plain `<a>`; `next/link` would prefetch a root layout it cannot reuse.
