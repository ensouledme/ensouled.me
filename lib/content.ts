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
    " will be an open community contributing to a new era of humanity. Today's world is built by" +
    " someone else, and it doesn't ask for our feedback. We are building one that does — a world" +
    ' shaped by your views, so it makes sense to you, yet one of shared' +
    ' understanding where people are united in their differences.' +
    ' Step by step, in the open.' +
    ' This site is text. It will grow.',
} as const

/**
 * The projects index is held back until the projects themselves are ready to
 * be read about, so the section announces them instead of listing them. This
 * replaces the four-row list in design/README.md D4 — see CLAUDE.md.
 */
export const PROJECTS_NOTE = 'Projects are coming soon.'

export const JOIN = {
  lead: 'The change is possible.',
  rest:
    ' There will be no headquarters and no official account — ensouled will be independent people' +
    ' talking' +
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

/**
 * The invitation under the regions list — design/README.md §Screens 1.4.
 * Split at the link so the pieces concatenate back to the sentence exactly.
 */
export const REGIONS_INVITE = {
  before: 'Want to start ensouled in your country or language? Write to ',
  link: 'Vlad',
  after: '.',
  href: 'mailto:vlad@kahoun.info',
} as const

export const LABELS = {
  projects: '/ projects',
  regions: '/ regions',
  join: '/ join',
} as const
