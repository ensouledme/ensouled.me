# Feature Specification: regions section and the Czech regional page

**Feature Branch**: `002-regions-czech-page`

**Created**: 2026-09-14

**Status**: Draft

**Input**: User description: "Read design/CHANGELOG.md (entry 2026-09-14) and reconcile the site with design/README.md: 1. Homepage: add the "/ regions" section between "/ projects" and "/ join" exactly per README §Screens 1.4 — same row pattern as projects, content-driven so adding a region is adding data. 2. Add the Czech regional page per README §Screens 3 (route /czechia or per our i18n convention), lang="cs", copy verbatim from README, header "oduševnělí" + "international" link, Czech theme-toggle labels [ papír ] / [ noc ], shared theme localStorage key. 3. Structure regional pages as a template (content in the local language, same tokens/layout) — more regions will follow. 4. Do not touch tokens (site-tokens.css unchanged) or existing copy elsewhere. Verify against design/screenshots/homepage-*.png and regional-cs-*.png in both themes."

## Context

The 2026-09-14 design handoff adds one thing to the site: regional versions. It introduces a
`/ regions` section on the homepage and a Czech regional page, "Oduševnělí", which is the template
for every regional page to come. The handoff changes no token values and no existing copy.

The same handoff also moved the palette out of the token table in `design/README.md` into
`design/site-tokens.css`. The automated check that keeps the handoff and the shipped palette in
agreement reads that table, so it now fails even though every value is unchanged. Reconciling the
site with the handoff therefore includes re-pointing that check at the handoff's new source, without
weakening it (see FR-028).

Everything in this spec builds on feature `001-homepage-two-themes`. Its theme contract
(`specs/001-homepage-two-themes/contracts/theme-contract.md`) was written as a cross-page contract
precisely for this moment, and this spec does not restate it — it requires that the new page honour
it.

## Clarifications

### Session 2026-09-14

- Q: Should the Czech page declare Czech as the language of the whole document, or only of the page content below the header? → A: The whole document. The root element declares `cs`, covering title, description, and all content; regional pages get their own page shell.
- Q: Do you approve the three authored Czech strings — title `oduševnělí`, description "česká část otevřené komunity ensouled, která přispívá k nové éře lidství.", toggle accessible name "přepnout na papír" / "přepnout na noc"? → A: Title and description approved as proposed. The toggle's accessible name is just "papír" / "noc" — the theme name itself, matching the visible label, not an action phrase. This is a deliberate exception to theme contract C6's "convey the action" wording for regional pages.
- Q: Should the homepage regions list support a "soon" status now, or only "live"? → A: Both now. A "soon" region renders muted with no link; the status is part of the region data from the start.
- (Post-implementation, 2026-09-14) The region code is `czechia`, not `cs`: routes are named by place, not language. Owner decision; FR-007 and the route assumption amended.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read about Oduševnělí in Czech and make contact (Priority: P1)

A Czech-speaking visitor arrives at the Czech regional page. In their own language they read what
Oduševnělí is, learn that it is the Czech part of the international ensouled community, and find a
single obvious way to get in touch. The page looks and feels exactly like the rest of the site:
the same typeface, the same two themes, the same quiet layout — only the language differs.

**Why this priority**: This is the first content on the site addressed to a specific community
in its own language. If only this story ships, a Czech reader can be sent a link and understand
everything without English.

**Independent Test**: Load the Czech page on a clean browser profile in the default theme and
confirm a Czech reader can state what Oduševnělí is, tell that it belongs to ensouled, and reach
the contact address — without following any link off the page.

**Acceptance Scenarios**:

1. **Given** a visitor on the Czech page, **When** the page loads, **Then** they see, in
   top-to-bottom order: the header, the breadcrumb, the intro paragraph, the join section, and the
   footer. There is no projects section.
2. **Given** the header, **When** the visitor reads it, **Then** the left side shows the lowercase
   name "oduševnělí" visually emphasised, and the right side shows the link "international"
   followed by the theme toggle.
3. **Given** the intro paragraph, **When** the visitor reads it, **Then** its copy matches
   `design/README.md` §Screens 3 verbatim, "Oduševnělí" is visually emphasised, and the word
   "ensouled" is a link that leads to the homepage.
4. **Given** the join section, **When** the visitor reads it, **Then** it is labelled
   `/ zapojte se`, its lead sentence "Změna je možná." is visually emphasised, and it lists the same
   members with the same contact links as the homepage's join section.
5. **Given** the join section, **When** the visitor selects a member's email address, **Then**
   their email client opens a new message addressed to that member.
6. **Given** the footer, **When** the visitor reads it, **Then** they see "© 2026 ensouled" and a
   single link "← zpět na ensouled" that leads to the homepage.
7. **Given** assistive technology or a browser that announces or translates text, **When** it
   reads the page, **Then** the page identifies its language as Czech, so Czech text is
   pronounced and treated as Czech.
8. **Given** a visitor whose browser blocks scripts, **When** the page loads, **Then** all content
   and links remain readable and usable in the default night theme.
9. **Given** any viewport from 320px wide upward, **When** the page loads, **Then** all content is
   readable with no horizontal scrolling.

---

### User Story 2 - Discover regional communities from the homepage (Priority: P2)

A visitor reading the homepage finds, after the projects section, a `/ regions` section that
lists the regional communities that exist — today, only the Czech one — and tells them how to
start one in their own country or language. Selecting the Czech region takes them to the Czech
page.

**Why this priority**: Without this, the Czech page is reachable only by a link someone was sent.
The regions section is how the site itself tells the rest of the world that regional
communities exist and are welcome.

**Independent Test**: Load the homepage and confirm the regions section sits between projects
and join, lists "Oduševnělí — Czechia, in Czech" as live, links the name to the Czech page, and
ends with the invitation to write to Vlad.

**Acceptance Scenarios**:

1. **Given** the homepage, **When** the page loads, **Then** the sections appear in this order:
   theme toggle, intro, projects, regions, join, footer.
2. **Given** the regions section, **When** the visitor reads it, **Then** it is labelled
   `/ regions`, separated from the projects section above by a hairline rule, and lists exactly one
   row: the name "Oduševnělí", the muted description "— Czechia, in Czech", and at the end of the
   row the status "live" in the live colour.
3. **Given** the regions row, **When** the visitor selects "Oduševnělí", **Then** they arrive at
   the Czech regional page.
4. **Given** the paragraph below the list, **When** the visitor reads it, **Then** it says "Want
   to start ensouled in your country or language? Write to Vlad." and "Vlad" is a link that opens
   their email client addressed to vlad@kahoun.info.
5. **Given** the Czech page, **When** the visitor selects "international" in the header or
   "regions" in the breadcrumb, **Then** they arrive at the homepage scrolled to the regions
   section.
6. **Given** the rest of the homepage, **When** it is compared with the page before this feature,
   **Then** the intro, projects, join, and footer are unchanged word for word — the projects
   section still says only that projects are coming soon.

---

### User Story 3 - Keep the chosen theme across pages (Priority: P3)

A visitor who chose the paper theme on the homepage follows the link to the Czech page and finds
it already in paper, from the first painted frame. The Czech page's toggle reads `[ noc ]`; they
press it, the page turns to night, and when they return to the homepage it is in night too. The
choice is one choice for the whole site.

**Why this priority**: A theme that reset between pages would read as breakage the moment the
site grew past one page. The site is usable without it, so it ships after the content.

**Independent Test**: Choose paper on the homepage, navigate to the Czech page, and confirm by
paint-time assertion that no night-theme frame is painted; toggle to night there, return to the
homepage, and confirm it renders night from the first frame.

**Acceptance Scenarios**:

1. **Given** a visitor who chose paper on the homepage, **When** they open the Czech page,
   **Then** it renders in paper from the first painted frame and the toggle reads `[ noc ]`.
2. **Given** the Czech page in night theme, **When** the visitor reads the toggle, **Then** it
   reads `[ papír ]`; **When** they activate it, **Then** the page switches to paper and the toggle
   reads `[ noc ]`.
3. **Given** a visitor who chose night on the Czech page, **When** they open the homepage,
   **Then** it renders in night from the first painted frame.
4. **Given** a visitor with no stored preference, **When** they open the Czech page, **Then** it
   renders in night.
5. **Given** the Czech page in either theme, **When** the theme changes, **Then** colours animate
   over the same short transition as the homepage, immediately when reduced motion is requested,
   and no element moves or resizes.
6. **Given** a visitor navigating by keyboard only, **When** they tab through the Czech page,
   **Then** the toggle receives a visible focus indicator and can be activated with Enter or
   Space, and its accessible name is in Czech and says what activating it does.

---

### User Story 4 - Add the next region by adding content (Priority: P4)

A maintainer wants to add a second regional community. They add one region to the list of regions
and one set of localised content for its page. The homepage's regions section gains a row and the
new regional page exists, with the same layout, tokens, and behaviour as the Czech one — without
touching any layout, style, or markup.

**Why this priority**: The handoff says more regions will follow. Making the second one cheap is
the point of building the first one as a template, but no visitor sees this story directly.

**Independent Test**: In a working copy, add a second region with placeholder localised content
and confirm that the homepage lists two rows in the order given and the second page renders with
identical structure to the Czech page, with only data changes in the diff.

**Acceptance Scenarios**:

1. **Given** a second region added as data, **When** the homepage renders, **Then** the regions
   section lists two rows in the order the data gives them, each with its own name, description,
   status, and destination.
2. **Given** a second region added as data, **When** its page renders, **Then** it has the same
   structure and styling as the Czech page, in that region's language, with its own header name,
   breadcrumb, intro, join label and copy, footer link label, toggle labels, title, and description.
3. **Given** a change to the member list, **When** either the homepage or any regional page
   renders, **Then** all of them show the updated members — the list has one source.
4. **Given** a region listed as live on the homepage, **When** its link is followed, **Then** a
   regional page exists at that destination. A region without a page cannot be listed as live.

---

### Edge Cases

- **Preference storage unavailable or blocked** on the Czech page: it renders in night, the toggle
  still switches the current page view, and no error is visible — exactly as on the homepage.
- **Stored preference is invalid**: treated as absent; the Czech page renders in night.
- **Scripts disabled**: the Czech page renders fully in night with all content and links usable.
  The toggle MUST be absent rather than present and inert, as on the homepage.
- **Direct arrival at the Czech page** with no prior visit to the homepage: the page stands alone;
  every link on it works and nothing assumes the visitor has been elsewhere on the site first.
- **Arrival at the homepage regions anchor** from the Czech page: the homepage opens scrolled to
  the regions section; if the visitor's stored theme is paper, that load also paints paper first.
- **Unknown region route** (a path that looks like a region but has no data): the site's existing
  not-found page is shown; no partial regional page renders.
- **Long Czech words and diacritics**: the intro wraps within the content column at every viewport
  from 320px upward; no glyph in the Czech copy falls back to a different typeface.
- **Region status "soon"**: a region may be listed before its page exists only with a "soon"
  status, rendered muted like a "soon" project, and its name MUST NOT be a link.
- **Very long viewport or zoom to 200%**: content remains within the centred column with no
  horizontal scrolling on either page.

## Requirements *(mandatory)*

### Functional Requirements

#### Homepage regions section

- **FR-001**: The homepage MUST present six regions in this order: theme toggle, intro, projects,
  regions, join, footer. This supersedes spec 001 FR-002's five.
- **FR-002**: The regions section MUST be labelled `/ regions`, MUST be separated from the section
  above by a hairline rule with the same spacing as the join section, and MUST list every region
  in the site's region data as one row each, in data order.
- **FR-003**: Each region row MUST place the region's name followed by its muted "— description"
  at the start of the row and its status at the end. A "live" status MUST be shown in the live
  colour and the name MUST link to that region's page. A "soon" status MUST be shown muted and the
  name MUST NOT be a link. This is the row pattern `design/README.md` §Screens 1.3 defines for
  projects; it is restored here for regions only — the projects list itself stays held back
  (FR-006).
- **FR-004**: The first and, at present, only region row MUST read "Oduševnělí — Czechia, in
  Czech" with status "live", the name linking to the Czech page.
- **FR-005**: Below the list the section MUST present the prose "Want to start ensouled in your
  country or language? Write to Vlad." in the same measure and line-height as the join paragraph,
  with "Vlad" a `mailto:` link to vlad@kahoun.info.
- **FR-006**: No other homepage copy or section changes. The projects section MUST still say only
  that projects are coming soon (spec 001 FR-004), the join section and footer MUST be unchanged,
  and the theme toggle labels MUST remain `[ paper ]` / `[ night ]`.

#### Czech regional page

- **FR-007**: The site MUST publish the Czech regional page at the path `/czechia`. (Amended
  2026-09-14; the first implementation used `/cs`. See Assumptions.)
- **FR-008**: The page MUST declare Czech as the language of the whole document — on the root
  element, so that the title, the description, and every piece of content are covered — so that
  assistive technology, spell-checkers, and translation features treat its text as Czech. Regional
  pages therefore have their own page shell rather than sharing the homepage's English one; the
  shell is part of the template (FR-018).
- **FR-009**: The page MUST present four regions in this order: header, breadcrumb and intro, join,
  footer. It MUST NOT contain a projects section.
- **FR-010**: The header MUST show, at the left, the lowercase name "oduševnělí" visually
  emphasised, not underlined, linking to the page itself; and, at the right, the link to the
  homepage, followed by the theme toggle. **Amended 2026-09-14**: that link reads "ensouled", not
  the handoff's "international" — the brand name says where the link goes — and it goes to the
  homepage top, like the footer, not to the regions section; the breadcrumb's "regions" (FR-011)
  keeps that target.
  This is a deliberate departure from the frozen copy (see FR-017 and Assumptions); the
  correction belongs with the exporter.
- **FR-011**: The breadcrumb MUST read `/ regions / česko`, with "regions" a link to the
  homepage's regions section and "česko" plain text.
- **FR-012**: The intro paragraph MUST match `design/README.md` §Screens 3 verbatim, with
  "Oduševnělí" visually emphasised like the brand name on the homepage and "ensouled" a link to the
  homepage.
- **FR-013**: The join section MUST be labelled `/ zapojte se`, MUST match the Czech copy in
  `design/README.md` §Screens 3 verbatim with its lead sentence visually emphasised, and MUST list
  the community's members from the same source as the homepage — same names, same links, same
  order.
- **FR-014**: The footer MUST show "© 2026 ensouled" and one link, "← zpět na ensouled", leading to
  the homepage. It MUST contain no other links and no online-visitor count.
- **FR-015**: The theme toggle on the Czech page MUST read `[ papír ]` when night is active and
  `[ noc ]` when paper is active, and its accessible name MUST be exactly "papír" when night is active
  and "noc" when paper is active — the theme name, matching the visible label. This is a deliberate
  exception, for regional pages only, to theme contract C6's rule that the accessible name conveys
  the action; the plan MUST record it in the contract. In every other respect it MUST behave exactly as the homepage toggle (theme contract C6).
- **FR-016**: The page MUST declare a document title and a meta description in Czech. These two
  strings and the toggle's accessible name are the only copy on the page not sourced from
  `design/README.md` — see Assumptions.
- **FR-017**: All visible copy on the page MUST match `design/README.md` §Screens 3 verbatim and
  MUST be frozen and machine-checked against the design source in the same way as the homepage's
  copy (spec 001 FR-003). The words "ensouled", "regions", and the copyright line are the same in
  both languages by design and are not translated. **Exception, 2026-09-14**: the header link to
  the homepage reads "ensouled" where the handoff says "international" (FR-010).

#### Regional page template

- **FR-018**: Regional pages MUST be produced from one shared template. A region's page is fully
  described by its data: route segment, document language, header name, breadcrumb name, intro,
  join label and copy, footer link label, toggle labels, accessible toggle name, document title,
  and meta description. The member list is shared, not part of region data.
- **FR-019**: Adding a region MUST require only adding data — one entry in the region list and one
  set of localised page content. It MUST NOT require new layout, styling, or markup.
- **FR-020**: The homepage regions list and the set of regional pages MUST derive from the same
  region data, so that a region listed as live always has a page and a page always has a row.
- **FR-021**: Every regional page MUST use the same tokens, typeface, type scale, spacing, and
  layout as the project-subpage template in `design/README.md` §Screens 2 — header with the
  80px margin below it, 17px intro at line-height 1.9, hairline-top join section, hairline-top
  footer — and MUST introduce no new colours, sizes, or components.

#### Theming across pages

- **FR-022**: Every regional page MUST honour the theme contract in full: the same storage key
  `ensouled-theme`, the same resolution rule, the same document attribute, and the same pre-paint
  boot behaviour. A theme chosen on any page MUST be the theme every other page paints first.
- **FR-023**: A theme change on a regional page MUST animate over the same transition as the
  homepage, MUST be immediate under reduced motion, and MUST cause no layout shift.
- **FR-024**: With scripts disabled, a regional page MUST render fully in night with all content
  and links usable, and the toggle MUST be absent.

#### Presentation and accessibility

- **FR-025**: The Czech page in each theme MUST match the corresponding `regional-cs-*.png`
  screenshot in `design/screenshots/` for the region the screenshot covers. The homepage regions
  section has no screenshot coverage (see Assumptions) and MUST match the regions block of the
  homepage design reference `design/Ensouled Site.dc.html` and `design/README.md` §Screens 1.4.
- **FR-026**: Both pages MUST meet every accessibility requirement spec 001 sets for the homepage
  (FR-022 to FR-025 there): keyboard operability with visible focus, no horizontal scrolling from
  320px and at 200% zoom, 4.5:1 contrast in both themes, and structure conveyed through semantic
  landmarks and headings.
- **FR-027**: Links on both pages MUST follow the site's link style: underlined, thicker underline
  on hover, no colour or position change. The header name on a regional page is the one link that
  is not underlined, matching the design.

#### Design-source sync

- **FR-028**: The automated check that the handoff's palette and the shipped palette agree, and
  that both meet WCAG AA, MUST keep running and MUST read the handoff's declared single source of
  truth, which this handoff moved from the token table in `design/README.md` to
  `design/site-tokens.css`. The check MUST fail if the two sources disagree on any of the seven
  tokens in either theme. It MUST NOT be weakened, and no token value MUST change: the handoff's
  values are identical to what ships (verified 2026-09-14).
- **FR-029**: The frozen-copy check MUST cover the regions section strings and every Czech string,
  asserting each against `design/README.md` verbatim.
- **FR-030**: The voice rule that "ensouled" is always lowercase MUST hold in the Czech copy too.
  The regional name "Oduševnělí" follows the design: capitalised in prose and in the homepage row,
  lowercase in the regional header. The voice check MUST accommodate this without exempting the
  brand name.

### Key Entities

- **Region**: a regional community listed on the homepage. Has a name, a short description, a
  status — "live" or "soon", both supported from the start (Clarifications) — and, when live, the
  route of its page. Regions are ordered as
  listed. Today there is one: Oduševnělí, Czechia, in Czech, live, at `/czechia`.
- **Regional page content**: the full set of localised strings a regional page needs (FR-018),
  keyed to its region. Every visible string except the shared member list and the copyright line
  is in the region's language and comes verbatim from the design source.
- **Member**: unchanged from spec 001. One shared list, rendered on the homepage and on every
  regional page.
- **Theme preference**: unchanged from spec 001. One value per browser, now read by every page.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A Czech reader can state what Oduševnělí is, tell that it is part of ensouled, and
  locate the contact address within 60 seconds of the Czech page loading, without leaving it.
- **SC-002**: 100% of the visible copy in the homepage regions section and on the Czech page
  matches `design/README.md` character for character, excluding the three authored strings named
  in FR-016.
- **SC-003**: A visitor with a stored paper preference sees zero night-theme frames across 20
  consecutive measured loads of the Czech page, and zero across 20 loads of the homepage after
  choosing night on the Czech page.
- **SC-004**: Both pages render in both themes with zero automated accessibility violations, and
  every text element measures at least 4.5:1 contrast against its background.
- **SC-005**: Adding a second region touches only data: the change adds no lines to any layout,
  style, or markup file, and the homepage row count equals the number of regions in the data.
- **SC-006**: Both pages are fully readable and their links usable with scripts disabled, at
  every viewport width from 320px upward.
- **SC-007**: Every homepage check that passed before this feature still passes, and the palette
  agreement check passes against the handoff's new token source with every value unchanged.
- **SC-008**: The Czech page reaches its largest contentful paint within 2.5 seconds and responds
  to the theme toggle within 200 milliseconds at the 75th percentile, and adds no client-side
  script beyond what the homepage already ships.
- **SC-009**: Every interactive element on both pages can be reached and operated using only a
  keyboard, in a single pass, with the focus position visible at all times.
- **SC-010**: From the Czech page, both "international" and "regions" land on the homepage with
  the regions section in view, and from the homepage row "Oduševnělí" lands on the Czech page, in
  100% of attempts in both themes.

## Assumptions

- **The route is `/czechia` (amended 2026-09-14; was `/cs`).** The site has no i18n convention yet
  — it has had one page. The handoff names `/cs` or an equivalent route. The first
  implementation used `cs`, the language code; the owner then chose the country name, so a
  region's code is the place, not the language, and two regions sharing a language never
  collide. The document language stays `cs` (FR-008); the code and the language are independent
  fields. The handoff's screenshot names (`regional-cs-*.png`) still say `cs` and are not
  renamed — `design/` is read-only.
- **The homepage screenshots do not show the regions section.** Both `homepage-*.png` are 924×540
  and still end partway through the four-row projects list, exactly as the previous export did.
  They provide no reference for the regions section, join, or footer, so the regions section is
  verified against the design HTML and the README text (FR-025). The regional screenshots cover
  the header through the first two lines of the join paragraph, in both themes.
- **The screenshots still show the four-row projects list.** It remains held back per spec 001
  FR-004 and CLAUDE.md; the user's instruction not to touch existing copy confirms this. The row
  pattern those rows used returns to the page for regions only. Restoring the projects list is a
  separate, deliberate decision and is not implied by this feature.
- **The Czech page is a regional page, not a translation.** It has its own copy, its own name, no
  projects section, and no one-to-one relationship with the homepage. So the two pages are not
  declared as language alternates of each other, and the site MUST NOT redirect visitors to a
  regional page based on browser language. The homepage stays the international entry point.
- **Three strings are authored, not sourced.** `design/README.md` covers only visible page content,
  so the Czech page's document title, meta description, and the toggle's accessible name have no
  source there. They are authored here as: title `oduševnělí`; description "česká část otevřené
  komunity ensouled, která přispívá k nové éře lidství." — lifted from the intro's opening clause,
  matching how spec 001 FR-028 derived the homepage description; accessible toggle name
  "papír" / "noc". All three were approved by the copy owner on 2026-09-14 (see Clarifications).
- **The header link home reads "ensouled" (2026-09-14).** The handoff labels it "international".
  After implementation the label was changed to the brand name: it says where the link goes, and
  it is the same word on every regional page in every language. This is a content decision taken
  after the handoff, not an error in it; `design/` is not edited and a re-export will keep saying
  "international".
- **Brand words stay in English on the Czech page.** "ensouled", "regions" in the breadcrumb, and
  "© 2026 ensouled" appear untranslated in the design. They are proper nouns and
  navigation labels shared across the site and are not marked as a different language within the
  page.
- **The header name links to the page itself.** The design has "oduševnělí" link to the regional
  page it sits on, mirroring how "ensouled" in the project-subpage header links home. It is kept
  for template consistency: on every subpage the header name is the page's own home.
- **The online-visitor count stays omitted.** The regional footer in the design carries no count,
  and the homepage's remains omitted per spec 001.
- **The token values did not change.** `design/site-tokens.css` carries the same fourteen values
  as `lib/tokens.ts`, including the two paper corrections from spec 001 FR-024. The failing
  design-sync test (two assertions, observed 2026-09-14) fails only because the README no longer
  contains the table it parses. FR-028 re-points the check; it does not relax it.
- **The "Earlier" changelog items are already reflected.** The paper `muted`/`live` darkening, the
  removal of official social links, and the member contact list in join all shipped with spec 001.
  Only the 2026-09-14 entry is new work.
- **`design/` remains read-only.** The handoff's design-tool link targets (`Oduševnělí.dc.html`)
  are prototype artefacts; the real destination is the route. The re-worded quick reference in
  `design/design-system/SKILL.md` is still advisory and unchanged in substance for this site.

## Out of Scope

- Restoring the four-row projects list on the homepage.
- The project subpage ("the commons") and any projects section on regional pages.
- Content for any region other than Czechia. The template is in scope; further regions are data
  added later.
- Language detection, redirects, or a language switcher beyond the "international" link.
- The online-visitor count.

## Dependencies

- ~~**Copy-owner sign-off** on the three authored Czech strings in FR-016~~ — **resolved
  2026-09-14** in the clarification session.
