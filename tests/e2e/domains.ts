import type { Page } from '@playwright/test'
import { INTERNATIONAL_ORIGIN, REGION_ORIGINS } from '../../lib/site'

/**
 * Serves the real domains from the local production server.
 *
 * Every request the browser makes to ensouled.me or a regional origin is
 * intercepted and answered by fetching the same path from the E2E server with
 * the `Host` header set to that domain, so next.config's host-keyed rewrite
 * and redirect apply exactly as they will in production. The browser still
 * sees the real origin — `location.origin`, storage, and the theme carried
 * across origins (contract C11) all behave as they will live.
 *
 * Redirects are handed back to the browser rather than followed here, so a
 * 308 from ensouled.me/czechia becomes a real navigation to odusevneli.cz.
 */
export const DOMAINS = [INTERNATIONAL_ORIGIN, ...Object.values(REGION_ORIGINS)]

/** Hop-by-hop and framing headers that must not be replayed with a decoded body. */
const DROP = new Set(['content-encoding', 'content-length', 'transfer-encoding', 'connection'])

export async function serveDomainsLocally(page: Page, baseURL: string): Promise<void> {
  // Belt and braces: nothing in this suite may reach the real internet.
  // Registered first — Playwright consults routes newest-first, so the domain
  // routes below take precedence and this catches everything else.
  await page.route(/^https:\/\//, (route) => route.abort('blockedbyclient'))

  for (const origin of DOMAINS) {
    await page.route(`${origin}/**`, async (route) => {
      const url = new URL(route.request().url())
      // route.fetch, not page.request: the runner disposes page.request
      // responses under a click-driven navigation before fulfill can read them.
      const response = await route
        .fetch({
          url: `${baseURL}${url.pathname}${url.search}`,
          headers: { ...route.request().headers(), host: url.host },
          maxRedirects: 0,
        })
        .catch(() => null)
      // An asset still loading when its test ended: abandon it quietly.
      if (response === null) {
        await route.abort('aborted').catch(() => undefined)
        return
      }
      const status = response.status()
      // Chromium cannot replay a redirect status for an intercepted
      // navigation — it retries the original URL on the real network — so a
      // redirect is handed over as a page that immediately refreshes to the
      // Location. The browser then makes a genuine navigation to it, which is
      // routed like any other. The status itself is asserted at the HTTP
      // level in theme-cross-origin.spec.ts.
      const location = response.headers()['location']
      if (status >= 300 && status < 400 && location) {
        await route.fulfill({
          status: 200,
          contentType: 'text/html',
          body: `<!doctype html><meta http-equiv="refresh" content="0;url=${location}">`,
        })
        return
      }
      // A response may already have been cancelled — a click navigating away
      // while the old page's assets are still loading — in which case it is
      // disposed and the request is abandoned rather than failed.
      const body = await response.body().catch(() => null)
      if (body === null) {
        await route.abort('aborted').catch(() => undefined)
        return
      }
      // Copied out explicitly: the body arrives already decoded, so the
      // framing headers must not be replayed.
      const headers = Object.fromEntries(
        Object.entries(response.headers()).filter(([k]) => !DROP.has(k.toLowerCase())),
      )
      await route.fulfill({ status, headers, body })
    })
  }
}
