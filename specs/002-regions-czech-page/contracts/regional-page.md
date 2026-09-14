# Contract: Regional page template

**Feature**: `002-regions-czech-page` | **Date**: 2026-09-14

The rendered DOM contract for every regional page, instantiated today by `/czechia`. Values shown are
the Czech ones from `lib/regions/czechia.ts` (data-model §2), all verbatim from `design/README.md`
§Screens 3 except the three authored strings marked †. A second region satisfies this contract by
supplying its own `RegionalContent`; nothing structural changes.

Layout mirrors the project-subpage template (`design/README.md` §Screens 2): header, then content,
hairline-topped sections, hairline-topped footer, in the same 680px column.

---

## E1 — Document structure

```text
<html lang="cs">                ← content.lang; data-theme per theme-contract C3;
  <head>                          rendered by app/(regions)/[region]/layout.tsx via DocumentShell
    boot script                 ← C4, first — the same constant the homepage emits
    <noscript><style>           ← C7
    <title>oduševnělí</title>   ← content.title †
    <meta name="description">   ← content.description †
    font + stylesheets
  <body>
    <main>                      ← single landmark; .column
      <header>                  ← data-region="regional-header"
      breadcrumb + intro        ← data-region="regional-intro"
      <section id="join">       ← data-region="regional-join"
    <footer>                    ← data-region="regional-footer"
```

**Requirements**

- Exactly one `<main>`, one `<header>`, one `<footer>`. No `<section id="projects">` — there is
  no projects section on regional pages (FR-009).
- `lang` on `<html>` equals `content.lang` (FR-008, clarification 1).
- Source order equals visual order. No images, svg, icons (spec FR-026 via 001 FR-008).
- The document is statically rendered; the route exists only for codes returned by
  `generateStaticParams` (data-model RI-4).

---

## E2 — Header

`<header>`: `display: flex; justify-content: space-between; align-items: baseline; gap: 16px;
flex-wrap: wrap; margin-bottom: 80px; font-size: 12px`.

| Position | Element | Text | Style | Target |
|----------|---------|------|-------|--------|
| Start | `<a>` | `oduševnělí` | `strong` colour, weight 500, **no underline** (the one link exempt from D8) | The page's own address: its origin root when it has one (`https://odusevneli.cz/`), else `/{code}` — feature 003 |
| End, first | `CrossSiteLink` | `ensouled` — the handoff says `international`; amended 2026-09-14, spec FR-010 | `muted` colour, underlined per D8 | `https://ensouled.me/` — the homepage top, like the footer; the handoff's `#regions` target is kept by the breadcrumb only (amended 2026-09-14). Carries the theme (C11). |
| End, second | the theme toggle `<button>` | `[ papír ]` / `[ noc ]` | per theme-contract C6 as amended | — |

The end group is `display: flex; gap: 20px; align-items: baseline`.

**Requirements**

- The header name is the first focusable element on the page; the toggle is the third (FR-026,
  keyboard pass).
- The toggle's accessible name is `papír` while night is active and `noc` while paper is active
  (FR-015, clarification 2, C6 amended).
- With scripts disabled the toggle is absent (C7); the header then holds two links.

---

## E3 — Breadcrumb

12px, `muted`, 20px below it: `/ regions / česko`.

- `regions` is a `CrossSiteLink` to `https://ensouled.me/#regions` in `muted` colour, underlined per D8 (feature 003).
- The slashes and `česko` are plain text.
- Not a navigation landmark and not a heading; a single line of text.

---

## E4 — Intro

One `<p>`, 17px, line-height 1.9, 64px margin below (together with E3 in the intro region):

> **Oduševnělí** jsou česká část otevřené komunity [ensouled], která přispívá k nové éře lidství. Dnešní svět staví někdo jiný a na náš názor se neptá. Stavíme takový, který se ptá — svět podle vašich představ, aby dával smysl lidem, kteří v něm žijí. Krok za krokem, otevřeně.

- `Oduševnělí` is wrapped in an element with `strong` colour and weight 500 — the same treatment
  as the homepage brand name (`.strong.brand`).
- `ensouled` is a `CrossSiteLink` to `https://ensouled.me/` in `link` colour (feature 003).
- Rendered text equals `intro.name + intro.beforeLink + intro.link + intro.afterLink` character for
  character.

---

## E5 — Join section

`<section id="join">`, 1px `rule` top border, 40px padding above, 96px margin below.

Label: `/ zapojte se` — 12px `muted` heading, 20px below.

Paragraph, 16px, line-height 1.9, 20px margin below, lead in `strong` colour (colour only, no
weight — as the homepage join):

> **Změna je možná.** Nemáme centrálu ani oficiální účet — jsme nezávislí lidé, kteří spolu mluví. Napište některému z nás a řekněte, jak by podle vás věci měly vypadat.

Then `<MemberList />` — the identical component and data the homepage renders (001 D5): grid
`gap: 8px`, 16px; each member a `strong` name and a wrapping row of `link`-coloured links at
`gap: 20px`.

**Requirements**

- The member rows carry `data-member` / `data-member-name` exactly as on the homepage so the same
  assertions apply.
- At least one member link is `mailto:` (001 CI-4).

---

## E6 — Footer

`<footer>`: 1px `rule` top border, 24px padding above, 12px `muted`, `display: flex;
justify-content: space-between; gap: 16px; flex-wrap: wrap`.

| Position | Content | Target |
|----------|---------|--------|
| Start | `© 2026 ensouled` | — |
| End | `CrossSiteLink` `← zpět na ensouled`, `muted` colour, underlined per D8 | `https://ensouled.me/` (feature 003) |

No online-visitor count (FR-014, 001 CI-2).

---

## E7 — Metadata †

| Field | Czech value |
|-------|-------------|
| `<title>` | `oduševnělí` |
| `<meta name="description">` | `česká část otevřené komunity ensouled, která přispívá k nové éře lidství.` |

No `hreflang` alternates — the regional page is not a translation of the homepage (spec
Assumptions). Since feature 003 the page declares its own origin root as canonical
(`https://odusevneli.cz/`), because the same page is also reachable on the international host.

---

## E8 — Type, spacing, and links

Identical to 001 D7–D9 with these template-specific values:

| Element | Size | Notes |
|---------|------|-------|
| Header | 12px | default line-height; 80px margin below |
| Breadcrumb | 12px | `muted`; 20px margin below |
| Intro | 17px | line-height 1.9 |
| Join paragraph | 16px | line-height 1.9 |
| Member list | 16px | default line-height |
| Footer | 12px | `muted` |

Links follow D8 everywhere except the header name (E2). Colour of header, breadcrumb, and footer
links is `muted`, per the design file; the intro's `ensouled` and member links are `link`.

Responsive: no horizontal scrolling from 320px and at 200% zoom; the header and footer wrap;
Czech diacritics render in JetBrains Mono: the shared `DocumentShell` loads the `latin-ext` subset
as well as `latin`, because `ě š č ř ž ů` are Latin Extended-A and outside the `latin` range
(research R12). The E2E test asserts no fallback face is used for the intro. The `←` in the footer
link is outside both subsets and renders from the fallback face, as it does in the design reference.

---

## Verification map

| Section | Verified by |
|---------|-------------|
| E1 structure, `lang`, no projects section | `tests/e2e/regional-content.spec.ts`, `tests/component/regional-page.test.tsx` |
| E2 header links, toggle name and labels | `tests/e2e/regional-content.spec.ts`, `tests/e2e/theme-switch.spec.ts` (parameterised), `tests/component/theme-toggle.test.tsx` |
| E3–E6 copy character for character | `tests/e2e/regional-content.spec.ts` against `lib/regions/czechia.ts`; `tests/unit/regions.test.ts` against `design/README.md` |
| E5 member list parity with the homepage | `tests/component/regional-page.test.tsx` (same `MEMBERS`), `tests/e2e/regional-content.spec.ts` |
| E7 metadata | `tests/e2e/a11y.spec.ts` (parameterised) |
| E8 responsive, font | `tests/e2e/homepage-responsive.spec.ts` (parameterised), `tests/e2e/regional-content.spec.ts` |
| Links land on `/#regions` and `/` | `tests/e2e/regional-content.spec.ts` (SC-010) |
| No-JS | `tests/e2e/regional-nojs.spec.ts` |
| Visual | Manual against `design/screenshots/regional-cs-{night,paper}.png` at 924×540 |
