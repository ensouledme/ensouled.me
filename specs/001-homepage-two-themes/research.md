# Phase 0 Research: ensouled homepage with night and paper themes

**Feature**: `001-homepage-two-themes` | **Date**: 2026-08-23

All Technical Context unknowns are resolved below. Versions were verified against the npm registry
on 2026-08-23 rather than assumed.

---

## R1 — Framework choice

**Decision**: Next.js 16.3.2, App Router, statically rendered. No static export (`output: 'export'`).

**Rationale**: The constitution mandates the App Router and forbids the Pages Router, and its
Governance section states it supersedes conflicting documents — which settles the disagreement with
`design/README.md`. Standard `next build` is preferred over `output: 'export'` because the response
headers this feature needs (Content-Security-Policy, see R3) are configured in `next.config.ts`
`headers()`, which static export does not emit; with export, CSP would have to be reproduced in
whatever host serves the files, moving a security control out of the repository.

The page has no per-request data, so it is statically rendered at build time and served from cache —
export's only real advantage is redundant here.

**Alternatives considered**:
- *Astro or plain HTML*, as `design/README.md` recommends — genuinely the better fit for one page of
  text and would remove almost the entire toolchain. Rejected: constitution controls. Logged as
  Complexity Tracking #1 with a recommendation to revisit by amendment.
- *`output: 'export'`* — rejected for the CSP reason above.

---

## R2 — Applying the theme before first paint

**Decision**: A blocking, synchronous inline `<script>` in `<head>`, emitted ahead of all content,
that reads `localStorage['ensouled-theme']` and sets `data-theme` on `document.documentElement`.
Every colour is a CSS custom property selected by that attribute, so the first paint is already
correct.

**Rationale**: This is the only mechanism that satisfies FR-013 without dynamic rendering. The
script runs before the parser reaches `<body>`, so no frame is ever painted in the wrong theme.
Because it only sets an attribute — it touches no layout property — it cannot itself cause a shift.
It must be inline (an external file would be a network round-trip during which the page is blocked
or, worse, painted) and must not be `async` or `defer`.

Default handling lives in the same script: any value that is not exactly `"paper"` resolves to
night, which covers absent, empty, malformed, and third-party-written values in one branch.

`document.documentElement` is used rather than `<body>` because it exists at parse time in `<head>`
and because the background must cover the viewport before the body element is constructed.

**Alternatives considered**:
- *CSS-only via `prefers-color-scheme`* — cannot read a stored choice at all, and the default must
  be night regardless of the OS setting (Complexity Tracking #2). Rejected.
- *Cookie read during a Server Component render* — works and needs no client script, but calling
  `cookies()` opts the route into dynamic rendering, breaking the static-render requirement in
  Principle VI and adding TTFB. It would also require writing the cookie from the client anyway.
  Rejected.
- *`useEffect` / `useLayoutEffect` on mount* — runs after first paint by definition. This is exactly
  the flash FR-013 forbids. Rejected.
- *`next-themes`* — a dependency that solves this with the same inline-script technique. Rejected:
  the constitution requires justifying each dependency against bundle cost, and the mechanism is
  roughly fifteen lines we need to own anyway for the CSP hash in R3.

---

## R3 — Content-Security-Policy for the inline script

**Decision**: Hash-based CSP. `script-src 'self' 'sha256-<hash of the inline script>'`. The script
source and its hash are generated from one constant in `lib/theme-init.ts`, and a unit test asserts
the hash matches the string it ships with.

**Rationale**: This is the non-obvious constraint of the whole feature. The usual Next.js CSP
recipe uses a **nonce**, but a nonce must be unique per response, which requires generating it in
middleware per request — and that forces the route into **dynamic rendering**, violating Principle
VI's requirement that routes be statically rendered unless they need per-request data. Hash-based
CSP has no such problem: the script is a build-time constant, so its SHA-256 is stable and can be
baked into a static `headers()` entry while the page stays fully static.

The failure mode to guard against is someone editing the script and not the hash, which silently
breaks theming under CSP in production while working locally without it. Deriving both from a
single exported constant and asserting equality in a unit test removes that class of bug.

`style-src` needs no hash: all styling is in external stylesheets emitted by CSS Modules, and the
`<noscript>` block from R5 is a `<style>` element, so it needs `style-src 'unsafe-inline'` — or,
preferably, its own hash by the same mechanism.

**Alternatives considered**:
- *Nonce-based CSP via middleware* — rejected, forces dynamic rendering.
- *`'unsafe-inline'` for `script-src`* — defeats the purpose of having a CSP. Rejected.
- *Deferring CSP to launch* — the constitution requires it before production release; adding it
  after the fact usually means discovering these constraints at the worst time. Rejected.

---

## R4 — Font loading without reflow

**Decision**: `next/font/google`'s `JetBrains_Mono`, weights 300/400/500 plus italic 400, subset
`latin`, `display: 'swap'`, `adjustFontFallback` left at its default (`true`).

**Rationale**: FR-017 forbids a visible reflow after load and SC-005 demands zero layout shift,
while Principle VI mandates `display: swap`. These look contradictory — `swap` shows a fallback
face and then swaps — but `next/font` resolves it: it self-hosts the font files at build time
(no third-party request, no `fonts.googleapis.com` round-trip) and synthesises a fallback `@font-face`
with `size-adjust`, `ascent-override`, and `descent-override` computed to match JetBrains Mono's
metrics. The fallback occupies the same space as the real face, so the swap is invisible in layout
terms and CLS stays at zero.

Self-hosting also satisfies the "or self-host for independence" note in `design/README.md` at no
extra effort, and removes an external origin from the CSP.

Only the weights the design actually uses are requested (300/400/500 + italic 400); pulling the
full variable range would waste bytes against the Principle VI budget.

**Alternatives considered**:
- *`<link>` to Google Fonts* — third-party origin, render-blocking, needs CSP entries for two hosts,
  and no metric-adjusted fallback. Rejected.
- *`display: 'optional'`* — would guarantee no swap at all, but risks showing the fallback for the
  entire first visit on a slow connection, which conflicts with the design's "one font" intent.
  Rejected in favour of `swap` + metric adjustment.

---

## R5 — The toggle when scripts are disabled

**Decision**: Render the toggle in the normal document flow, and hide it with a `<noscript>` style
block: `<noscript><style>[data-theme-toggle]{display:none}</style></noscript>`.

**Rationale**: The spec's edge case forbids presenting an operable control that silently does
nothing. `<noscript>` content is applied only when scripting is disabled, so the toggle is present
and functional for everyone else and simply absent for no-JS visitors, who correctly get the night
default. `display: none` also removes it from the accessibility tree, so a screen-reader user with
scripting off is not told about a control that cannot work.

This costs one inline `<style>`, which needs a CSP hash by the same mechanism as R3.

**Alternatives considered**:
- *Leave the toggle visible* — violates the edge case; a control that does nothing is worse than no
  control. Rejected.
- *`visibility: hidden`* — preserves the row's vertical space, avoiding a small difference in
  content position between JS and no-JS. Rejected as the weaker trade: leaving an invisible gap at
  the top of the page is stranger than the content simply starting higher, and the spec constrains
  layout stability *between themes*, not between JS states.
- *Render the toggle only from the client component* — it would pop in after hydration, causing a
  layout shift on every load for every visitor. Rejected.

---

## R6 — Validating the stored preference

**Decision**: `lib/theme.ts` exports `THEME_STORAGE_KEY`, a Zod schema `z.enum(['night', 'paper'])`,
and `resolveTheme(raw: unknown): Theme` that returns `'night'` for anything the schema rejects.
Every read of storage in React code goes through it.

**Rationale**: Principle I requires that runtime input crossing a trust boundary be validated by an
explicit schema, and names environment variables and third-party input as examples.
`localStorage` qualifies: its contents are attacker- and user-writable, survive across deploys, and
may hold values written by an earlier version of the site or an unrelated tool on the same origin.
A `as Theme` cast would satisfy the compiler and lie. As a validator it carries the 100% line
coverage requirement, which is cheap here.

`resolveTheme` takes `unknown`, not `string | null`, so it also absorbs the case where `getItem`
is stubbed or storage returns something exotic.

Reads and writes are wrapped in `try/catch`: Safari private mode throws on `setItem`, and some
privacy configurations throw on mere property access. A throw must never prevent the page from
rendering or the toggle from working for the current view.

**Note on duplication**: the inline script of R2 cannot import Zod — it must stay a few hundred
bytes of dependency-free source. It therefore repeats the resolution rule in minimal form. This is
deliberate duplication of a two-branch rule, and `tests/unit/theme-init.test.ts` evaluates the
inline script against `resolveTheme` over the same input table to keep them honest.

**Alternatives considered**:
- *A hand-written type guard* — smaller, but the constitution names a schema library as the
  standard and Zod is already the mandated dependency. Rejected for consistency.
- *Validating only at the toggle* — leaves the initial read unvalidated, which is the read most
  likely to encounter stale data. Rejected.

---

## R7 — TypeScript version (toolchain hazard)

**Decision**: Pin TypeScript to `~6.0.3`. **Do not** install 7.x.

**Rationale**: The current published TypeScript is 7.0.2, but `typescript-eslint@8.67.0` declares
`peerDependencies.typescript: ">=4.8.4 <6.1.0"`. Installing TypeScript 7 puts type-aware linting
outside its supported range, and the constitution makes zero-warning lint a blocking CI gate — so
the newest TypeScript would break a gate on day one. 6.0.3 is the newest release inside the
supported range.

`eslint-config-next@16.3.2` accepts `eslint >=9`, so ESLint 10.9.0 is fine.

This is recorded because the natural instinct on a greenfield project is to take the newest of
everything; a comment in `package.json` should state the constraint so a future dependency bump
does not quietly break typed linting.

**Alternatives considered**:
- *TypeScript 7 with type-aware lint rules disabled* — trades a real quality control for novelty,
  and Principle I depends on those rules. Rejected.
- *TypeScript 5.9.3* — also supported, but 6.0.3 is inside the same range and newer. Rejected as
  needlessly conservative.

---

## R8 — Verifying contrast rather than trusting it

**Decision**: `tests/unit/contrast.test.ts` computes the WCAG 2.1 relative-luminance contrast ratio
for every (foreground token, background) pair in both palettes and asserts ≥ 4.5:1. Token values
are imported from a single TypeScript module that also generates `styles/tokens.css`, so the test
cannot drift from what ships.

**Rationale**: The corrected values came from calculation, and the failure they fix was invisible to
review — `#8a8a72` on `#FFFFD8` looks unremarkable and measures 3.45:1. An assertion in the unit
suite catches any future palette edit that reintroduces the problem, at the cheapest layer, without
waiting for an axe run in E2E. Verified values after correction:

| Token | night on `#0E0E12` | paper on `#FFFFD8` |
|--------|--------------------|--------------------|
| body | `#EDEDD2` 16.18:1 | `#33332c` 12.45:1 |
| strong | `#FFFFD8` 18.85:1 | `#16161A` 17.66:1 |
| muted | `#9a9aa4` 6.91:1 | `#6f6f5c` **5.01:1** (was `#8a8a72`, 3.45:1) |
| link | `#98a8ff` 8.60:1 | `#2A4BFF` 5.79:1 |
| live | `#00C39A` 8.51:1 | `#00785d` **5.34:1** (was `#00a37f`, 3.14:1) |

`rule` is excluded: it is a 1px separator, not text, and is governed by the 3:1 non-text
requirement rather than 4.5:1.

The corrected values were derived by reducing lightness in HSL while holding hue and saturation, so
the palette's character is preserved; both land above 5:1 rather than exactly on 4.5:1 so that
antialiasing and future minor edits do not push them back under. Both were adopted upstream into
`design/README.md` on 2026-08-23, so the token source and the design source now agree.

**Alternatives considered**:
- *Rely on the axe E2E scan alone* — catches it, but late, slowly, and only for colours actually
  rendered on the page. Rejected as the sole control; it still runs as defence in depth.

---

## R9 — Proving "no night-theme frame was painted"

**Decision**: A Playwright spec that seeds `localStorage` via `addInitScript`, navigates, and
asserts the pre-paint guarantee two ways: (a) a `beforeunload`-free init script records
`getComputedStyle(document.documentElement).backgroundColor` at the earliest observable moment and
on `DOMContentLoaded`, asserting both are already the paper background; and (b) a screencast/video
or `page.screenshot` taken during load contains no pixel matching the night background.

**Rationale**: SC-004 is stated in frames, so a test that merely checks the final state would pass
against an implementation that flashes — the exact regression this requirement exists to prevent.
Assertion (a) is fast and deterministic and is the gate; (b) is the honest check of the actual user
experience and runs as a slower confirmation. Repeating over 20 loads, as SC-004 specifies, guards
against a race that only sometimes loses.

**Alternatives considered**:
- *Assert on the final rendered theme only* — cannot distinguish "correct from frame one" from
  "corrected after a flash". Rejected; it would make the requirement untestable.
- *Chrome DevTools Protocol paint instrumentation* — more precise but brittle and Chromium-only.
  Rejected as overkill given (a) plus (b).

---

## R10 — Motion and the theme transition

**Decision**: Apply the 220ms `cubic-bezier(0.2,0.7,0.2,1)` background/colour transition inside
`@media (prefers-reduced-motion: no-preference)`. No transition is declared outside that block.

**Rationale**: Scenario 5 of User Story 2 requires the change to be immediate under reduced motion,
and Principle IV requires honouring the preference. Declaring the transition only inside the
positive-preference query is safer than declaring it globally and overriding it in a `reduce` block:
there is no specificity race, and the default for an unknown or unsupported preference is the calmer
behaviour.

---

## R11 — Styling system

**Decision**: CSS custom properties for tokens (`styles/tokens.css`, keyed on `:root` and
`[data-theme='paper']`), CSS Modules for component-scoped rules. No CSS framework, no CSS-in-JS.

**Rationale**: The constitution requires exactly one styling system driven by design tokens, and
`design/README.md` forbids CSS frameworks. Custom properties are what makes R2 work at all — the
theme switch is a single attribute change that re-resolves every colour, with no re-render and no
class swapping. CSS Modules are built into Next.js, add nothing to the bundle, and keep the small
number of component rules from becoming global.

Token values are generated into `tokens.css` from the same TypeScript source the contrast test
imports (R8), so there is one definition of each colour in the repository.

**Alternatives considered**:
- *Tailwind* — a CSS framework, forbidden by `design/README.md`, and its dark-mode variant would
  fight the attribute-driven approach. Rejected.
- *CSS-in-JS* — would push styling into the client bundle and undermine the Server Component
  default of Principle II. Rejected.

---

## Resolved unknowns summary

| Unknown | Resolution |
|---------|------------|
| Framework and rendering mode | Next.js 16.3.2 App Router, statically rendered, no export (R1) |
| Pre-paint theme application | Blocking inline `<head>` script setting `data-theme` (R2) |
| CSP compatibility with that script | Hash-based CSP, hash derived from a single constant (R3) |
| Font strategy vs. zero CLS | `next/font/google`, self-hosted, `swap` + metric-adjusted fallback (R4) |
| No-JS toggle behaviour | Hidden via `<noscript><style>` (R5) |
| Stored-value validation | Zod enum + `resolveTheme`, duplicated minimally in the inline script (R6) |
| TypeScript version | Pin `~6.0.3`; 7.x breaks typed linting (R7) |
| Contrast verification | Unit test over the token table, both themes (R8) |
| Pre-paint verification | Playwright init-script assertion plus visual confirmation, ×20 (R9) |
| Reduced motion | Transition declared only under `no-preference` (R10) |
| Styling system | CSS custom properties + CSS Modules (R11) |
