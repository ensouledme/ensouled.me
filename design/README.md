# Handoff: ensouled community website

## Overview
Text-only community website for **ensouled** — a community connecting humanity with future and technology. Launch scope: a homepage (intro, projects index, join, footer) and one project subpage ("the commons") that serves as the template for all project subpages. The site is intentionally minimal and will grow into a multilevel site with many community projects.

## About the Design Files
The two `.dc.html` files in this bundle are **design references created in HTML** — prototypes showing intended look and behavior, not production code to copy directly. Recreate them in the target codebase's environment using its patterns. Stack advice is **advisory only** — the target repo's governance decides the stack. This handoff constrains rendered output (markup, tokens, copy, behavior), never technology choices.

## Fidelity
**High-fidelity.** Colors, typography, spacing, and copy are final. Recreate pixel-perfectly. All copy is final and must be used **verbatim**.

## Design Tokens
One font: **JetBrains Mono** (weights 300/400/500 + italic 400), Google Fonts. No other fonts, no images, no icons.

Two themes, toggled by the user, persisted in `localStorage` key `ensouled-theme` (values `night` | `paper`; default `night`). **Token values live in `site-tokens.css` — the single source of truth. Do not restate hex values elsewhere; reference `--theme-*` variables.** Roles: `--theme-bg` page background, `--theme-body` body text, `--theme-strong` brand name and emphasized sentences, `--theme-muted` section labels/descriptions/footer, `--theme-rule` 1px hairline separators, `--theme-link` links, `--theme-live` "live" status and online count.

Theme switch transition: `background 220ms cubic-bezier(0.2,0.7,0.2,1), color 220ms ...` on the page root.

Type scale: intro 17px, body/list 16px, page title (subpage h1) 32px weight 400 letter-spacing -0.01em, section labels 12px, footer 12px, theme toggle 12px. Line-height: 1.9 **only** on the prose paragraphs (homepage intro, join paragraph, subpage summary and /why and /take-part paragraphs) and 1.4 on the subpage h1. Everything else — project list rows, status rows, section labels, footer, header, theme toggle — inherits the browser default (normal, ~1.2). Do not set a global 1.9; it inflates row pitch and will not match the screenshots.

Spacing: content column `max-width: 680px`, centered, padding `48px 24px 64px`. Sections separated by `margin-bottom: 64px` and, from the join section down, a `border-top: 1px solid {rule}` with `padding-top: 40px` (footer: 24px). Project list rows: CSS grid, `gap: 14px`. No cards, no shadows, no border-radius anywhere.

## Screens / Views

### 1. Homepage (`Ensouled Site.dc.html`)
Top to bottom:
1. **Theme toggle** — right-aligned text button, 12px muted, label `[ paper ]` in night mode / `[ night ]` in paper mode. Underline on hover. Toggles theme + persists to localStorage.
2. **Intro** — 17px paragraph. Brand name "ensouled" in `strong` color, weight 500. Copy (verbatim): "**ensouled** is an open community contributing to a new era of humanity. Today's world is built by someone else, and it doesn't ask for our feedback. We are building one that does — a world shaped by your views, so it makes sense to you, yet one of shared understanding where people are united in their differences. Step by step, in the open. This site is text. It will grow."
3. **Projects** (`id="projects"`) — label `/ projects` (12px muted), then 4 rows, each `display:flex; justify-content:space-between; gap:16px`; left: project name + muted "— description", right: status in `live` color ("live") or muted ("soon").
   - "the commons — a place to meet, no feed, no algorithm" · live · name links to the subpage
   - "open tools — software we build and share" · live
   - "night school — learning from each other" · soon
   - "the archive — what we want to keep" · soon
4. **Regions** (`id="regions"`) — hairline-top section (`padding-top: 40px; margin-bottom: 64px`), label `/ regions`, then a list in the same row pattern as projects (grid, gap 14px, 16px): "**Oduševnělí** — Czechia, in Czech" · live · name links to the Czech page (`/cs` or equivalent route). Below the list, a 16px prose paragraph (line-height 1.9): "Want to start ensouled in your country or language? Write to Vlad." — "Vlad" is a mailto to vlad@kahoun.info. Structure so adding a region is adding content.
5. **Join** (`id="join"`) — label `/ join`; copy (verbatim): "**The change is possible.** There is no headquarters and no official account — ensouled is independent people talking to each other. Write to one of us and tell us how you think things should be." Then a member list (grid, gap 8px, 16px): each member is a name in `strong` color followed by a row of links (flex, gap 20px, wraps). Current members: **Vlad** — `vlad@kahoun.info` (mailto), "x" → https://x.com/vlad_kahoun, "linkedin" → https://www.linkedin.com/in/kahoun/. Member links use `link` color. Structure so adding a member is adding content.
6. **Footer** — flex space-between, baseline-aligned: "© 2026 ensouled" · "42 people online" in `live` color (count optional/configurable; hide if no real data). **No social links** — the community has no official accounts; personal contacts live in /join.

### 2. Project subpage (`Project - The Commons.dc.html`) — template for all project pages
1. **Header** — flex space-between, 12px: left "ensouled" (strong, weight 500, no underline, links home); right: "projects" (links home#projects), "join" (links home#join), theme toggle. `margin-bottom: 80px`.
2. **Breadcrumb + title** — `/ projects / the commons` (12px muted; "projects" is a link), h1 "the commons" (32px), then a 17px summary paragraph.
3. **Status list** — hairline-top section; grid `gap:12px`, 16px; rows of `muted 120px fixed-width label` + value: status/live, since/march 2026, people/…, stack/… (subpage body copy is placeholder — replace with real facts per project).
4. **/ why** — two 16px paragraphs, may contain inline links.
5. **/ take part** — emphasized lead sentence + mailto link to a member ("Write to Vlad" → vlad@kahoun.info).
6. **Footer** — "© 2026 ensouled" · "← back to home" link.

### 3. Regional page — Czechia (`Regional - Czechia.dc.html`) — template for all regional pages
Regional versions are separate pages under the same site, same tokens and layout, content in the local language. Root element carries `lang="cs"`. Layout mirrors the project subpage:
1. **Header** — flex space-between, 12px, `margin-bottom: 80px`: left "oduševnělí" (lowercase, strong, weight 500, no underline, links to this page); right: "ensouled" (links to homepage) and the theme toggle with Czech labels `[ papír ]` / `[ noc ]`. The toggle shares the same `localStorage` key.
2. **Breadcrumb + intro** — `/ regions / česko` (12px muted; "regions" links to homepage `#regions`), then a 17px paragraph (line-height 1.9), copy verbatim: "**Oduševnělí** jsou česká část otevřené komunity [ensouled], která přispívá k nové éře lidství. Pojďme začít v naší společnosti, organizacích a prostředí využívat nástroje, principy a technologie, které nás nerozdělují, ale spojují. Ukažme novou cestu k opravdovému světu a jako první vybudujme šťastnější a lépe spolupracující společnost založenou na osobní energii každého člověka, hlubším uvědomění a pochopení, která se stane inspirací pro ostatní země, společnosti a komunity." — "Oduševnělí" in strong color weight 500; "ensouled" is a link (link color) to the homepage.
3. **/ zapojte se** (`id="join"`) — hairline-top; copy verbatim: "**Změna je možná.** Nemáme jedno sídlo ani oficiální účet — jsme nezávislí lidé, kteří spolu mluví. Napište některému z nás a řekněte, jak by podle vás věci měly vypadat." Then the same member list as the homepage (Vlad — mailto, x, linkedin).
4. **Footer** — "© 2026 ensouled" · "← zpět na ensouled" (links to homepage).
No projects section on the regional page yet.

## Interactions & Behavior
- Theme toggle: swaps the token set, persists to `localStorage['ensouled-theme']`, read on load on every page (shared across pages). 220ms transition.
- Links: default underline, `text-decoration-thickness: 1px; text-underline-offset: 3px`; on hover thickness 2px. No color change on hover, no transforms.
- No other JS behavior. No animations beyond the theme transition.

## State Management
Single value: current theme. No data fetching. "42 people online" is static placeholder — wire to real presence data or remove.

## Voice rules for future copy
lowercase brand name "ensouled" always; sentence case; short plain sentences; no exclamation marks; no emoji; no marketing words (unleash, empower, journey, ecosystem…).

## Assets
None. Text only. JetBrains Mono from Google Fonts (or self-host for independence — fits the brand).

## Screenshots
`screenshots/` — homepage-night.png, homepage-paper.png, subpage-night.png, subpage-paper.png, regional-cs-night.png, regional-cs-paper.png (visual reference for both themes).

## Files
- `Ensouled Site.dc.html` — homepage design reference
- `Project - The Commons.dc.html` — project subpage design reference
- `Regional - Czechia.dc.html` — Czech regional page design reference (template for regional pages)

Both are self-contained HTML design files; open in a browser to inspect. Ignore the `support.js` script tag and `{{ token }}` placeholders — they belong to the design tool; the token values are in the table above.
