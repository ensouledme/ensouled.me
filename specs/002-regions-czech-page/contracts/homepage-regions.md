# Contract: Homepage regions section (D4a)

**Feature**: `002-regions-czech-page` | **Date**: 2026-09-14

Amends [001 contracts/homepage-content.md](../../001-homepage-two-themes/contracts/homepage-content.md).
Everything there still holds; this document inserts one section between D4 (projects) and D5 (join)
and updates D1's structure. Copy is verbatim from `design/README.md` §Screens 1.4 and asserted
character for character.

---

## D1 (amended) — Document structure

```text
<html lang="en">                ← data-theme per theme-contract C3; rendered by app/(home)/layout.tsx via DocumentShell
  <head>
    boot script                 ← C4, first
    <noscript><style>           ← C7
    font + stylesheets
  <body>
    <main>                      ← single landmark; .column
      theme toggle row          ← data-region="theme-toggle" (server wrapper around the client button)
      intro                     ← data-region="intro"
      <section id="projects">   ← data-region="projects"
      <section id="regions">    ← data-region="regions"        NEW
      <section id="join">       ← data-region="join"
    <footer>                    ← data-region="site-footer"
```

**Requirements**

- Six regions in this source order (FR-001). `tests/e2e/theme-switch.spec.ts` asserts the full
  order including the toggle; `homepage-content.spec.ts` asserts the five content regions.
- `#regions` joins `#projects` and `#join` as a required anchor target — the Czech page links to
  it from two places (FR-010, FR-011).
- `/ regions` is a real heading element associated with its section, like the other labels.

---

## D4a — Regions section

Label: `/ regions` — 12px, `muted`, 20px below it. Separated from the projects section above by a
1px `rule` top border with 40px padding above; 64px margin below (same rhythm as D5).

### Rows

A grid, `gap: 14px`, 16px, 20px margin below. One row per entry in `REGIONS`, in list order. Each
row is `display: flex; justify-content: space-between; gap: 16px`:

| Position | Content | Colour |
|----------|---------|--------|
| Start | Region name, then ` — ` and the description | Name: `link` when live (it is a link), `body` when soon. Description: `muted` |
| End (`flex: none`) | The status word: `live` or `soon` | `live` token when live; `muted` when soon |

Current rows:

| # | Start | End |
|---|-------|-----|
| 1 | **Oduševnělí** — Czechia, in Czech | live |

**Requirements**

- A live region's name links to the region's address — its own origin root when it has one
  (`https://odusevneli.cz/`, as a `CrossSiteLink` carrying the theme, C11 — feature 003), else
  `/{code}`; the description is not inside the link.
- A soon region's name is plain text — no `<a>` (FR-003, spec edge case).
- Status is conveyed by the word itself, not colour alone (WCAG 1.4.1).
- Rows may wrap on narrow viewports; nothing is truncated or ellipsised.
- Adding a region is appending to `REGIONS` (data-model §1); no markup change. The component test
  renders the section with a two-entry list and expects two rows.

### Invitation

Directly below the rows, one `<p>`, 16px, line-height 1.9, no margin:

> Want to start ensouled in your country or language? Write to Vlad.

`Vlad` is `<a href="mailto:vlad@kahoun.info">`. The brand name is lowercase mid-sentence, as
written.

---

## D7 (amended) — Type and spacing additions

| Element | Size | Notes |
|---------|------|-------|
| Region rows | 16px | default line-height; grid gap 14px between rows, flex gap 16px within |
| Region description | 16px | `muted`, after an em dash with spaces either side |
| Region status | 16px | `live` or `muted`; `flex: none` so it never wraps away from the row end |
| Invitation | 16px | line-height 1.9 (prose) |

The `.row` / `.live` / `.soon` rules removed on 2026-08-25 return to `homepage.module.css` for
this section. They are the rules the projects list would need if it were ever restored; that
restoration remains a separate decision (CLAUDE.md) and this contract does not make it.

---

## Verification map

| Item | Verified by |
|------|-------------|
| D1 order and `#regions` anchor | `tests/e2e/homepage-content.spec.ts`, `tests/e2e/theme-switch.spec.ts` |
| Rows, statuses, link targets, invitation copy | `tests/component/homepage-regions.test.tsx`, `tests/e2e/homepage-content.spec.ts` |
| Adding a region is data only | `tests/component/homepage-regions.test.tsx` (renders with a two-entry list) |
| Copy verbatim | `tests/unit/content.test.ts` against `design/README.md` |
| Row link lands on the Czech page | `tests/e2e/regional-content.spec.ts` (SC-010) |
| Visual | Manual against `design/Ensouled Site.dc.html` regions block — the homepage screenshots do not reach this section |
