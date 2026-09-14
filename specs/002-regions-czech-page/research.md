# Phase 0 Research: regions section and the Czech regional page

**Feature**: `002-regions-czech-page` | **Date**: 2026-09-14

Every unknown from the plan's Technical Context, resolved. Numbering continues the style of
`specs/001-homepage-two-themes/research.md`; nothing there is repeated, and R-numbers here are
scoped to this feature.

Two facts were verified against the code rather than assumed, because they decide the shape of
the whole feature:

- The Next.js app loader (`node_modules/next/dist/build/webpack/loaders/next-app-loader/index.js`,
  line 766 onward) exits a production build when any page entry — including the synthetic
  `/_not-found` entry — has no root layout. With multiple root layouts and **no** custom
  `app/not-found.tsx`, it silently substitutes a bare default layout for the 404 instead. With
  `experimental.globalNotFound` on, it composes the 404 from `app/global-not-found.tsx`.
- `design/site-tokens.css` carries exactly the fourteen values in `lib/tokens.ts`, so the failing
  `design-sync` test is a parser-shape failure, not a palette change.

---

## R1 — Giving the Czech page its own `<html lang>`

**Decision**: Two root layouts via route groups. `app/(home)/layout.tsx` is the root layout for
`/`; `app/(regions)/[region]/layout.tsx` is the root layout for every regional page. Both render
the same `<DocumentShell lang=…>` server component, which owns everything the current
`app/layout.tsx` does — the font, the blocking boot script, the `<noscript>` rule — so the two
shells cannot drift. The regional layout reads its segment with `region()` from
`next/root-params`, resolves it to a `RegionalContent` record, and passes that record's `lang`.

**Rationale**: Clarification 1 fixed the language on the root element. In the App Router the
`<html>` element is rendered by a root layout and only a root layout, and a root layout receives no
information about which page is under it unless it sits below a dynamic segment. The two ways to
get a per-page `lang` are therefore (a) one root layout under `app/[lang]/`, which would move the
homepage to `/en`, or (b) multiple root layouts, which is what route groups exist for. (b) keeps
`/` and `/czechia` exactly as the handoff names them.

Cost, recorded honestly: navigating between the two groups is a full page load, not a client-side
transition. For this site that is the better behaviour — the boot script runs on every arrival, so
the pre-paint guarantee (theme contract C4) holds across pages by construction rather than by
React keeping an attribute alive. Cross-shell links are plain `<a>` elements for that reason;
`next/link` would prefetch a route tree it cannot reuse.

**As built (2026-09-14)**: the layout reads the segment from the typed `params` prop
(`LayoutProps<'/[region]'>`), not from `next/root-params`. With route groups, Next's type
generator strips the groups, resolves the home layout to `/`, and treats `/` as an ancestor of
every other layout — so `/[region]` is never recognised as a root layout and the `region()` getter
is emitted untyped, which fails the zero-warning lint gate. The runtime getter works; only its
type is missing. `params` is typed from `routes.d.ts`, which handles groups correctly, and both
consumers (layout and page) receive it directly, so nothing needed the getter's convenience.

**Alternatives considered**:
- *`lang="cs"` on a wrapper inside the shared English shell* — rejected by clarification 1.
- *`app/[lang]/` root layout with a rewrite from `/` to `/en`* — keeps one layout but makes the
  homepage a special case of a regional page, leaves `/en` reachable, and still needs the 404
  handling below. Rejected.
- *Setting `document.documentElement.lang` from a script* — fails with scripts disabled and
  is invisible to the static HTML. Rejected.

---

## R2 — The 404 and error pages once there are two root layouts

**Decision**: Enable `experimental.globalNotFound` in `next.config.ts`, delete `app/not-found.tsx`,
and add `app/global-not-found.tsx` rendering the same `<DocumentShell lang="en">` with the
existing "this page does not exist." copy. Move `app/error.tsx` into each route group
(`app/(home)/error.tsx`, `app/(regions)/[region]/error.tsx`) so every segment keeps an error
boundary inside a shell that carries the site's styles. `app/global-error.tsx` stays where it is
— it renders its own document by design.

**Rationale**: Verified in the loader source. A custom `app/not-found.tsx` with no top-level
layout aborts the build; leaving it out makes Next wrap the 404 in an unstyled default shell,
which would ship a page in the wrong typeface and colour. `global-not-found` is the mechanism the
Next.js docs name for precisely the multiple-root-layouts case. It is flagged experimental, so it
is listed in the plan's Complexity Tracking and the quickstart checks the 404 by hand.

An unknown region such as `/xx` never reaches the regional layout: `dynamicParams = false` with
`generateStaticParams` limited to live regions turns it into a 404 at the router, which the global
not-found page then renders (spec edge case "unknown region route").

**Alternatives considered**:
- *Accept Next's bare default 404* — ships an off-brand page and drops the theme. Rejected.
- *A `not-found.tsx` per route group* — handles `notFound()` calls within a group but not URLs
  that match no group at all, which is the common case. Rejected as incomplete.

---

## R3 — Regional pages as a template

**Decision**: One dynamic route, `app/(regions)/[region]/`, statically generated for every region
whose status is `live`. A region is an entry in `REGIONS` (`lib/regions.ts`); a live entry carries
a `page: RegionalContent` record holding every localised string the template renders
(`lib/regions/czechia.ts` for Czech). `generateStaticParams` maps the live entries to `{ region: code }`,
and `generateMetadata` reads title and description from the same record. Adding a region is one
new entry in `REGIONS` and one new content file — no file under `app/` or `components/` changes.

**Rationale**: FR-018 to FR-020 ask that the homepage list and the set of pages come from one
source, so that a live region always has a page. Making the page content a field of the live
variant of the `Region` union enforces that at the type level: a region cannot be `live` without
a `page`, and a `soon` region has nowhere to put one. The router derives the set of pages from the
same array the homepage renders, so the two cannot disagree.

**Alternatives considered**:
- *A static folder per region (`app/(regions)/cs/page.tsx`)* — adding a region means adding
  routing files, which the spec forbids (SC-005). Rejected.
- *A separate `lib/regional-pages.ts` registry keyed by code* — two lists that must be kept in
  step by discipline. Rejected in favour of one list with a discriminated union.

---

## R4 — Localised theme-toggle labels and accessible names

**Decision**: `ThemeToggle` gains two optional, serialisable props: `labels` (`{ paper, night }`
for the bracketed text) and `names` (`{ paper, night }` for `aria-label`). Both default to the
homepage's English values, so the homepage call site does not change. The regional template passes
the values from its content record — for Czech, `[ papír ]` / `[ noc ]` with accessible names
`papír` / `noc` per clarification 2. Everything else in the component — the external-store
subscription, the attribute handling, the storage write — is untouched.

**Rationale**: The toggle is the only client component, and functions cannot cross the
server–client boundary, so the labels have to be plain strings. Two small objects keep
`lib/theme.ts` dependency-free (CLAUDE.md) and keep copy out of the client bundle except for the
strings the page actually shows.

The accessible-name rule needs the theme contract amended: C6 currently says the name must convey
the action, and clarification 2 chose the theme name for regional pages. The amended C6 text is in
[contracts/theme-contract-amendment.md](./contracts/theme-contract-amendment.md); the component
test that asserts "not just the bracketed text" becomes a test of the default English names only.

**Alternatives considered**:
- *A `locale` prop with a lookup table inside the client component* — puts every language's
  strings into the client bundle for every page. Rejected.
- *Rendering the button on the server and hydrating only the handler* — the label depends on the
  live theme, which only the client knows after the boot script. Rejected.

---

## R5 — Where the toggle sits on each page

**Decision**: The toggle's right-aligned wrapper moves out of the client component and into the
homepage (`components/homepage/toggle-row.tsx`, a server component carrying
`data-region="theme-toggle"` and the 64px bottom margin). `ThemeToggle` renders only the
`<button>`. The regional header places that button inline after the "international" link.

**Rationale**: The homepage design puts the toggle on its own right-aligned row above the intro;
the regional design puts it inside the header row. The button is the same; only its container
differs. Moving the wrapper to the server side also shrinks the client component to exactly the
interactive element, which is what Principle II asks for. Existing E2E assertions on the
`data-region` order keep passing because the attribute moves with the wrapper.

---

## R6 — Re-pointing the design-sync test at `design/site-tokens.css`

**Decision**: `tests/unit/design-sync.test.ts` parses `design/site-tokens.css` instead of the
README table. The parser splits the file on `}` into rule blocks, classifies a block as `night`
when its selector list contains `[data-theme="night"]` and as `paper` when it contains
`[data-theme="paper"]`, and collects every `--theme-<name>: #rrggbb` declaration inside. All other
assertions — seven tokens per theme, byte-equal to `lib/tokens.ts`, text tokens ≥ 4.5:1 — stay as
they are. One assertion is added: `design/README.md` still names `site-tokens.css` as the single
source of truth, so a future export that moves the values again fails at the README check instead
of silently parsing an empty file.

**Rationale**: CLAUDE.md's rule for a new handoff — decide which side is right, update
`lib/tokens.ts` to match, never edit `design/`, never weaken the test. Here neither side is
wrong: the values agree and only the location changed. The test's own failure message says
"update the parser in this test to match, do not delete the check", which is what this does.

**Alternatives considered**:
- *Parse both sources and require both* — the README no longer has values to parse. Rejected.
- *Hand-copy the table back into the README* — editing `design/` is forbidden and a re-export
  would revert it within a day, as happened on 2026-08-24. Rejected.

---

## R7 — Verbatim-copy and voice checks for the new strings

**Decision**: The homepage's new strings (`/ regions` label, the row text, the invitation) join
`lib/content.ts` and are covered by the existing `content.test.ts` pattern. The Czech content
record gets its own unit test, `tests/unit/regions.test.ts`, which walks every string field of
every region's `page` record and asserts it appears in `design/README.md`, then applies the voice
rules to the concatenation. Structural assertions live beside them: codes are unique, lowercase,
and URL-safe; every live region has a page; the Czech record's `lang` is `cs`.

**Rationale**: FR-017, FR-029 and FR-030. Walking the record generically means the next region's
content is checked the day it is added, with no test edit.

The voice rule "ensouled is always lowercase" is implemented as "no `Ensouled` or `ENSOULED`
anywhere", which the Czech copy satisfies — `Oduševnělí` is a different word and is capitalised
where the design capitalises it. No exemption is needed (FR-030).

---

## R8 — Cross-page theme behaviour and its tests

**Decision**: No new mechanism. Both shells emit the same boot script from the same constant, both
toggles write the same key, and the CSS is global. A new E2E spec, `theme-cross-page.spec.ts`,
proves it: choose paper on `/`, load `/czechia` twenty times sampling the root background at the
earliest observable moment, then choose night on `/czechia` and repeat on `/`. The existing per-page
theme specs (`pre-paint`, `theme-switch`, `theme-persistence`, `theme-layout-stability`, `a11y`,
`csp`, `homepage-responsive`) are parameterised over a shared `tests/e2e/pages.ts` list of
`{ path, toggleName, title, description }` so every guarantee is asserted on both pages.

**Rationale**: SC-003 and SC-010 are stated per page pair. Parameterising is cheaper and more
honest than copying each spec, and adding a third page later is one more entry in the list.

One subtlety the tests must respect: the toggle locator on the Czech page cannot be
`getByRole('button', { name: /theme/i })` — its accessible name is `papír` or `noc`. The pages
list carries the per-page name matcher.

---

## R9 — Type generation for `next/root-params`

**Decision**: Add `next typegen` as a `pretypecheck` script so `npm run typecheck` works on a
clean checkout.

**Rationale**: The route types (`LayoutProps`, `PageProps`, `routes.d.ts`) are generated into
`.next/types` during `next dev`, `next build`, or `next typegen`. `tsc --noEmit` alone, on a fresh
clone, would fail to resolve them. The tsconfig already includes `.next/types/**/*.ts`. (Originally
written for the `next/root-params` getter; see R1 "as built" — the need is the same for `params`.)

---

## R10 — Budgets and gates for the second route

**Decision**: `lighthouserc.json` collects `/czechia` as well as `/`. `scripts/check-bundle-size.mjs`
checks every prerendered route HTML it finds under `.next/server/app/` (today `index.html` and
`czechia.html`) against the per-route budget, not just the homepage. `scripts/check-launch-ready.mjs`
is unchanged — the member links it guards still live in `lib/content.ts`.

**Rationale**: Principle VI's budgets are per critical-path route, and SC-008 restates them for
the Czech page. The regional page ships the same single client component as the homepage, so its
route addition should be within a few bytes of the homepage's; the check makes that a number.

---

## R11 — Verifying against the screenshots

**Decision**: Visual comparison stays manual, as in feature 001, with the quickstart naming the
viewport (924×540) and what each screenshot covers. The regional screenshots cover the header
through the second line of the join paragraph in both themes. The homepage screenshots do not
reach the regions section, so that section is checked against the design HTML's regions block and
the README text.

**Rationale**: A pixel-diff gate against JPEG references of a design-tool prototype would fail on
font rendering before it ever caught a real regression. The measurable parts — sizes, spacing,
colours, order, copy — are asserted by tests; the eye is for what is left.

---

## R12 — Czech diacritics and the font subset

**Decision**: `DocumentShell` loads JetBrains Mono with `subsets: ['latin', 'latin-ext']`. Today's
`app/layout.tsx` loads `latin` only.

**Rationale**: Verified against the Google Fonts data bundled with `next/font`: JetBrains Mono
offers a `latin-ext` subset, and Google's `latin` unicode-range covers Basic Latin and Latin-1
Supplement only. The Czech letters `ě š č ř ž ů` are Latin Extended-A (U+0100–U+017F), so with the
`latin` subset alone the browser would render them from a fallback face — exactly the spec's edge
case "no glyph in the Czech copy falls back to a different typeface", and a visible reflow risk
(001 FR-017). `á í é ý ú` are Latin-1 and already covered. Both shells load the same font
configuration so the homepage picks up `latin-ext` too, which changes nothing it renders.

One character is known to fall back on every page that uses it: the leftwards arrow `←` (U+2190)
in `← zpět na ensouled` is in neither subset's range. The design reference renders it the same
way, so the screenshots already show the fallback glyph; the E2E font assertion is scoped to the
intro paragraph for that reason.

**Alternatives considered**:
- *Self-host the full font file* — removes subsetting entirely but adds ~100KB per weight to the
  page and is out of proportion for six letters. Rejected.
- *Load `latin-ext` only on regional pages* — two font configurations to keep in step, and the
  homepage would render the Czech region name `Oduševnělí` with fallback glyphs. Rejected.

---

## Resolved unknowns summary

| Unknown | Resolution |
|---------|------------|
| Per-document `lang` for `/czechia` | Two root layouts via route groups sharing one `DocumentShell` (R1) |
| 404 and error pages with two root layouts | `experimental.globalNotFound` + `app/global-not-found.tsx`; `error.tsx` per group (R2) |
| Regional page as a template | `app/(regions)/[region]/` statically generated from `REGIONS`; content in a `RegionalContent` record (R3) |
| Czech toggle labels and names | Serialisable `labels` / `names` props on the client toggle; C6 amended (R4) |
| Toggle placement per page | Wrapper moves to the homepage; the button is inline in the regional header (R5) |
| Failing `design-sync` test | Parser re-pointed at `design/site-tokens.css`; README must still name it (R6) |
| Copy and voice checks for new strings | Generic walk of the content records against the README (R7) |
| Cross-page theme proof | `theme-cross-page.spec.ts` plus parameterised existing specs (R8) |
| `next/root-params` types on a clean checkout | `pretypecheck: next typegen` (R9) |
| Budgets for the second route | Lighthouse and bundle check cover every route (R10) |
| Screenshot verification | Manual, with the regions section checked against the design HTML (R11) |
| Czech diacritics in the font | `latin-ext` subset added to the shared font configuration (R12) |
