import { MemberList } from '@/components/member-list'
import { JOIN, LABELS } from '@/lib/content'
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
      <MemberList />
    </section>
  )
}
