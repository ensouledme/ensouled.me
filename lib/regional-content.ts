/**
 * Everything a regional page renders, in the region's own language.
 *
 * One record per region, under `lib/regions/`. The template
 * (`components/regional/regional-page.tsx`) renders whatever record it is
 * given, so adding a region is adding a record — never markup.
 *
 * Every field is verbatim design copy from `design/README.md` §Screens 3,
 * except three that the design does not supply and that were authored and
 * approved on 2026-09-14: `title`, `description`, and `toggle.names`. The
 * member list is deliberately not here — members belong to the community, not
 * to a region, and every page renders the same `MEMBERS`.
 *
 * Prose is split at its emphasis and link boundaries, the way `lib/content.ts`
 * splits the homepage intro, so the pieces concatenate back to the design
 * sentence character for character.
 */
export interface RegionalContent {
  /** BCP 47 primary language subtag for `<html lang>`. */
  readonly lang: string
  /** Document title — authored. */
  readonly title: string
  /** Meta description — authored. */
  readonly description: string
  readonly header: {
    /** The lowercase regional name at the left, linking to the page itself. */
    readonly name: string
    /**
     * The link back to the homepage's regions section. Named for its role —
     * the design calls it the "international" link — not its label, which
     * is the brand name.
     */
    readonly international: string
  }
  readonly breadcrumb: {
    /** Links to the homepage's regions section. */
    readonly regions: string
    /** Plain trailing text — the place name. */
    readonly place: string
  }
  readonly intro: {
    /** Emphasised, weight 500 — the regional name as it opens the paragraph. */
    readonly name: string
    readonly beforeLink: string
    /** Links to the homepage — the brand name, lowercase. */
    readonly link: string
    readonly afterLink: string
  }
  readonly join: {
    /** The section heading, e.g. `/ zapojte se`. */
    readonly label: string
    /** Emphasised (colour only). */
    readonly lead: string
    readonly rest: string
  }
  readonly footer: {
    /** The link back to the homepage. */
    readonly back: string
  }
  readonly toggle: {
    /** Bracketed label text for the theme the toggle switches to. */
    readonly labels: { readonly paper: string; readonly night: string }
    /** Accessible name for the same — authored (theme contract C6 as amended). */
    readonly names: { readonly paper: string; readonly night: string }
  }
}
