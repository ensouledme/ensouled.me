import { ThemeToggle } from '@/components/theme-toggle'
import styles from './homepage.module.css'

/**
 * Server Component. The homepage puts the toggle on its own right-aligned row
 * above the intro (design D1); the button itself is the shared client leaf.
 */
export function ToggleRow() {
  return (
    <div className={styles.toggleRow} data-region="theme-toggle">
      <ThemeToggle />
    </div>
  )
}
