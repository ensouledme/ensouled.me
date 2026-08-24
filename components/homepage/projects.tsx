import { LABELS, PROJECTS } from '@/lib/content'
import styles from './homepage.module.css'

export function Projects() {
  return (
    <section className={styles.projects} id="projects" data-region="projects">
      <h2 className="label">{LABELS.projects}</h2>
      <div className={styles.rows}>
        {PROJECTS.map((project) => (
          <div className={styles.row} key={project.name} data-project-row>
            <span className={styles.rowStart}>
              {/* No project name is a link while its subpage is out of scope (FR-026). */}
              <span data-project-name>{project.name}</span>
              <span className={styles.description} data-project-description>
                {' — '}
                {project.description}
              </span>
            </span>
            <span
              className={project.status === 'live' ? styles.live : styles.soon}
              data-project-status
            >
              {project.status}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
