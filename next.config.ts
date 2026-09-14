import type { NextConfig } from 'next'

/**
 * Content-Security-Policy.
 *
 * `script-src` carries 'unsafe-inline' deliberately. Next.js App Router emits
 * two inline scripts of its own on every page: a small bootstrap and the RSC
 * flight payload, whose content — and therefore hash — changes with the page
 * content. So a hash-based policy cannot be expressed as static config, and a
 * nonce would require per-request generation, forcing dynamic rendering and
 * breaking Principle VI's static-render requirement and its 100ms TTFB budget.
 *
 * The trade is narrow and the residual risk is low: this page renders no user
 * input at all — no forms, no query parameters, no user-generated content — so
 * there is no injection vector for an inline script to exploit. Every other
 * directive stays strict, and `connect-src 'self'` still blocks exfiltration.
 *
 * Revisit if the page ever renders untrusted input. See research R3.
 *
 * 'unsafe-eval' is added in development only. React's dev build uses eval() for
 * debugging features such as reconstructing callstacks across environments; the
 * production build never does. Guarding on NODE_ENV keeps the shipped policy
 * strict while `next dev` stays usable — tests/e2e/csp.spec.ts asserts the
 * production header does not contain it.
 */
const isDev = process.env.NODE_ENV !== 'production'

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  // next/font emits its @font-face rules inline, and the <noscript> block that
  // hides the toggle is an inline <style> too.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  'upgrade-insecure-requests',
].join('; ')

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    // The site has two root layouts — app/(home) and app/(regions)/[region] —
    // so there is no single layout to compose a 404 from, and a top-level
    // app/not-found.tsx without a top-level layout aborts the build. This is
    // the documented mechanism for that case: the 404 is app/global-not-found.tsx,
    // which renders its own DocumentShell. Experimental — re-check the 404 after
    // any Next.js upgrade (specs/002-regions-czech-page/research.md R2).
    globalNotFound: true,
  },
  headers() {
    return Promise.resolve([
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
        ],
      },
    ])
  },
}

export default nextConfig
