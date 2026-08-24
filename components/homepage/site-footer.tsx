import { COPYRIGHT } from '@/lib/content'
import styles from './homepage.module.css'

export function SiteFooter() {
  return (
    <footer className={styles.footer} data-region="site-footer">
      <span>{COPYRIGHT}</span>
      {/* No social links: the community has no official accounts, and personal
          contacts live in the join section. No online-visitor count either —
          the design's "42 people online" is a placeholder with no data source,
          and a fabricated number would misstate the community's size (CI-2). */}
    </footer>
  )
}
