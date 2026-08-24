# Contract: Theme

**Feature**: `001-homepage-two-themes` | **Date**: 2026-08-23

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

Because C4 requires an inline script, the Content-Security-Policy MUST admit it by **hash**:

```text
script-src 'self' 'sha256-<base64 digest of the exact inline script text>'
```

- The digest MUST be derived programmatically from the same constant the page emits, never
  transcribed by hand.
- A nonce MUST NOT be used: nonces require per-request generation, which forces dynamic rendering
  and breaks the static-render requirement (research R3).
- The `<noscript>` style block of C7 needs the equivalent `style-src` hash.
- `tests/unit/theme-init.test.ts` MUST assert the shipped hash matches the shipped script. A
  mismatch breaks theming in production only — never locally — so it must fail in CI instead.

---

## C6 — Toggle control

| Requirement | Detail |
|-------------|--------|
| Element | A real `<button>` — not a div, link, or checkbox |
| Label (night active) | `[ paper ]` |
| Label (paper active) | `[ night ]` |
| Semantics | The label names the theme it switches **to** |
| Accessible name | Must convey the action, not just the bracketed text |
| Keyboard | Focusable in document order; activates on Enter and Space; visible focus ring |
| On activate | Set C3 attribute, write C1 storage (failures swallowed), update own label |
| Placement | First interactive element on the page, right-aligned |

Activation MUST NOT navigate, submit, or change the URL.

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
`tests/unit/design-sync.test.ts` asserts the two agree and that the handoff's own values meet
WCAG AA; `styles/tokens.css` is generated from `lib/tokens.ts`. A palette change therefore lands in
exactly one file, and any drift from the design source fails CI.

---

## Verification map

| Contract | Verified by |
|----------|-------------|
| C1, C2 | `tests/unit/theme.test.ts`, `tests/unit/theme-init.test.ts` |
| C3, C4 | `tests/e2e/pre-paint.spec.ts` |
| C5 | `tests/unit/theme-init.test.ts` (hash equality) + `tests/e2e/csp.spec.ts` |
| C6 | `tests/component/theme-toggle.test.tsx`, `tests/e2e/a11y.spec.ts` |
| C7 | `tests/e2e/theme-nojs.spec.ts` (JS-disabled context) |
| C8 | `tests/e2e/theme-switch.spec.ts` (reduced-motion emulation) |
| C9 | `tests/e2e/theme-layout-stability.spec.ts`, Lighthouse CLS budget |
| C10 | `tests/unit/design-sync.test.ts`, `tests/unit/contrast.test.ts` |
