import { MemberList } from '@/components/member-list'
import { ThemeToggle } from '@/components/theme-toggle'
import { COPYRIGHT } from '@/lib/content'
import type { RegionalContent } from '@/lib/regional-content'
import styles from './regional.module.css'

/**
 * Server Component. The template every regional page is rendered from
 * (contracts/regional-page.md). It knows nothing about any particular region:
 * every string comes from the content record, the member list is the shared
 * one, and the only per-page value it computes is the header link back to
 * itself.
 *
 * Links that leave this page for the homepage are plain <a> elements on
 * purpose. The homepage lives under a different root layout, so the
 * navigation is a full page load either way; next/link would prefetch a route
 * tree it cannot reuse (research R1).
 */
export function RegionalPage({ content, code }: { content: RegionalContent; code: string }) {
  const { header, breadcrumb, intro, join, footer, toggle } = content

  return (
    <main className="column">
      <header className={styles.header} data-region="regional-header">
        <a className={styles.headerName} href={`/${code}`}>
          {header.name}
        </a>
        <span className={styles.headerLinks}>
          <a className={styles.mutedLink} href="/#regions">
            {header.international}
          </a>
          <ThemeToggle labels={toggle.labels} names={toggle.names} />
        </span>
      </header>

      <div className={styles.intro} data-region="regional-intro">
        <div className={styles.breadcrumb} data-breadcrumb>
          {'/ '}
          <a className={styles.mutedLink} href="/#regions">
            {breadcrumb.regions}
          </a>
          {` / ${breadcrumb.place}`}
        </div>
        <p className={styles.introText} data-regional-intro>
          <span className="strong brand">{intro.name}</span>
          {intro.beforeLink}
          <a href="/">{intro.link}</a>
          {intro.afterLink}
        </p>
      </div>

      <section className={styles.join} id="join" data-region="regional-join">
        <h2 className="label">{join.label}</h2>
        <p className={styles.joinBody}>
          {/* Colour only, as on the homepage join. */}
          <span className="strong">{join.lead}</span>
          {join.rest}
        </p>
        <MemberList />
      </section>

      <footer className={styles.footer} data-region="regional-footer">
        <span>{COPYRIGHT}</span>
        <a className={styles.mutedLink} href="/">
          {footer.back}
        </a>
      </footer>
    </main>
  )
}
