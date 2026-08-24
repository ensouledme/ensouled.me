import { expect, test } from '@playwright/test'

/** The CSP must be present and effective, and must not break the page. */

test('the response carries a Content-Security-Policy', async ({ page }) => {
  const response = await page.request.get('/')
  const csp = response.headers()['content-security-policy']
  expect(csp).toBeTruthy()
  expect(csp).toContain("default-src 'self'")
  expect(csp).toContain("object-src 'none'")
  expect(csp).toContain("frame-ancestors 'none'")
  expect(csp).toContain("base-uri 'self'")
  // Exfiltration stays blocked even though inline scripts are permitted.
  expect(csp).toContain("connect-src 'self'")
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

  await page.goto('/')
  await page.getByRole('button', { name: /theme/i }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')

  expect(violations).toEqual([])
  expect(pageErrors).toEqual([])
})

test('other security headers are present', async ({ page }) => {
  const headers = (await page.request.get('/')).headers()
  expect(headers['x-content-type-options']).toBe('nosniff')
  expect(headers['referrer-policy']).toBe('no-referrer')
  expect(headers['x-frame-options']).toBe('DENY')
  expect(headers['x-powered-by']).toBeUndefined()
})
