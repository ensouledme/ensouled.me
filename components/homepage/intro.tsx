import { INTRO } from '@/lib/content'
import styles from './homepage.module.css'

export function Intro() {
  return (
    <p className={styles.intro} data-region="intro">
      <span className="strong brand">{INTRO.brand}</span>
      {INTRO.rest}
    </p>
  )
}
