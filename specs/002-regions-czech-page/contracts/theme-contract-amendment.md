# Amendment: Theme contract C5 and C6

**Feature**: `002-regions-czech-page` | **Date**: 2026-09-14

Amends [001 contracts/theme-contract.md](../../001-homepage-two-themes/contracts/theme-contract.md),
which is the cross-page contract every ensouled page honours. The tasks phase applies this text to
that file in place; this document is the change record. C1–C4 and C7–C10 are unchanged and now
apply to two pages.

---

## C6 — Toggle control (amended)

Replace the table with:

| Requirement | Detail |
|-------------|--------|
| Element | A real `<button>` — not a div, link, or checkbox |
| Label | `[ ${labels[next]} ]`, where `next` is the theme activating the button switches **to**. Default labels: `paper` / `night`. A regional page supplies its own from `RegionalContent.toggle.labels` — Czech: `papír` / `noc`. |
| Accessible name | `names[next]`. **Default (homepage)**: an action phrase — `switch to the paper theme` / `switch to the night theme`. **Regional pages**: the localised theme name itself, matching the visible label — Czech: `papír` / `noc` (clarification 2, 2026-09-14). |
| Semantics | The label names the theme it switches to |
| Keyboard | Focusable in document order; activates on Enter and Space; visible focus ring |
| On activate | Set C3 attribute, write C1 storage (failures swallowed), update own label |
| Placement | Homepage: first interactive element, right-aligned on its own row. Regional pages: inside the header, after the "international" link — the third focusable element. |

Activation MUST NOT navigate, submit, or change the URL. `labels` and `names` are plain string
pairs passed as props; the client component holds no locale table.

Rationale for the regional exception: the copy owner chose the bare theme name so that the
accessible name and the visible text agree exactly (WCAG 2.5.3 label-in-name is satisfied
trivially). The homepage keeps its action phrase because existing tests and the original contract
were written against it and there is no reason to churn it.

---

## C5 — CSP (corrected)

Replace the section body with:

`script-src` is `'self' 'unsafe-inline'`; every other directive is strict. The original C5 text
required a hash of the boot script. That was superseded on 2026-08-23 (001 tasks T050): Next.js
emits its own content-dependent inline scripts on every page, a hash cannot be expressed as static
config, and per the CSP specification a hash *disables* `'unsafe-inline'`, which would re-block
them and silently stop hydration. A nonce would force dynamic rendering. See `next.config.ts`,
CLAUDE.md, and 001 research R3 as amended.

The justification rests on no route rendering user input. This feature adds a second route that
renders none, so it holds. The first route that does must move to a nonce-based policy.

`tests/unit/theme-init.test.ts` still asserts the shipped SHA-256 matches the shipped script — the
constant is kept so a future nonce-or-hash policy has it — but no test expects the hash in the
header; `tests/e2e/csp.spec.ts` asserts the header shape that actually ships, on both pages.

---

## Verification map (amended rows)

| Contract | Verified by |
|----------|-------------|
| C5 | `tests/e2e/csp.spec.ts` on `/` and `/czechia` (header present, strict directives, no `'unsafe-eval'`, no violations, theming works) |
| C6 | `tests/component/theme-toggle.test.tsx` (default names convey the action; custom labels/names render as passed), `tests/e2e/theme-switch.spec.ts` and `tests/e2e/a11y.spec.ts` parameterised over both pages with per-page name matchers |
| C1–C4, C7–C10 | Unchanged files, now parameterised over both pages via `tests/e2e/pages.ts`; plus `tests/e2e/theme-cross-page.spec.ts` for the choice carrying between pages |
