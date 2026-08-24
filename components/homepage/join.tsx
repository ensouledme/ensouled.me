import { JOIN, LABELS, MEMBERS } from '@/lib/content'
import styles from './homepage.module.css'

export function Join() {
  return (
    <section className={styles.join} id="join" data-region="join">
      <h2 className="label">{LABELS.join}</h2>
      <p className={styles.joinBody}>
        {/* Colour only — the design emphasises this sentence with the strong
            token, not with weight (unlike the brand name in the intro). */}
        <span className="strong">{JOIN.lead}</span>
        {JOIN.rest}
      </p>
      {/* The community has no official accounts; contact is the people in it.
          Adding a member is adding an entry to MEMBERS. */}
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
    </section>
  )
}
