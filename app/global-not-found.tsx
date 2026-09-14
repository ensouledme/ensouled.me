import type { Metadata } from 'next'
import { DocumentShell } from '@/components/document-shell'

/**
 * The site's 404. Rendered directly by the router for any URL that matches no
 * route — including unknown region codes, which `dynamicParams = false` sends
 * here. Uses the shared shell so it carries the font, the theme boot script,
 * and the no-JS rule like every other page. Enabled by
 * `experimental.globalNotFound` in next.config.ts (research R2).
 */
export const metadata: Metadata = {
  title: 'ensouled',
  description: 'this page does not exist.',
}

export default function GlobalNotFound() {
  return (
    <DocumentShell lang="en">
      <main className="column">
        <p>this page does not exist.</p>
        <p>
          <a href="/">back to home</a>
        </p>
      </main>
    </DocumentShell>
  )
}
