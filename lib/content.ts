/**
 * Every visible string on the homepage, verbatim from design/README.md (FR-003).
 *
 * Kept as constants rather than inline JSX so the E2E suite can assert the
 * rendered page character-for-character against the same source (SC-002), and
 * so a typo cannot be introduced in one place and missed in another.
 *
 * Do not "fix" the punctuation. The lowercase brand name, the em dashes, and
 * the straight apostrophes are all intentional.
 */

export const INTRO = {
  brand: 'ensouled',
  rest:
    " is an open community contributing to a new era of humanity. Today's world is built by" +
    " someone else, and it doesn't ask for our feedback. We are building one that does — a world" +
    ' shaped by your views, so it makes sense to the people in it. Step by step, in the open.' +
    ' This site is text. It will grow.',
} as const

export type ProjectStatus = 'live' | 'soon'

export interface Project {
  readonly name: string
  readonly description: string
  readonly status: ProjectStatus
}

export const PROJECTS: readonly Project[] = [
  { name: 'the commons', description: 'a place to meet, no feed, no algorithm', status: 'live' },
  { name: 'open tools', description: 'software we build and share', status: 'live' },
  { name: 'night school', description: 'learning from each other', status: 'soon' },
  { name: 'the archive', description: 'what we want to keep', status: 'soon' },
] as const

export const JOIN = {
  lead: 'The change is possible.',
  rest: ' Write to us and tell us how you think things should be. A person reads every message.',
} as const

export const CONTACT_EMAIL = 'hello@ensouled.org'

export const COPYRIGHT = '© 2026 ensouled'

export interface SocialLink {
  readonly label: string
  /** PLACEHOLDER. Real destinations are an unmet launch dependency (FR-027). */
  readonly href: string
}

export const SOCIAL_LINKS: readonly SocialLink[] = [
  { label: 'x', href: 'https://x.com/' },
  { label: 'linkedin', href: 'https://www.linkedin.com/' },
  { label: 'discord', href: 'https://discord.com/' },
] as const

export const LABELS = {
  projects: '/ projects',
  join: '/ join',
} as const
