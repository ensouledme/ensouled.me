import { COPYRIGHT, SOCIAL_LINKS } from '@/lib/content'
import styles from './homepage.module.css'

export function SiteFooter() {
  return (
    <footer className={styles.footer} data-region="site-footer">
      <span>{COPYRIGHT}</span>
      <span className={styles.socials}>
        {SOCIAL_LINKS.map((social) => (
          <a key={social.label} href={social.href} rel="me noreferrer" target="_blank">
            {social.label}
          </a>
        ))}
      </span>
      {/* No online-visitor count: the design's "42 people online" is a placeholder
          with no data source, and a fabricated number would misstate the
          community's size (CI-2). */}
    </footer>
  )
}
