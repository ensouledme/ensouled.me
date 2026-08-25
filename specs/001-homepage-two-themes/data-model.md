# Phase 1 Data Model: ensouled homepage with night and paper themes

**Feature**: `001-homepage-two-themes` | **Date**: 2026-08-23

This feature has no database, no server-side state, and no network data. The "data model" is three
things: one persisted value, two frozen palettes, and the page's frozen copy. All three are
compile-time constants except the first.

---

## 1. Theme preference (the only mutable state)

The single piece of state in the entire feature.

| Property | Value |
|----------|-------|
| Identity | Per browser profile, per origin. Not tied to any user account. |
| Storage | `localStorage`, key `ensouled-theme` |
| Domain | `'night'` \| `'paper'` |
| Default | `'night'` — for absent, unreadable, or unrecognised values |
| Transmitted | Never. No server, no cookie, no analytics. |
| Lifetime | Until the visitor clears site data |

### Type and schema

```ts
// lib/theme.ts
export const THEME_STORAGE_KEY = 'ensouled-theme'
export const themeSchema = z.enum(['night', 'paper'])
export type Theme = z.infer<typeof themeSchema>      // 'night' | 'paper'
export const DEFAULT_THEME: Theme = 'night'
```

### Validation rules

| Rule | Behaviour |
|------|-----------|
| VR-1 | A value equal to `'night'` or `'paper'` resolves to itself. |
| VR-2 | Any other value — including `null`, `''`, `'dark'`, `'Paper'`, `'{"theme":"paper"}'`, or a non-string — resolves to `DEFAULT_THEME`. Case-sensitive: `'Paper'` is invalid, not paper. |
| VR-3 | A throw from reading storage resolves to `DEFAULT_THEME` and must not propagate. |
| VR-4 | A throw from writing storage is swallowed; the in-page theme change still applies for the current view. |
| VR-5 | Resolution is total — `resolveTheme` accepts `unknown` and never throws. |

Rules VR-2 and VR-5 make the resolver the validator that Principle I requires and Principle III
holds to 100% line coverage.

### State transitions

```text
                    ┌──────────────────────────────────────┐
                    │  page load                           │
                    │  read storage → resolveTheme(raw)    │
                    └──────────────┬───────────────────────┘
                                   │
              ┌────────────────────┴────────────────────┐
              ▼                                         ▼
        ┌───────────┐         toggle activated    ┌───────────┐
        │   night   │ ──────────────────────────► │   paper   │
        │ (default) │ ◄────────────────────────── │           │
        └───────────┘         toggle activated    └───────────┘
              │                                         │
              └──────────── write to storage ───────────┘
                            (failure is non-fatal, VR-4)
```

There are exactly two states and one event. No intermediate or loading state exists: the theme is
resolved synchronously before first paint (research R2), so the page is never in an "unknown theme"
state that could be observed.

### Representation at runtime

| Layer | Representation |
|-------|----------------|
| Storage | The raw string under `ensouled-theme` |
| Document | `data-theme` attribute on `<html>`. **Absent** means night; `data-theme="paper"` means paper. |
| CSS | Custom properties on `:root`, overridden by the `[data-theme='paper']` selector |
| React | `useState<Theme>` inside the toggle client component only |

The document attribute is the single source of truth during a page view. The toggle writes it and
writes storage; nothing else reads storage after the initial script.

> **Why "absent means night" rather than `data-theme="night"`**: it lets the night palette live on
> bare `:root` as the genuine default, so a failure of the inline script degrades to the correct
> default rather than to an unstyled page.

---

## 2. Theme palette (compile-time constant)

Two records of seven tokens. Defined once in TypeScript, consumed by the contrast test and used to
generate `styles/tokens.css`.

| Token | Purpose | night | paper |
|--------|---------|-------|-------|
| `bg` | Page background | `#0E0E12` | `#FFFFD8` |
| `body` | Body text | `#EDEDD2` | `#33332c` |
| `strong` | Brand name, emphasised sentences | `#FFFFD8` | `#16161A` |
| `muted` | Section labels, descriptions, footer | `#9a9aa4` | `#6f6f5c` † |
| `rule` | 1px hairline separators | `#26262e` | `#d9d9b4` |
| `link` | Links | `#98a8ff` | `#2A4BFF` |
| `live` | "live" status | `#00C39A` | `#00785d` † |

† Corrected for WCAG AA — see spec FR-024 and research R8. `design/README.md` adopted both
corrected values upstream on 2026-08-23, so every value in this table is now verbatim from the
design source.

### Invariants

- **PI-1**: Both palettes define all seven tokens. Missing tokens are a type error.
- **PI-2**: Every text token (`body`, `strong`, `muted`, `link`, `live`) measures ≥ 4.5:1 against
  its own palette's `bg`. Asserted in `tests/unit/contrast.test.ts`.
- **PI-3**: `rule` is exempt from PI-2 — it is a non-text separator, held to 3:1 instead.
- **PI-4**: The palettes differ only in colour. No token carries a size, spacing, or font value, so
  a theme switch cannot alter layout (FR-016).

---

## 3. Page content (compile-time constant)

All copy is frozen and verbatim from `design/README.md` (FR-003). It lives in `lib/content.ts` as
constants rather than inline JSX so that the E2E "copy matches character for character" assertion
(SC-002) has something to compare against, and so a typo cannot be introduced in one place and
missed in another.

### Projects note

**Amended 2026-08-25 (FR-004).** There is no longer a project entity. The projects section is a
single string, `PROJECTS_NOTE`, rendered as one `muted` paragraph under the `/ projects` heading:

| Field | Type | Notes |
|-------|------|-------|
| `PROJECTS_NOTE` | `string` | `'Projects are coming soon.'` — authored here, not taken from `design/README.md` |

The section contains no links (FR-026) and no `live`/`soon` status.

<details>
<summary>The withdrawn four-entry list, kept for whenever the projects are ready</summary>

| Field | Type | Notes |
|-------|------|-------|
| `name` | `string` | Lowercase, verbatim |
| `description` | `string` | Rendered after an em dash, in `muted` |
| `status` | `'live' \| 'soon'` | `live` renders in the `live` token; `soon` in `muted` |

| # | name | description | status |
|---|------|-------------|--------|
| 1 | the commons | a place to meet, no feed, no algorithm | live |
| 2 | open tools | software we build and share | live |
| 3 | night school | learning from each other | soon |
| 4 | the archive | what we want to keep | soon |

These are still the copy of record in `design/README.md` D4; restoring the list means restoring
this shape, not re-deciding it.

</details>

### Member

The community has no official accounts, so contact is a list of people.

| Field | Type | Notes |
|-------|------|-------|
| `name` | `string` | Rendered in the `strong` token |
| `links` | `MemberLink[]` | At least one; rendered in the `link` token |

| MemberLink | Type | Notes |
|------------|------|-------|
| `label` | `string` | The visible text — an address, or a lowercase platform name |
| `href` | `string` | `mailto:` or a real destination, never a bare platform homepage (FR-027) |

Adding a member is appending an entry; no markup changes.

### Content invariants

- **CI-1**: Every string is used exactly as written in `design/README.md`, including punctuation,
  em dashes, and the lowercase brand name.
- **CI-2**: No online-visitor count is rendered (spec Assumptions).
- **CI-3**: The copyright line reads `© 2026 ensouled`.
- **CI-4**: At least one member offers a `mailto:` address. The footer contains no links.

---

## Entity relationships

```text
Theme preference ──selects──► Theme palette ──supplies──► CSS custom properties
     (runtime,                  (2 constants)                 (all rendered colour)
   1 per browser)

Page content ──renders into──► Page regions ──coloured by──► CSS custom properties
 (constants)                    (5 regions)
```

Content and theme are fully orthogonal: no copy changes with the theme, and no colour depends on
content. This is what makes FR-016 (identical layout across themes) achievable by construction
rather than by careful matching.
