import type { RegionalContent } from '@/lib/regional-content'

/**
 * Oduševnělí — the Czech regional page. Copy verbatim from design/README.md
 * §Screens 3; do not "fix" the punctuation. The em dashes, the leading spaces
 * on `beforeLink` and `rest`, and the `←` in the footer link are intentional.
 *
 * `title`, `description`, and `toggle.names` are authored, not sourced —
 * approved by the copy owner on 2026-09-14 (spec FR-016, clarification 2).
 */
export const CS_CONTENT: RegionalContent = {
  lang: 'cs',
  title: 'oduševnělí',
  description: 'česká část otevřené komunity ensouled, která přispívá k nové éře lidství.',
  header: {
    name: 'oduševnělí',
    international: 'international',
  },
  breadcrumb: {
    regions: 'regions',
    place: 'česko',
  },
  intro: {
    name: 'Oduševnělí',
    beforeLink: ' jsou česká část otevřené komunity ',
    link: 'ensouled',
    afterLink:
      ', která přispívá k nové éře lidství. Dnešní svět staví někdo jiný a na náš názor se' +
      ' neptá. Stavíme takový, který se ptá — svět podle vašich představ, aby dával smysl lidem,' +
      ' kteří v něm žijí. Krok za krokem, otevřeně.',
  },
  join: {
    label: '/ zapojte se',
    lead: 'Změna je možná.',
    rest:
      ' Nemáme centrálu ani oficiální účet — jsme nezávislí lidé, kteří spolu mluví. Napište' +
      ' některému z nás a řekněte, jak by podle vás věci měly vypadat.',
  },
  footer: {
    back: '← zpět na ensouled',
  },
  toggle: {
    labels: { paper: 'papír', night: 'noc' },
    names: { paper: 'papír', night: 'noc' },
  },
}
