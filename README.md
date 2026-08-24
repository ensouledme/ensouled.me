# ensouled.me

The ensouled community website. One statically rendered page, two themes, no images.

## Setup

```bash
npm install
npx playwright install chromium
npm run dev            # http://localhost:3000
```

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Dev server (regenerates `styles/tokens.css` first) |
| `npm run build` / `npm start` | Production build and serve |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint, warnings are errors |
| `npm run test:unit` | Vitest — resolver, contrast, copy, boot script |
| `npm run test:component` | React Testing Library |
| `npm run test:e2e` | Playwright — content, theming, pre-paint, axe, CSP |
| `npm run lighthouse` | Lighthouse CI budgets |

CSP and static rendering only behave correctly in a production build. Do not validate either
against `npm run dev`.

## Pinned versions — do not bump casually

- **TypeScript `~6.0.3`.** `typescript-eslint` peer-requires `<6.1.0`. TypeScript 7 puts type-aware
  linting outside its supported range and silently breaks the zero-warning lint gate.
- **ESLint `^9.39.5`.** `eslint-config-next@16` bundles an `eslint-plugin-react` that calls
  `context.getFilename()`, removed in ESLint 10 — linting crashes outright, despite the peer range
  claiming `>=9.0.0`.

## Architecture

The one hard requirement is applying the stored theme **before the first paint**. A blocking inline
script in `<head>` (`lib/theme-init.ts`) reads `localStorage['ensouled-theme']` and stamps
`data-theme` on `<html>`; every colour is a CSS custom property keyed off that attribute. React
never owns the initial theme — only subsequent toggles. See
[the theme contract](specs/001-homepage-two-themes/contracts/theme-contract.md), which every future
page must honour.

Two rules keep this working:

- **`lib/theme.ts` must stay dependency-free.** It is the only lib module the client component
  imports. An earlier version re-exported the Zod schema from it and pulled ~63KB of Zod into the
  browser to obtain two string constants. Runtime validation lives in `lib/theme-schema.ts`.
- **`styles/tokens.css` is generated** from `lib/tokens.ts` by `scripts/generate-tokens.mjs` on
  every dev and build run. Edit the palette in the TypeScript source; the contrast test reads the
  same file, so the CSS and the accessibility gate cannot drift.

## Specification

Full spec, plan, research, contracts, and task list live in
[`specs/001-homepage-two-themes/`](specs/001-homepage-two-themes/). Project governance is in
[`.specify/memory/constitution.md`](.specify/memory/constitution.md).
