import { expect, test } from '@playwright/test'
import { PAGES } from './pages'

/** The CSP must be present and effective on every page, and must not break any of them. */

for (const site of PAGES) {
  test.describe(site.path, () => {
    test('the response carries a Content-Security-Policy', async ({ page }) => {
      const response = await page.request.get(site.path)
      const csp = response.headers()['content-security-policy']
      expect(csp).toBeTruthy()
      expect(csp).toContain("default-src 'self'")
      expect(csp).toContain("object-src 'none'")
      expect(csp).toContain("frame-ancestors 'none'")
      expect(csp).toContain("base-uri 'self'")
      // Exfiltration stays blocked even though inline scripts are permitted.
      expect(csp).toContain("connect-src 'self'")
    })

    test("the production policy does not permit 'unsafe-eval'", async ({ page }) => {
      // React's dev build needs eval() for debugging; its production build
      // never does, so next.config.ts adds 'unsafe-eval' only when NODE_ENV is
      // not production. This suite runs against a production build, so it is
      // the guard that stops that development exception from ever shipping.
      const csp = (await page.request.get(site.path)).headers()['content-security-policy']
      expect(csp).not.toContain('unsafe-eval')
    })

    test('no CSP violations are reported, and theming still works', async ({ page }) => {
      const violations: string[] = []
      page.on('console', (msg) => {
        if (msg.type() === 'error' && /Content Security Policy/i.test(msg.text())) {
          violations.push(msg.text())
        }
      })
      const pageErrors: string[] = []
      page.on('pageerror', (err) => pageErrors.push(err.message))

      await page.goto(site.path)
      await page.getByRole('button', { name: site.toggleName }).click()
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')

      expect(violations).toEqual([])
      expect(pageErrors).toEqual([])
    })

    test('other security headers are present', async ({ page }) => {
      const headers = (await page.request.get(site.path)).headers()
      expect(headers['x-content-type-options']).toBe('nosniff')
      expect(headers['referrer-policy']).toBe('no-referrer')
      expect(headers['x-frame-options']).toBe('DENY')
      expect(headers['x-powered-by']).toBeUndefined()
    })
  })
}
