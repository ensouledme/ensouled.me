# Feature 003: the Czech page on its own domain, with the theme carried across

**Branch**: `003-czech-domain` | **Created**: 2026-09-14 | **Status**: Implemented

**Input**: "I want second choice with odusevneli.cz domain. It's needed to carry the theme from one
domain to another." — the owner, choosing between a redirecting alias and a real second origin
after feature 002 shipped `/czechia` on the international host.

This is a small feature on top of 002, so spec, plan, research, and verification live in this
one file. Contracts amended in place: theme contract C11 (new) and regional-page contract E2.

## What changes for a visitor

- `odusevneli.cz` serves the Czech page at its root. It is the page's one address: the same
  page on `ensouled.me/czechia` redirects there permanently, and the page declares that URL as
  canonical.
- Every link between the two sites is absolute: the homepage's region row goes to
  `https://odusevneli.cz/`; the Czech page's header, intro, and footer links go to
  `https://ensouled.me/`, and the breadcrumb's "regions" to `https://ensouled.me/#regions`.
- A theme chosen on either site is the first frame painted on the other when the visitor
  follows a link between them. The choice is also remembered on the site they arrive at.

## Requirements

- **FR-001**: A region MAY declare its own origin. When it does, requests for `/` on that host
  MUST serve the region's page, statically, unchanged in content from `/<code>`.
- **FR-002**: On the international host, `/<code>` for such a region MUST redirect permanently
  (308) to the region's origin root. On any other host — including localhost and the E2E
  server — `/` and `/<code>` MUST behave as before, so local development and tests need no
  domain setup.
- **FR-003**: The regional page MUST declare its own origin root as canonical; the homepage
  MUST declare the international origin root as canonical.
- **FR-004**: Every link from a regional page to the international site, and every link from
  the homepage to a region with its own origin, MUST be absolute. A region without its own
  origin keeps relative links, exactly as in 002.
- **FR-005**: Following any such link MUST carry the visitor's current theme to the other
  origin, which MUST paint it before its first frame, store it as that origin's preference,
  and remove the carrier from the address bar. This MUST hold in both directions and for both
  themes, including a visitor who chose night on one site while paper is stored on the other.
- **FR-006**: With scripting disabled, the links MUST still work; the destination then falls
  back to its own stored preference or night, as any page does without scripting.
- **FR-007**: The carrier MUST be ignored when it is anything but exactly `paper` or `night`,
  and MUST NOT disturb other query parameters or the fragment.
- **FR-008**: Adding a domain to a region MUST be one entry in one table. No route, layout,
  component, or config edit.
- **FR-009**: Nothing about tokens, copy, layout, or the 002 theme guarantees changes. The
  cross-page tests of 002 keep passing on the local origin.

## Decisions (research)

**R1 — Carry the theme on the link, not in shared storage.** `ensouled.me` and `odusevneli.cz`
are unrelated registrable domains, so no cookie can span them and every browser now partitions
third-party storage, which rules out an embedded frame reading the other origin's storage. The
one static mechanism left is the URL: a cross-site link gains `?theme=<current>` as the visitor
follows it, and the arriving boot script reads it before first paint. This is the same script
that already runs first in `<head>` on every page (theme contract C4); it grew by a regex and a
`history.replaceState`, stays dependency-free, and its parity test now covers the parameter.

**R2 — Decorate the link on interaction, not at render.** The HTML is static and served to
every visitor, so it cannot carry a theme. A small client component, `CrossSiteLink`, writes the
current theme into `href` on pointer down, focus, and click — idempotently, so all three are
harmless together. The static `href` is the bare URL, which is what ships without scripting
(FR-006). The document's `data-theme` attribute (C3) is the source of truth it reads, through
the same `readDocumentTheme` the toggle now uses. This is the project's second `"use client"`
module; it renders a plain `<a>` and nothing else.

**R3 — Host-keyed rewrite and redirect in `next.config.ts`, derived from a table.**
`lib/site.ts` declares `INTERNATIONAL_ORIGIN` and `REGION_ORIGINS` (code → origin). The config
maps that table to a `beforeFiles` rewrite (`/` → `/<code>` when the host is the region's, with
or without `www.`) and a permanent redirect (`/<code>` → origin root when the host is the
international one). Everything is keyed on the request host, so nothing changes on localhost.
The table is dependency-free on purpose: the config loader resolves one level of TypeScript
import but not the path alias inside `lib/regions.ts`, so `lib/regions.ts` reads the table
rather than the config reading the regions. A unit test holds the two in step (RI-7).

**R4 — Canonical, not `hreflang`.** The Czech page is a regional page, not a translation of the
homepage (002 Assumptions), so the pages are not declared as language alternates. Each declares
its own canonical so the redirected and rewritten copies do not compete as duplicates.

**R5 — Testing the real domains from the local server.** `tests/e2e/domains.ts` intercepts
every request to the real origins and answers it from the E2E server with the `Host` header
set to that domain, so the host rules apply exactly as in production while the browser sees the
real origin — separate storage, real `location.origin`, real cross-origin navigation. Two
Chromium interception limits shaped it: a response fetched through the page's request client is
disposed if a click navigates away before the fetch completes (handled by abandoning the
cancelled request), and a redirect status cannot be replayed for an intercepted navigation
(handed over as a page that refreshes to the Location; the 308 itself is asserted over HTTP). A
catch-all blocks every other `https://` request so no test can reach the internet — one did,
during development, and returned the live `www.ensouled.me`.

**Rejected**: a redirecting alias only (the owner wants the domain to be the address); a hidden
iframe to a shared storage origin (partitioned away); a shared cookie (different registrable
domains); environment variables for the origins (they are public, content-like constants, and
the constitution's env schema would be ceremony for two strings).

## Data

| Where | What |
|-------|------|
| `lib/site.ts` | `INTERNATIONAL_ORIGIN = 'https://ensouled.me'`; `REGION_ORIGINS = { czechia: 'https://odusevneli.cz' }` |
| `lib/regions.ts` | `LiveRegion.origin?` read from the table; `regionHref(region)` — the origin root, or `/<code>` |
| `lib/theme.ts` | `THEME_QUERY_PARAM = 'theme'`; `readDocumentTheme()`; `hrefWithTheme(href, theme)` |
| `lib/theme-init.ts` | The boot script: parameter first, then storage; persists and strips the parameter |

Invariants added to `tests/unit/regions.test.ts`: **RI-6** an origin is `https://host` with no
path; **RI-7** every entry in `REGION_ORIGINS` names a live region with that origin, and every
live region with an origin appears in the table.

## Verification

| Requirement | Verified by |
|-------------|-------------|
| FR-001, FR-002 | `tests/e2e/theme-cross-origin.spec.ts` on the routed domains: root serves `lang="cs"`, 308 with `Location` over HTTP and the browser landing on the Czech domain. Also by hand with `curl -H 'Host: …'` (quickstart below). |
| FR-003 | Same spec: `link[rel=canonical]`; both layouts set `alternates.canonical` |
| FR-004 | `tests/component/regional-page.test.tsx`, `tests/component/homepage-regions.test.tsx`, `tests/e2e/regional-content.spec.ts`, `tests/e2e/regional-nojs.spec.ts` |
| FR-005 | `theme-cross-origin.spec.ts`: paper chosen on ensouled.me → first-frame paper on odusevneli.cz, stored there, URL clean; night chosen there → first-frame night back on ensouled.me at `#regions`. Also the footer and intro links. |
| FR-006 | `regional-nojs.spec.ts`: bare absolute hrefs; `theme-cross-origin.spec.ts`: the request URL carries the theme only when the link is followed |
| FR-007 | `tests/unit/theme-init.test.ts` C11 block (invalid values, other parameters, the hash, a throwing store); `theme-cross-origin.spec.ts` "the URL parameter itself" |
| FR-008 | `tests/unit/regions.test.ts` RI-7; the config derives its rules from the table |
| FR-009 | Every 002 suite unchanged and green: 002's `theme-cross-page.spec.ts` still runs on the local origin |
| `CrossSiteLink` | `tests/component/cross-site-link.test.tsx`: bare href at render, decorated on pointer down and on focus, reflects the theme at the moment of interaction |

### Quickstart

```bash
npm run build && npx next start -p 3103
curl -s -o /dev/null -w '%{http_code}\n' -H 'Host: odusevneli.cz' http://127.0.0.1:3103/          # 200, Czech page
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' -H 'Host: ensouled.me' http://127.0.0.1:3103/czechia   # 308 https://odusevneli.cz/
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3103/czechia                            # 200 — no host rule on localhost
E2E_PORT=3102 npx playwright test theme-cross-origin
```

By hand, in a browser against the deployed sites: choose paper on `ensouled.me`, follow the
Czech row, and watch the first frame of `odusevneli.cz` — any dark flash is a failure. Then
choose night there and follow "ensouled" back.

### Deployment notes

- Both domains point at the same deployment. The host rules live in the app, so no path
  mapping or subdirectory is needed at the host or DNS level.
- `www.odusevneli.cz` is served like the bare domain by the rewrite. Redirecting `www.` to the
  bare domain, if wanted, is a hosting-level choice and is not done here.
- The theme carries only along the site's own links. A visitor who types the other domain
  arrives with that origin's stored preference, or night.
- Gate results at merge are recorded in the commit message.
