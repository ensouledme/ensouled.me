import { MEMBERS } from '@/lib/content'
import styles from './homepage/homepage.module.css'

/**
 * Server Component. The community has no official accounts; contact is the
 * people in it. One list, rendered by the homepage join section and by every
 * regional page, so they cannot differ. Adding a member is adding an entry to
 * MEMBERS in lib/content.ts.
 */
export function MemberList() {
  return (
    <div className={styles.members}>
      {MEMBERS.map((member) => (
        <div className={styles.member} key={member.name} data-member>
          <span className="strong" data-member-name>
            {member.name}
          </span>
          <span className={styles.memberLinks}>
            {member.links.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </span>
        </div>
      ))}
    </div>
  )
}
