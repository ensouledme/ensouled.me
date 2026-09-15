import type { RegionalContent } from '@/lib/regional-content'

/**
 * Oduševnělí — the Czech regional page. Copy verbatim from design/README.md
 * §Screens 3; do not "fix" the punctuation. The em dashes, the leading spaces
 * on `beforeLink` and `rest`, and the `←` in the footer link are intentional.
 *
 * `title`, `description`, and `toggle.names` are authored, not sourced —
 * approved by the copy owner on 2026-09-14 (spec FR-016, clarification 2).
 */
export const CZECHIA_CONTENT: RegionalContent = {
  lang: 'cs',
  title: 'oduševnělí',
  description: 'česká část otevřené komunity ensouled, která přispívá k nové éře lidství.',
  header: {
    name: 'oduševnělí',
    // The handoff labels this link "international". It reads "ensouled"
    // since 2026-09-14 — the brand name says where the link goes better than
    // a category word does. A departure from the frozen copy, like the
    // projects note; the correction belongs with the exporter, and a
    // re-export will keep saying "international". See CLAUDE.md.
    international: 'ensouled',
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
      ', která přispívá k nové éře lidství. Pojdmě začít v naší společnosti, organizacích' +
      ' a prostředí využívat nástroje, principy a technologie, které nás nerozdělují,' +
      ' ale spojují. Ukažme novou cestu k opravdovému světu a jako první' +
      ' vybudujme šťastnější a lépe spolupracující společnost založenou' +
      ' na osobní energii každého člověka, hlubším uvědomění a pochopení,' +
      ' která se stane inspirací pro ostatní země, společnosti a komunity.',
  },
  join: {
    label: '/ zapojte se',
    lead: 'Změna je možná.',
    rest:
      ' Nemáme jedno sídlo ani oficiální účet — jsme nezávislí lidé, kteří spolu mluví. Napište' +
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
