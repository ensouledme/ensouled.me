import { LABELS, PROJECTS_NOTE } from '@/lib/content'
import styles from './homepage.module.css'

export function Projects() {
  return (
    <section className={styles.projects} id="projects" data-region="projects">
      <h2 className="label">{LABELS.projects}</h2>
      {/* No list while the projects are unannounced — the section says so instead. */}
      <p className={styles.note} data-projects-note>
        {PROJECTS_NOTE}
      </p>
    </section>
  )
}
