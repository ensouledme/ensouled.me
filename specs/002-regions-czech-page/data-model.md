# Phase 1 Data Model: regions section and the Czech regional page

**Feature**: `002-regions-czech-page` | **Date**: 2026-09-14

Still no database, no server-side state, no network data. This feature adds two compile-time
structures — the region list and the per-region page content — and a handful of homepage strings.
The theme preference and the palettes are unchanged from
[001 data-model.md](../001-homepage-two-themes/data-model.md) and are not restated here; the only
change to their behaviour is that two pages now read the same preference.

---

## 1. Region (compile-time constant, `lib/regions.ts`)

A regional community listed on the homepage. A discriminated union on `status`, so that a live
region cannot exist without page content and a coming-soon region cannot carry any.

| Field | Type | Notes |
|-------|------|-------|
| `code` | `string` | The URL segment: `/${code}`. Lowercase ASCII letters and hyphens only; unique across the list. Named for the place, not the language: the Czech region's code is `czechia` (amended 2026-09-14; was `cs`). |
| `name` | `string` | Rendered as the row's leading text. Follows the design's capitalisation (`Oduševnělí`). |
| `description` | `string` | Rendered after an em dash in `muted`. |
| `status` | `'live' \| 'soon'` | Discriminant. |
| `page` | `RegionalContent` | **Live only.** The full content of the region's page (§2). |

```ts
// lib/regions.ts — shape only; values in the table below
export type Region =
  | { readonly code: string; readonly name: string; readonly description: string;
      readonly status: 'live'; readonly page: RegionalContent }
  | { readonly code: string; readonly name: string; readonly description: string;
      readonly status: 'soon' }

export const REGIONS: readonly Region[]
export function liveRegions(): ReadonlyArray<Extract<Region, { status: 'live' }>>
export function getRegion(code: string): Extract<Region, { status: 'live' }> | undefined
```

### Current entries

| # | code | name | description | status | page |
|---|------|------|-------------|--------|------|
| 1 | `czechia` | Oduševnělí | Czechia, in Czech | live | `lib/regions/czechia.ts` |

Order in the list is render order on the homepage (FR-002).

### Invariants

- **RI-1**: `code` values are unique, non-empty, lowercase, and match `/^[a-z][a-z-]*$/`.
- **RI-2**: A region with `status: 'live'` has a `page`; a region with `status: 'soon'` has none.
  Enforced by the type; re-asserted at runtime in `tests/unit/regions.test.ts` so a cast cannot
  sneak past.
- **RI-3**: `page.lang` is a BCP 47 primary language subtag (`/^[a-z]{2,3}$/`). For `czechia` it
  is `cs`. The code and the language are independent: the code names the place, the language
  names the tongue (spec Assumptions on the route scheme).
- **RI-4**: The set of statically generated regional routes equals `liveRegions().map(r => r.code)`,
  and `dynamicParams` is `false`, so no other value of the segment reaches a component. This is
  the feature's only external input and it is validated at the router.
- **RI-5**: The homepage row for a live region links to `/${code}`; a soon region's name is not a
  link (FR-003).

---

## 2. RegionalContent (compile-time constant, one file per region under `lib/regions/`)

Every localised string the regional template renders, plus the document language. Nothing in
here is shared with another region; the member list is deliberately *not* a field (§4).

| Field | Type | Renders in | Czech value (verbatim from `design/README.md` §3) |
|-------|------|------------|----------------------------------------------------|
| `lang` | `string` | `<html lang>` | `cs` |
| `title` | `string` | `<title>` | `oduševnělí` *(authored, approved)* |
| `description` | `string` | `<meta name="description">` | `česká část otevřené komunity ensouled, která přispívá k nové éře lidství.` *(authored, approved)* |
| `header.name` | `string` | Header, left, links to `/${code}` | `oduševnělí` |
| `header.international` | `string` | Header, right, links to the homepage top | `ensouled` *(departs from the handoff's `international` and its `#regions` target — spec FR-010, 2026-09-14)* |
| `breadcrumb.regions` | `string` | Breadcrumb link to `/#regions` | `regions` |
| `breadcrumb.place` | `string` | Breadcrumb trailing text | `česko` |
| `intro.name` | `string` | Emphasised, weight 500 | `Oduševnělí` |
| `intro.beforeLink` | `string` | Body text | ` jsou česká část otevřené komunity ` |
| `intro.link` | `string` | Link to `/` | `ensouled` |
| `intro.afterLink` | `string` | Body text | `, která přispívá k nové éře lidství. Dnešní svět staví někdo jiný a na náš názor se neptá. Stavíme takový, který se ptá — svět podle vašich představ, aby dával smysl lidem, kteří v něm žijí. Krok za krokem, otevřeně.` |
| `join.label` | `string` | Section heading | `/ zapojte se` |
| `join.lead` | `string` | Emphasised (colour only) | `Změna je možná.` |
| `join.rest` | `string` | Body text | ` Nemáme centrálu ani oficiální účet — jsme nezávislí lidé, kteří spolu mluví. Napište některému z nás a řekněte, jak by podle vás věci měly vypadat.` |
| `footer.back` | `string` | Footer link to `/` | `← zpět na ensouled` |
| `toggle.labels.paper` | `string` | Toggle text while night is active: `[ papír ]` | `papír` |
| `toggle.labels.night` | `string` | Toggle text while paper is active: `[ noc ]` | `noc` |
| `toggle.names.paper` | `string` | Toggle `aria-label` while night is active | `papír` *(authored, approved — clarification 2)* |
| `toggle.names.night` | `string` | Toggle `aria-label` while paper is active | `noc` *(authored, approved — clarification 2)* |

```ts
// lib/regional-content.ts
export interface RegionalContent {
  readonly lang: string
  readonly title: string
  readonly description: string
  readonly header: { readonly name: string; readonly international: string }
  readonly breadcrumb: { readonly regions: string; readonly place: string }
  readonly intro: { readonly name: string; readonly beforeLink: string; readonly link: string; readonly afterLink: string }
  readonly join: { readonly label: string; readonly lead: string; readonly rest: string }
  readonly footer: { readonly back: string }
  readonly toggle: {
    readonly labels: { readonly paper: string; readonly night: string }
    readonly names: { readonly paper: string; readonly night: string }
  }
}
```

The intro and join strings are split at their emphasis and link boundaries, exactly as
`lib/content.ts` splits the homepage intro into `brand` + `rest`. Concatenated in order they
reproduce the README sentence character for character, which is what the E2E copy assertion
checks.

### Content invariants

- **RC-1**: Every string field except `title`, `description`, `toggle.names.*` appears verbatim in
  `design/README.md` (FR-017, FR-029). The three exceptions are authored and were approved on
  2026-09-14. `header.international` is `ensouled`, a deliberate departure from the handoff's
  `international` (FR-010); the word itself is in the README, so the check passes, and the
  departure is recorded in the content file and CLAUDE.md rather than exempted.
- **RC-2**: The concatenation of all fields contains no `Ensouled`/`ENSOULED`, no `!`, no emoji,
  and no marketing word (FR-030, Principle V.4).
- **RC-3**: `intro.link` is the lowercase brand name `ensouled`; `footer.back` and
  `header.international` link to the homepage; `breadcrumb.regions` and `header.international`
  link to `/#regions` (FR-010, FR-011, FR-012, FR-014).
- **RC-4**: `toggle.labels` and `toggle.names` are non-empty; the rendered toggle text is
  `[ ${label} ]` (FR-015).

---

## 3. Homepage additions (`lib/content.ts`)

| Constant | Value | Notes |
|----------|-------|-------|
| `LABELS.regions` | `/ regions` | Section heading, 12px `muted` |
| `REGIONS_INVITE.before` | `Want to start ensouled in your country or language? Write to ` | 16px, line-height 1.9 |
| `REGIONS_INVITE.link` | `Vlad` | `mailto:vlad@kahoun.info` |
| `REGIONS_INVITE.after` | `.` | |

All three verbatim from `design/README.md` §Screens 1.4 and checked by `content.test.ts` (CI-1).
`INTRO`, `PROJECTS_NOTE`, `JOIN`, `COPYRIGHT`, `MEMBERS` are unchanged (FR-006).

---

## 4. Member (unchanged, now shared)

`MEMBERS` in `lib/content.ts` keeps its shape from 001. It is rendered by one component,
`components/member-list.tsx`, used by the homepage join section and by every regional page's join
section, so the lists cannot differ (FR-013, User Story 4 scenario 3). It is intentionally not a
field of `RegionalContent`: members belong to the community, not to a region.

---

## Entity relationships

```text
REGIONS ──renders as──► homepage /regions rows           (one row per entry, in order)
   │
   ├─ live entry ──carries──► RegionalContent ──renders as──► /{code} page
   │                                │
   │                                └─ lang ──sets──► <html lang>, and title/description ──► <head>
   │
   └─ liveRegions() ──feeds──► generateStaticParams (the only routes that exist)

MEMBERS ──renders via──► <MemberList /> ──appears in──► homepage join  AND  every regional join

Theme preference (unchanged) ──read by──► both DocumentShells' boot script, before first paint
```

Content and theme remain orthogonal, as in 001: no colour depends on region or language, and no
string depends on theme except the toggle's own label, which is a pure function of the live theme
and the region's `toggle` strings.
