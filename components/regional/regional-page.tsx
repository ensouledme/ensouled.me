import { CrossSiteLink } from '@/components/cross-site-link'
import { MemberList } from '@/components/member-list'
import { ThemeToggle } from '@/components/theme-toggle'
import { COPYRIGHT } from '@/lib/content'
import { type LiveRegion, regionHref } from '@/lib/regions'
import { INTERNATIONAL_ORIGIN } from '@/lib/site'
import styles from './regional.module.css'

/**
 * Server Component. The template every regional page is rendered from
 * (contracts/regional-page.md). It knows nothing about any particular region:
 * every string comes from the content record, the member list is the shared
 * one, and the only per-page values it computes are the links.
 *
 * Every link that leaves the page is absolute. A region with its own origin is
 * served at that origin's root, and the same HTML is also reachable on the
 * international host, so a relative `/` would mean a different site depending
 * on where the page was loaded. Links to the international site are
 * CrossSiteLinks: the two origins share no storage, so the theme rides along
 * (contract C11). The header name links to the page's own address and needs
 * no theme. The header's "ensouled" and the footer go to the homepage top;
 * only the breadcrumb's "regions" goes to the regions section.
 */
export function RegionalPage({ region }: { region: LiveRegion }) {
  const { header, breadcrumb, intro, join, footer, toggle } = region.page
  const home = `${INTERNATIONAL_ORIGIN}/`
  const regions = `${INTERNATIONAL_ORIGIN}/#regions`

  return (
    <main className="column">
      <header className={styles.header} data-region="regional-header">
        <a className={styles.headerName} href={regionHref(region)}>
          {header.name}
        </a>
        <span className={styles.headerLinks}>
          <CrossSiteLink className={styles.mutedLink} href={home}>
            {header.international}
          </CrossSiteLink>
          <ThemeToggle labels={toggle.labels} names={toggle.names} />
        </span>
      </header>

      <div className={styles.intro} data-region="regional-intro">
        <div className={styles.breadcrumb} data-breadcrumb>
          {'/ '}
          <CrossSiteLink className={styles.mutedLink} href={regions}>
            {breadcrumb.regions}
          </CrossSiteLink>
          {` / ${breadcrumb.place}`}
        </div>
        <p className={styles.introText} data-regional-intro>
          <span className="strong brand">{intro.name}</span>
          {intro.beforeLink}
          <CrossSiteLink href={home}>{intro.link}</CrossSiteLink>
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
        <CrossSiteLink className={styles.mutedLink} href={home}>
          {footer.back}
        </CrossSiteLink>
      </footer>
    </main>
  )
}
