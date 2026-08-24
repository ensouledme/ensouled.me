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
  rest:
    ' There is no headquarters and no official account — ensouled is independent people talking' +
    ' to each other. Write to one of us and tell us how you think things should be.',
} as const

export const COPYRIGHT = '© 2026 ensouled'

export interface MemberLink {
  readonly label: string
  readonly href: string
}

export interface Member {
  readonly name: string
  readonly links: readonly MemberLink[]
}

/**
 * The community has no official accounts. Contact is a list of the people in
 * it, each with their own links — which is the point the join copy makes.
 *
 * Shaped so that adding a member is adding content and nothing else: append an
 * entry here and the section renders it.
 */
export const MEMBERS: readonly Member[] = [
  {
    name: 'Vlad',
    links: [
      { label: 'vlad@kahoun.info', href: 'mailto:vlad@kahoun.info' },
      { label: 'x', href: 'https://x.com/vlad_kahoun' },
      { label: 'linkedin', href: 'https://www.linkedin.com/in/kahoun/' },
    ],
  },
] as const

export const LABELS = {
  projects: '/ projects',
  join: '/ join',
} as const
