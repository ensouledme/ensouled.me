import { Intro } from '@/components/homepage/intro'
import { Join } from '@/components/homepage/join'
import { Projects } from '@/components/homepage/projects'
import { Regions } from '@/components/homepage/regions'
import { SiteFooter } from '@/components/homepage/site-footer'
import { ToggleRow } from '@/components/homepage/toggle-row'

/**
 * Server Component. The only interactive element is the theme toggle inside
 * ToggleRow, which wraps the project's single "use client" module (Principle II).
 */
export default function Home() {
  return (
    <main className="column">
      <ToggleRow />
      <Intro />
      <Projects />
      <Regions />
      <Join />
      <SiteFooter />
    </main>
  )
}
