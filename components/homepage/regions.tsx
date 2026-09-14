import { CrossSiteLink } from '@/components/cross-site-link'
import { LABELS, REGIONS_INVITE } from '@/lib/content'
import { REGIONS, type Region, regionHref } from '@/lib/regions'
import styles from './homepage.module.css'

/**
 * Server Component. D4a — one row per region in REGIONS, in order, then the
 * invitation. A live region's name links to its page — at the region's own
 * origin when it has one, carrying the theme across (contract C11); a soon
 * region's name is plain text (FR-003). Adding a region is adding an entry to
 * REGIONS.
 *
 * `regions` is a prop only so the component test can render a two-entry list;
 * the page passes nothing and gets the real list.
 */
export function Regions({ regions = REGIONS }: { regions?: readonly Region[] }) {
  return (
    <section className={styles.regions} id="regions" data-region="regions">
      <h2 className="label">{LABELS.regions}</h2>
      <div className={styles.rows}>
        {regions.map((region) => (
          <div className={styles.row} key={region.code} data-region-row>
            <span>
              {region.status === 'live' ? (
                <CrossSiteLink href={regionHref(region)}>{region.name}</CrossSiteLink>
              ) : (
                region.name
              )}
              <span className={styles.description} data-region-description>
                {` — ${region.description}`}
              </span>
            </span>
            <span
              className={`${styles.status} ${styles[region.status]}`}
              data-region-status={region.status}
            >
              {region.status}
            </span>
          </div>
        ))}
      </div>
      <p className={styles.invite} data-regions-invite>
        {REGIONS_INVITE.before}
        <a href={REGIONS_INVITE.href}>{REGIONS_INVITE.link}</a>
        {REGIONS_INVITE.after}
      </p>
    </section>
  )
}
