/**
 * Every page the cross-cutting E2E suites run over.
 *
 * The theme, accessibility, CSP, responsive, and no-JS guarantees are
 * site-wide, so their specs iterate this list rather than being copied per
 * page. Adding a page to the site means adding an entry here.
 */
export interface PageUnderTest {
  /** The path to `goto`. */
  readonly path: string
  /** Expected `<html lang>`. */
  readonly lang: string
  /** Expected document title. */
  readonly title: string
  /** Expected `<meta name="description">` content. */
  readonly description: string
  /** Matches the theme toggle's accessible name in either theme. */
  readonly toggleName: RegExp
  /**
   * How many Tab presses from page load reach the toggle. The homepage puts
   * it first; regional pages put it third, after the header name and the
   * "international" link (contract E2).
   */
  readonly toggleTabStop: number
  /** The bracketed label text for the theme the toggle switches *to*. */
  readonly labels: { readonly paper: string; readonly night: string }
}

export const PAGES: readonly PageUnderTest[] = [
  {
    path: '/',
    lang: 'en',
    title: 'ensouled',
    description: 'an open community contributing to a new era of humanity.',
    toggleName: /theme/i,
    toggleTabStop: 1,
    labels: { paper: 'paper', night: 'night' },
  },
  {
    path: '/czechia',
    lang: 'cs',
    title: 'oduševnělí',
    description: 'česká část otevřené komunity ensouled, která přispívá k nové éře lidství.',
    toggleName: /^(papír|noc)$/,
    toggleTabStop: 3,
    labels: { paper: 'papír', night: 'noc' },
  },
]
