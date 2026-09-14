# Using this handoff with Spec Kit

## Repo setup (once, before /constitution)
Unzip this package into the repo as `design/`:
- `design/README.md`, `design/*.dc.html`, `design/screenshots/` — the page-level source of truth (this handoff).
- `design/design-system/` — the ensouled design system (README.md, SKILL.md, colors_and_type.css, assets/), the visual source of truth. Optionally also register `design/design-system/` as a Claude Code skill so it loads automatically for UI work.

## /constitution — add these principles
- Visual style is governed by `design/design-system/` (ensouled design system). No colors, fonts, spacing, radii, or components outside it. Read `design/design-system/SKILL.md` before any UI work.
- Page designs are governed by `design/README.md`. Recreate high-fidelity; all copy is final and used verbatim.
- Copy voice follows the design system's content rules (lowercase "ensouled", sentence case, no exclamation marks, no emoji, no marketing words). New copy must pass these rules.
- Text-only site: no images, no icons, no CSS frameworks, no heavy client JS. The only client state is the theme toggle (localStorage key `ensouled-theme`).

## /specify — seed the spec from the handoff
Point it at the artifacts instead of re-describing them:
> Build the ensouled community website specified in `design/README.md` (two pages: homepage + project subpage template; two themes; screenshots in `design/screenshots/` are the acceptance reference). Static-first stack.

## /plan — constraints worth stating
- Themes implemented from `design/site-tokens.css` (the single source of truth for theme tokens — import or copy it verbatim); `night` default, persisted, applied before first paint (no flash).
- Project subpage is a template: adding a project = adding content, not markup.
- JetBrains Mono self-hosted or from Google Fonts; no other fonts on these pages.

## Acceptance
Compare rendered pages against `design/screenshots/` in both themes. Copy diffs against README are failures.

## Editability contract
This bundle is replaced wholesale on each export — treat every file in `design/` as **read-only** downstream. Nothing in it is safe to edit locally. Corrections flow back to the designer, who fixes them at source and re-exports. If the implementation must diverge (e.g. an accessibility gate), record the divergence in the repo outside `design/` and report it upstream.

## On updates
When a new handoff or design-system version is dropped into `design/`, run a reconcile task: diff against the current implementation and apply only what changed.
