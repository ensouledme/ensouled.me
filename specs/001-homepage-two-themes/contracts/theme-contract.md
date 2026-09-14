# Contract: Theme

**Feature**: `001-homepage-two-themes` | **Date**: 2026-08-23

> Amended 2026-09-14 by feature 002 — C5 corrected, C6 localised. Every clause now applies to two
> pages, `/` and `/czechia`, each with its own root layout; see
> [002 contracts/theme-contract-amendment.md](../../002-regions-czech-page/contracts/theme-contract-amendment.md)
> for the change record. Amended again the same day by feature 003 — C11 added: the two pages now
> live on two origins, and the choice travels between them on the link; see
> [003 spec.md](../../003-czech-domain/spec.md).

This is the contract every future ensouled page must honour. It is deliberately written as a
cross-page contract rather than a homepage detail: the storage key is shared, so a second page that
resolves it differently would produce a visible inconsistency the moment a visitor navigates.

Three parties depend on it — the inline boot script, the CSS, and the React toggle — and they are
written in different languages and run at different times. The contract is what keeps them agreeing.

---

## C1 — Storage

| Item | Value |
|------|-------|
| Mechanism | `window.localStorage` |
| Key | `ensouled-theme` (exact, lowercase, hyphenated) |
| Valid values | `night`, `paper` — exact, lowercase |
| Absent | Treated as `night` |

**Consumers MUST NOT** write any other value under this key, write JSON, or namespace it further.
A future page adding, say, a font-size preference must use a different key.

---

## C2 — Resolution rule

```text
resolve(raw) = 'paper'  if raw === 'paper'
             = 'night'  otherwise
```

Total, case-sensitive, and never throws. Every implementation of this rule — the Zod-backed
`resolveTheme` and the dependency-free inline script — MUST agree on this table:

| Input | Result |
|-------|--------|
| `'paper'` | `paper` |
| `'night'` | `night` |
| `null` (key absent) | `night` |
| `''` | `night` |
| `'Paper'`, `'PAPER'` | `night` |
| `'dark'`, `'light'` | `night` |
| `' paper '` (whitespace) | `night` |
| `'{"theme":"paper"}'` | `night` |
| a non-string value | `night` |
| a throw on read | `night` |

Enforced by `tests/unit/theme-init.test.ts`, which runs both implementations over this table.

---

## C3 — Document attribute

| State | `<html>` markup |
|-------|-----------------|
| night | no `data-theme` attribute |
| paper | `data-theme="paper"` |

`data-theme="night"` MUST NOT be emitted. Night is the bare default so that a boot-script failure
degrades to the correct palette rather than to unstyled output.

This attribute is the single source of truth during a page view. Switching themes means setting or
removing it; nothing else changes.

---

## C4 — Boot script

| Requirement | Detail |
|-------------|--------|
| Placement | Inside `<head>`, before any stylesheet or content |
| Loading | Synchronous and blocking. **No** `async`, `defer`, or `type="module"` |
| Form | Inline. Not an external file. |
| Effect | Reads storage per C1, applies C2, sets C3 on `document.documentElement` |
| Failure | Wrapped in `try`/`catch`. A throw leaves the document in the night default. |
| Side effects | Sets one attribute. MUST NOT write storage, touch `<body>`, or read layout. |
| Source of truth | Exported as a single constant from `lib/theme-init.ts` |

The script MUST be small enough to inline without meaningfully delaying parse — a few hundred bytes.

---

## C5 — CSP

**Corrected 2026-09-14.** `script-src` is `'self' 'unsafe-inline'`; every other directive is
strict. The original text of this section required a hash of the boot script. That was superseded
on 2026-08-23 (tasks T050): Next.js emits its own content-dependent inline scripts on every page,
a hash cannot be expressed as static config, and per the CSP specification a hash *disables*
`'unsafe-inline'`, which would re-block them and silently stop hydration. A nonce would force
dynamic rendering. See `next.config.ts`, CLAUDE.md, and research R3 as amended.

The justification rests on no route rendering user input. Feature 002 added a second route that
renders none, so it holds. The first route that does must move to a nonce-based policy.

`tests/unit/theme-init.test.ts` still asserts the shipped SHA-256 matches the shipped script — the
constant is kept so a future nonce-or-hash policy has it — but no test expects the hash in the
header; `tests/e2e/csp.spec.ts` asserts the header shape that actually ships, on every page.

---

## C6 — Toggle control

**Amended 2026-09-14** for localised labels and names.

| Requirement | Detail |
|-------------|--------|
| Element | A real `<button>` — not a div, link, or checkbox |
| Label | `[ ${labels[next]} ]`, where `next` is the theme activating the button switches **to**. Default labels: `paper` / `night`. A regional page supplies its own from `RegionalContent.toggle.labels` — Czech: `papír` / `noc`. |
| Accessible name | `names[next]`. **Default (homepage)**: an action phrase — `switch to the paper theme` / `switch to the night theme`. **Regional pages**: the localised theme name itself, matching the visible label — Czech: `papír` / `noc` (002 clarification 2). |
| Semantics | The label names the theme it switches to |
| Keyboard | Focusable in document order; activates on Enter and Space; visible focus ring |
| On activate | Set C3 attribute, write C1 storage (failures swallowed), update own label |
| Placement | Homepage: first interactive element, right-aligned on its own row. Regional pages: inside the header, after the "international" link — the third focusable element. |
| Width | Reserved at the wider of the two labels (in `ch`, the face being monospace) with the text right-aligned, so a label change moves nothing (C9). A no-op where both labels are the same length. |

Activation MUST NOT navigate, submit, or change the URL. `labels` and `names` are plain string
pairs passed as props; the client component holds no locale table.

Rationale for the regional exception: the copy owner chose the bare theme name so that the
accessible name and the visible text agree exactly (WCAG 2.5.3 label-in-name is satisfied
trivially). The homepage keeps its action phrase because existing tests and the original contract
were written against it and there is no reason to churn it.

---

## C7 — No-JavaScript behaviour

With scripting disabled the page MUST render fully in night, and the toggle MUST NOT appear:

```html
<noscript><style>[data-theme-toggle]{display:none}</style></noscript>
```

An inert visible control violates the spec's edge case. `display: none` also removes it from the
accessibility tree.

---

## C8 — Transition

| Requirement | Detail |
|-------------|--------|
| Properties | `background-color` and `color` only |
| Duration / easing | 220ms `cubic-bezier(0.2, 0.7, 0.2, 1)` |
| Applied on | The page root |
| Reduced motion | Declared **only** inside `@media (prefers-reduced-motion: no-preference)` |
| Forbidden | Transitioning layout-affecting properties; any transform, scale, or fade of content |

---

## C9 — Invariants across themes

- **Layout is identical.** No token carries a size, spacing, radius, or font value. Switching
  themes MUST produce zero layout shift (CLS contribution of exactly 0).
- **`prefers-color-scheme` is not consulted.** Night is the default for a first-time visitor
  regardless of OS setting — a deliberate, recorded deviation (plan, Complexity Tracking #2).
- **No theme state reaches the server.** No cookie, no header, no query parameter.

---

## C10 — Token source of truth

`lib/tokens.ts` defines what ships. `design/` states intent but is read-only input, regenerated
wholesale by the exporter, so it cannot be edited to record a decision.
`tests/unit/design-sync.test.ts` asserts `design/site-tokens.css` and the code agree and that the
handoff's own values meet WCAG AA; `styles/tokens.css` is generated from `lib/tokens.ts`. A palette change therefore lands in
exactly one file, and any drift from the design source fails CI.

---

## C11 — Carrying the choice across origins

The international site (`ensouled.me`) and a region with its own domain (`odusevneli.cz`) share
no storage, so C1 alone cannot make a choice on one the first frame on the other. The link does:

| Requirement | Detail |
|-------------|--------|
| Carrier | The query parameter `theme`, value exactly `paper` or `night` (`lib/theme.ts` `THEME_QUERY_PARAM`) |
| Sender | Every link that leaves the origin is a `CrossSiteLink`, which writes `?theme=<current>` into `href` on pointer down, focus, and click, reading the C3 attribute. The static `href` is bare, so without scripting the link still works and the destination falls back to C1. |
| Receiver | The C4 boot script, before anything else it does: a valid parameter wins over storage, is written to storage (a throw is swallowed, C1 still applies for the view), and is removed from the URL with `history.replaceState`, keeping other parameters and the fragment. |
| Validation | The `(paper\|night)` alternation is the whole rule. Anything else is ignored and storage decides, exactly as C2. |
| Placement | Before the fragment: `https://ensouled.me/?theme=paper#regions` |
| Scope | Only links the site renders. A visitor arriving any other way gets that origin's C1 value or night. |

The boot script therefore has two inputs and one precedence: URL parameter, then storage, then
night. `tests/unit/theme-init.test.ts` runs it over both.

---

## Verification map

| Contract | Verified by |
|----------|-------------|
| C1, C2 | `tests/unit/theme.test.ts`, `tests/unit/theme-init.test.ts` |
| C3, C4 | `tests/e2e/pre-paint.spec.ts` |
| C5 | `tests/e2e/csp.spec.ts` on every page in `tests/e2e/pages.ts` (header present, strict directives, no `'unsafe-eval'`, no violations, theming works); `tests/unit/theme-init.test.ts` keeps the hash constant honest |
| C6 | `tests/component/theme-toggle.test.tsx` (default names convey the action; custom labels/names render as passed), `tests/e2e/theme-switch.spec.ts` and `tests/e2e/a11y.spec.ts` on every page with per-page name matchers |
| C7 | `tests/e2e/theme-nojs.spec.ts` (JS-disabled context) |
| C8 | `tests/e2e/theme-switch.spec.ts` (reduced-motion emulation) |
| C9 | `tests/e2e/theme-layout-stability.spec.ts`, Lighthouse CLS budget |
| C10 | `tests/unit/design-sync.test.ts`, `tests/unit/contrast.test.ts` |
| Cross-page | `tests/e2e/theme-cross-page.spec.ts` — a choice on either page is the first frame on the other, ×20 each way |
| C11 | `tests/unit/theme-init.test.ts` (parameter cases), `tests/unit/theme.test.ts` (`hrefWithTheme`), `tests/component/cross-site-link.test.tsx`, `tests/e2e/theme-cross-origin.spec.ts` on the real origins served locally |
