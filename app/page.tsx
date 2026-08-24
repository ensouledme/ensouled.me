import { Intro } from '@/components/homepage/intro'
import { Join } from '@/components/homepage/join'
import { Projects } from '@/components/homepage/projects'
import { SiteFooter } from '@/components/homepage/site-footer'
import { ThemeToggle } from '@/components/theme-toggle'

/**
 * Server Component. The only interactive element is the theme toggle, which is
 * the project's single "use client" module (Principle II).
 */
export default function Home() {
  return (
    <main className="column">
      <ThemeToggle />
      <Intro />
      <Projects />
      <Join />
      <SiteFooter />
    </main>
  )
}
