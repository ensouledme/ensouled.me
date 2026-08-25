# Contract: Homepage content and structure

**Feature**: `001-homepage-two-themes` | **Date**: 2026-08-23

The rendered DOM contract for `/`. Copy is frozen (FR-003) and asserted character for character
(SC-002), so this document is the reference the tests compare against — not a paraphrase of it.

Every string below is verbatim from `design/README.md`. **Do not** correct spacing, punctuation, or
capitalisation when implementing: the lowercase brand name and the em dashes are intentional.

---

## D1 — Document structure

```text
<html>                          ← data-theme per theme-contract C3, lang="en"
  <head>
    boot script                 ← theme-contract C4, first
    <noscript><style>           ← theme-contract C7
    font + stylesheets
  <body>
    <main>                      ← the single landmark; content column, max-width 680px
      theme toggle              ← right-aligned, first. Delivered by US2 — absent in the US1 MVP.
      intro                     ← <p>
      <section id="projects">
      <section id="join">
    <footer>
```

**Requirements**

- Exactly one `<main>` landmark, and one `<footer>`.
- `#projects` and `#join` IDs are required — they are the anchor targets future pages link back to.
- The visual `/ projects` and `/ join` labels are the sections' accessible headings. They must be
  real heading elements associated with their sections, not styled `<div>`s (FR-025), even though
  the page shows no `<h1>`-styled title.
- Source order equals visual order. No CSS reordering.
- No `<img>`, `<svg>`, icon font, or background image anywhere (FR-008).

---

## D2 — Theme toggle

Governed by [theme-contract.md](./theme-contract.md) C6. Renders first, right-aligned, 12px,
`muted`.

---

## D3 — Intro

A single `<p>`, 17px, line-height 1.9. The brand name is wrapped in an emphasis element rendered in
`strong` colour at weight 500; the rest is `body`.

> **ensouled** is an open community contributing to a new era of humanity. Today's world is built by someone else, and it doesn't ask for our feedback. We are building one that does — a world shaped by your views, so it makes sense to the people in it. Step by step, in the open. This site is text. It will grow.

Only the leading word `ensouled` is emphasised. Note `doesn't` (straight apostrophe) and the em
dash after `one that does`.

---

## D4 — Projects section

Label: `/ projects` — 12px, `muted`.

**Amended 2026-08-25 (FR-004).** One paragraph, no list:

> Projects are coming soon.

**Requirements**

- 16px in `muted`, at the browser's default line-height, directly under the label. No top margin.
- No project is named, described, or given a status.
- **The section contains no links** (FR-026).
- On narrow viewports the line wraps; it must never be truncated or ellipsised.

The withdrawn four-row table — still the copy of record in `design/README.md` D4, and what the
screenshots show — is kept in `data-model.md` for whenever the projects are ready. Its row layout
was `gap: 14px` between rows, `gap: 16px` within a row, names in `body`, descriptions in `muted`
after an em dash, and a `live`/`soon` status at the end of each row conveyed by text, not colour
alone.

---

## D5 — Join section

Label: `/ join` — 12px, `muted`. Separated from the section above by a 1px `rule` top border with
40px padding above.

Body paragraph, 16px, with the lead sentence emphasised in `strong` at weight 500:

> **The change is possible.** There is no headquarters and no official account — ensouled is independent people talking to each other. Write to one of us and tell us how you think things should be.

Then the member list — a grid at `gap: 8px`, 16px. Each member is a name in `strong`, followed by a
row of their links (`flex`, `gap: 20px`, wrapping) in the `link` colour.

| Member | Links |
|--------|-------|
| Vlad | `vlad@kahoun.info` (`mailto:`), `x` → https://x.com/vlad_kahoun, `linkedin` → https://www.linkedin.com/in/kahoun/ |

Structured so that adding a member is adding an entry to `MEMBERS` in `lib/content.ts` — no markup
change.

---

## D6 — Footer

Separated by a 1px `rule` top border with 24px padding above. 12px, `muted`. Laid out as a
space-between row, baseline-aligned, wrapping on narrow viewports.

| Position | Content |
|----------|---------|
| Start | `© 2026 ensouled` |
| End | *(nothing)* |

**Requirements**

- **No online-visitor count.** `design/README.md` shows "42 people online"; it is a placeholder
  with no data source, and rendering a fabricated number would misstate the community's size. The
  slot is omitted entirely (spec Assumptions, data-model CI-2).
- **No links in the footer at all.** The community has no official accounts; personal contacts live
  in the join section (FR-007).

---

## D7 — Type and spacing

| Element | Size | Notes |
|---------|------|-------|
| Intro | 17px | line-height 1.9 |
| Body, projects note | 16px | default line-height (~1.3); 1.9 is applied to the intro and join paragraphs only |
| Section labels | 12px | `muted` |
| Footer | 12px | `muted` |
| Theme toggle | 12px | `muted` |

| Property | Value |
|----------|-------|
| Font | JetBrains Mono — weights 300/400/500, italic 400. The only typeface. |
| Content column | `max-width: 680px`, centred |
| Column padding | `48px 24px 64px` |
| Section separation | `margin-bottom: 64px` |
| Section top rule | 1px `rule`, `padding-top: 40px` (footer: 24px) |
| Forbidden | Cards, shadows, border-radius, gradients — anywhere (FR-019) |

---

## D8 — Links

Applies to every link on the page.

| State | Style |
|-------|-------|
| Default | Underlined, `text-decoration-thickness: 1px`, `text-underline-offset: 3px`, `link` colour |
| Hover | `text-decoration-thickness: 2px`. **No** colour change, **no** transform, **no** movement |
| Focus | Visible focus indicator, keyboard-reachable (FR-022) |

---

## D9 — Responsive and zoom

- Readable with no horizontal scrolling from **320px** upward and at **200% zoom** (FR-023).
- The content column shrinks with the viewport; the 24px side padding is preserved.
- Project rows may wrap; the footer may wrap. Nothing else changes — there are no breakpoint-specific
  layouts, no hamburger, no hidden content.

---

## Verification map

| Section | Verified by |
|---------|-------------|
| D1 | `tests/e2e/homepage-content.spec.ts` (landmarks, order, IDs — toggle excluded until US2), `tests/e2e/theme-switch.spec.ts` (full five-region order, US2), `tests/e2e/a11y.spec.ts` |
| D3–D6 copy | `tests/e2e/homepage-content.spec.ts` compared against `lib/content.ts` (SC-002) |
| D4 statuses | `tests/e2e/homepage-content.spec.ts` |
| D6 omissions | `tests/e2e/homepage-content.spec.ts` asserts no "people online" text |
| D7 | Visual comparison against `design/screenshots/` for the region they cover |
| D8 | `tests/e2e/homepage-content.spec.ts` |
| D9 | `tests/e2e/homepage-responsive.spec.ts` at 320px and 200% zoom |
