# Feature Specification: ensouled homepage with night and paper themes

**Feature Branch**: `001-homepage-two-themes`

**Created**: 2026-08-23

**Status**: Draft

**Input**: User description: "Build the ensouled community website specified in design/README.md — now only one page: homepage, two themes (night default, paper), theme toggle persisted in localStorage and applied before first paint. Screenshots in design/screenshots/ are the acceptance reference for both themes. Make a new feature branch for each spec first."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Understand ensouled and make contact (Priority: P1)

A first-time visitor arrives at the homepage. They read a short intro explaining what ensouled
is and why it exists, learn that the community's projects are not yet ready to be read about, and
find a single obvious way to get in touch. Nothing competes for their attention: no images, no
navigation menu, no calls to action beyond writing an email.

**Why this priority**: This is the entire public face of the community at launch. If only this
story ships, ensouled has a working website that explains itself and collects inbound interest.
Every other story is an enhancement on top of it.

**Independent Test**: Load the homepage on a clean browser profile in the default theme and
confirm a reader can state what ensouled is, tell that projects are coming but not yet listed,
and reach the contact address — without following any link off the page.

**Acceptance Scenarios**:

1. **Given** a first-time visitor on the homepage, **When** the page loads, **Then** they see, in
   top-to-bottom order: the intro paragraph, the projects section, the join section, and the
   footer. (The theme toggle sits above the intro once User Story 2 ships; it is not part of this
   story's content and its absence does not fail this scenario.)
2. **Given** the intro paragraph, **When** the visitor reads it, **Then** the copy matches
   `design/README.md` verbatim and the brand name "ensouled" is visually emphasized relative to
   the surrounding sentence.
3. **Given** the projects section, **When** the visitor reads it, **Then** it is preceded by the
   label `/ projects` and states that projects are coming soon. It lists no projects and offers
   nothing to click. (Amended 2026-08-25 — see FR-004.)
4. **Given** the join section, **When** the visitor selects a member's email address, **Then**
   their email client opens a new message addressed to that member.
5. **Given** the footer, **When** the visitor reads it, **Then** they see the copyright line
   "© 2026 ensouled" and no links — the community has no official accounts.
6. **Given** a visitor whose browser blocks scripts, **When** the page loads, **Then** all content
   and links remain readable and usable in the default theme.
7. **Given** any viewport from 320px wide upward, **When** the page loads, **Then** all content
   is readable with no horizontal scrolling.

---

### User Story 2 - Switch between night and paper themes (Priority: P2)

A visitor who finds the default dark presentation uncomfortable — or simply prefers a light one —
selects the theme toggle at the top of the page and the entire page switches to the other theme
in a single smooth transition. The toggle names the theme it will switch *to*, so its effect is
predictable before it is pressed.

**Why this priority**: Reading comfort on a text-only site is the primary accessibility and
usability lever available. It is meaningful on its own even if the choice is forgotten between
visits.

**Independent Test**: Load the homepage, activate the toggle, and confirm every text and
background colour changes to the other theme's palette and the toggle's own label flips —
verified against both homepage screenshots.

**Acceptance Scenarios**:

1. **Given** the homepage in night theme, **When** the visitor activates the toggle, **Then** the
   page switches to paper theme and the toggle label changes from `[ paper ]` to `[ night ]`.
2. **Given** the homepage in paper theme, **When** the visitor activates the toggle, **Then** the
   page switches to night theme and the toggle label changes from `[ night ]` to `[ paper ]`.
3. **Given** either theme, **When** the theme changes, **Then** background and text colours
   animate over a single short transition rather than changing instantly, and no layout shift
   occurs — text positions and page height are identical in both themes.
4. **Given** a visitor navigating by keyboard only, **When** they tab to the toggle, **Then** it
   receives a visible focus indicator and can be activated with Enter or Space.
5. **Given** a visitor who has requested reduced motion at the operating-system level, **When**
   the theme changes, **Then** the colour transition is suppressed and the change is immediate.
6. **Given** the rendered page in each theme, **When** it is compared against the corresponding
   screenshot in `design/screenshots/`, **Then** colours, type, and spacing match for the region
   the screenshot covers.

---

### User Story 3 - Return and find the chosen theme already applied (Priority: P3)

A visitor who chose paper theme on an earlier visit returns to the homepage. The page renders in
paper theme from the very first frame — they never see a flash of the night theme before their
preference is applied.

**Why this priority**: Persistence turns a one-off preference into a remembered one, and the
absence of a flash is what makes it feel like the site simply knows. The site is usable without
this, so it ships last.

**Independent Test**: Choose paper theme, close the tab, reopen the homepage, and confirm — by
frame-by-frame capture or a paint-time assertion — that no night-theme frame is ever painted.

**Acceptance Scenarios**:

1. **Given** a visitor who selected paper theme, **When** they reload the homepage, **Then** it
   renders in paper theme.
2. **Given** a visitor who selected paper theme, **When** the page loads, **Then** the first
   painted frame is already in paper theme — no night-theme frame is painted at any point.
3. **Given** a visitor with no stored preference, **When** they load the homepage for the first
   time, **Then** it renders in night theme.
4. **Given** a visitor who selected paper theme and then switched back to night, **When** they
   reload, **Then** it renders in night theme.

---

### Edge Cases

- **Preference storage unavailable or blocked** (private browsing, storage disabled, quota
  exceeded): the page MUST render in the default night theme and the toggle MUST still switch
  themes for the current page view. Neither reading nor writing the preference may produce a
  visible error or block rendering.
- **Stored preference is invalid** (an unrecognised value, an empty string, or data written by
  another tool): the page MUST treat it as absent and render the default night theme.
- **Scripts disabled**: the page MUST render fully in the default night theme with all content and
  links usable. The toggle, which cannot function, MUST NOT be presented as an operable control
  that silently does nothing.
- **Preference changed in another tab**: behaviour is unspecified and out of scope; a single open
  tab need not observe another tab's change until it is reloaded.
- **Operating-system light-mode preference**: does not affect the default — see Assumptions.
- **Very long viewport or zoom to 200%**: content remains within the centred column with no
  horizontal scrolling.

## Requirements *(mandatory)*

### Functional Requirements

#### Page content

- **FR-001**: The site MUST publish exactly one page, the homepage, at the site root. No project
  subpage is in scope for this feature.
- **FR-002**: The homepage MUST present five regions in this order: theme toggle, intro, projects,
  join, footer. The theme toggle region is delivered by FR-011; the four content regions and their
  relative order are independently satisfiable without it.
- **FR-003**: All visible copy MUST match `design/README.md` verbatim, including the brand name
  rendered in lowercase as "ensouled" in every occurrence. **Exception, 2026-08-25**: the projects
  section, whose copy is authored here per FR-004 because the design's four-row index is held back.
  Every other string remains frozen and machine-checked against the design source.
- **FR-004**: ~~The projects section MUST be labelled `/ projects` and MUST list the four projects
  with the names, descriptions, and statuses given in `design/README.md`, in that order.~~
  **Amended 2026-08-25.** The projects section MUST be labelled `/ projects` and MUST state that
  projects are coming soon. It MUST NOT name or list any project. The four-row index in
  `design/README.md` D4 is held back until the projects themselves are ready to be read about; this
  is the one place where the page departs from the frozen design copy (see FR-003 and Assumptions).
- **FR-005**: ~~Each project row MUST place the project name and description at the start of the row
  and its status at the end, with a "live" status visually distinguished from a "soon" status by
  colour.~~ **Withdrawn 2026-08-25** along with FR-004's list. There are no project rows, so there
  is no row layout and no `live`/`soon` status to distinguish. The `live` token remains specified by
  FR-024 and contrast-gated, so restoring the list restores this requirement unchanged.
- **FR-006**: The join section MUST be labelled `/ join`, MUST present its lead sentence with
  visual emphasis, and MUST list the community's members. Each member is a name followed by their
  own contact links; at least one member MUST offer a `mailto:` address. The list MUST be
  structured so that adding a member is adding content and nothing else.
- **FR-007**: The footer MUST show the copyright line and MUST NOT contain any links. The community
  has no official accounts; personal contacts belong in the join section.
- **FR-008**: The homepage MUST NOT contain images, icons, or decorative graphics of any kind.
- **FR-028**: The page MUST declare a document title and a meta description. Both follow the voice
  rules (lowercase "ensouled", sentence case, no marketing words). These two strings are the only
  copy on the page not sourced from `design/README.md` — see Assumptions.

#### Theming

- **FR-009**: The site MUST support exactly two themes, "night" and "paper", each defined by the
  seven-token palette in `design/README.md` (background, body, strong, muted, rule, link, live).
- **FR-010**: Night MUST be the theme presented to any visitor with no stored, valid preference.
- **FR-011**: A visitor MUST be able to switch between the two themes from a control on the
  homepage, whose label names the theme that activating it will switch to.
- **FR-012**: A theme choice MUST persist across page loads and browser sessions on the same
  browser, under the storage key `ensouled-theme` with the values `night` or `paper`.
- **FR-013**: The stored preference MUST be applied before the first frame is painted, so that no
  visitor ever sees a frame in a theme other than their stored one.
- **FR-014**: An absent, unreadable, or unrecognised stored preference MUST resolve to the night
  theme without error.
- **FR-015**: A theme change MUST animate background and text colour over a single short
  transition, and MUST be immediate when the visitor has requested reduced motion.
- **FR-016**: The two themes MUST be visually identical in layout — switching themes MUST NOT
  change the position or size of any element.

#### Presentation

- **FR-017**: The page MUST use a single typeface across all text, with no fallback to a
  differently-proportioned font causing a visible reflow after load.
- **FR-018**: The content column MUST be centred and constrained to a maximum readable width, with
  the padding and section rhythm given in `design/README.md`.
- **FR-019**: Separators between sections MUST be single hairline rules; the page MUST use no
  cards, shadows, or rounded corners.
- **FR-020**: Links MUST be underlined by default, MUST thicken their underline on hover, and MUST
  NOT change colour or position on hover.
- **FR-021**: The rendered page in each theme MUST match the corresponding screenshot in
  `design/screenshots/` for the region that screenshot covers.

#### Accessibility

- **FR-022**: Every interactive element MUST be reachable and operable by keyboard alone, with a
  visible focus indicator.
- **FR-023**: The page MUST be readable with no horizontal scrolling at viewport widths from 320px
  upward and at 200% zoom.
- **FR-024**: All text MUST meet WCAG 2.1 AA contrast (4.5:1 for normal-size text) against its
  background in both themes. The paper theme's `muted` and `live` tokens MUST use the corrected
  values `#6f6f5c` (5.01:1) and `#00785d` (5.34:1), darkened from the original design values
  `#8a8a72` (3.45:1) and `#00a37f` (3.14:1), which fail. All other tokens in both themes already
  pass and MUST NOT change. `design/README.md` and the design reference files adopted both
  corrected values on 2026-08-23, so the design source and this spec now agree — an implementation
  reading either one gets the accessible palette.
- **FR-025**: The page MUST convey its structure through semantic document landmarks and headings,
  not through visual styling alone.

#### Content dependencies

- **FR-026**: The projects section MUST contain no links while no project subpage is in scope.
  **Amended 2026-08-25**: originally this required the name "the commons" to render as plain text
  rather than the link the screenshots show. With the list itself withdrawn (FR-004) the section has
  no names to link, and the requirement now governs the section as a whole.
- **FR-027**: Every member contact link MUST point to a real destination, never a bare platform
  homepage. Enforced by `scripts/check-launch-ready.mjs` on the deploy path.

### Key Entities

- **Theme preference**: a single value belonging to one visitor's browser, holding either "night"
  or "paper". It has no server-side representation, is never transmitted, and is not tied to any
  identity. Its absence is meaningful and resolves to "night".

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time reader can state what ensouled is, tell that its projects are coming
  but not yet listed, and locate the contact address within 60 seconds of the page loading.
- **SC-002**: 100% of the page's visible copy matches the source copy in `design/README.md`
  character for character, excluding the projects section authored under FR-004.
- **SC-003**: Both themes render with zero automated accessibility violations, and every text
  element measures at least 4.5:1 contrast against its background in both themes.
- **SC-004**: A returning visitor with a stored paper preference sees zero frames in the night
  theme across 20 consecutive measured page loads.
- **SC-005**: Switching themes produces no measurable layout shift — cumulative layout shift
  attributable to the theme change is 0.
- **SC-006**: The page is fully readable and its links usable with scripts disabled, at every
  viewport width from 320px upward.
- **SC-007**: The page reaches its largest contentful paint within 2.5 seconds and responds to the
  theme toggle within 200 milliseconds, at the 75th percentile.
- **SC-008**: Every interactive element on the page can be reached and operated using only a
  keyboard, in a single pass, with the focus position visible at all times.

## Assumptions

- **Scope narrowed to one page.** `design/README.md` describes a homepage *and* a "the commons"
  project subpage. This feature covers the homepage only, per the feature description. The subpage
  design file and its two screenshots remain in the repository as reference for later work.
- **Screenshots are a partial reference.** Both homepage screenshots are 924×540 and end partway
  through the projects list, so they provide no visual reference for the join section or the
  footer. Those two regions are specified by `design/README.md` text alone. (The files also carry
  a `.png` extension but contain JPEG data; this affects only how they are opened, not their use
  as reference.)
- **Night is the default regardless of operating-system preference.** Both `design/README.md` and
  the feature description state night as the default. This is a deliberate departure from
  Constitution Principle IV's requirement to honour `prefers-color-scheme`: a first-time visitor
  whose system requests light mode still receives night. The toggle remains available.
- **The online-visitor count is omitted.** `design/README.md` shows "42 people online" in the
  footer but calls it a static placeholder to be wired to real presence data or removed, and no
  presence data source is in scope. Displaying a fabricated count would misrepresent the community,
  so the footer omits it. Adding it later is a separate feature.
- **Social link destinations are a content dependency.** The three footer links are specified as
  labels with placeholder destinations. Real URLs must be supplied before the page is published;
  until then the labels render but the page is not launch-ready. This is tracked as FR-027 rather
  than a blocking clarification.
- **Two paper tokens were corrected for contrast.** As originally designed, the paper theme's
  `muted` (`#8a8a72`) and `live` (`#00a37f`) failed WCAG AA for normal-size text on the `#FFFFD8`
  background, at 3.45:1 and 3.14:1. FR-024 darkens both to clear 4.5:1 with margin; accessibility
  was chosen over exact palette fidelity. `design/README.md` and the design reference files have
  since adopted the corrected values, so the design source no longer carries the failing pair and
  the next page inherits the accessible ones automatically.
- **The projects index is held back (2026-08-25).** `design/README.md` D4 lists four projects with
  descriptions and `live`/`soon` statuses, and calls all copy final. The page now says only that
  projects are coming soon: the projects are not ready to be read about, and naming them with no
  subpage behind them promises more than exists. This is a content decision taken after the design
  handoff, not an error in it — the correction belongs with the exporter, and `design/` is never
  hand-edited. Restoring the list is re-adding content: the design source, the token, and the row
  layout it needs are all still specified here.
- **The screenshots are stale in two respects.** They show the four-row projects list withdrawn by
  FR-004, and they show "the commons" as a link, which FR-026 forbids. The paper screenshots were regenerated on 2026-08-23 with the corrected `muted`
  and `live` colours, so they now match FR-024. Where the screenshots and FR-004 or FR-026
  disagree, the requirements govern; the screenshots are authoritative for everything else they
  cover.
- **Copy is final and frozen, with two exceptions.** All visible strings, including the 2026
  copyright year and the member contact details, are taken verbatim from `design/README.md`
  and are not subject to editorial change in this feature. The first exception is the projects
  section (FR-004, amended 2026-08-25). The second is FR-028's document title
  and meta description, which have no source in `design/README.md` because the design covers only
  visible page content. They are authored here as `ensouled` and "an open community contributing to
  a new era of humanity." — the latter lifted from the intro's opening clause so the two stay
  consistent. Both need sign-off from the copy owner.
- **No data collection.** The page has no forms, no analytics, no cookies, and no server-side
  state. The only stored value is the visitor's own theme preference, held in their browser.
- **Design-system precedence.** Where `design/design-system/SKILL.md` and `design/README.md`
  conflict on typography and palette, `design/README.md` and the screenshots govern this page, per
  the feature description naming the screenshots as the acceptance reference. See Dependencies.

## Dependencies

- ~~**Real social URLs**~~ — **resolved 2026-08-24.** "x" and "linkedin" point at real
  destinations; discord is omitted until the server exists (FR-027 closed).
- **Resolution of the design-source conflict.** `design/design-system/SKILL.md` specifies Fraunces
  + Inter + JetBrains Mono on a `#FAF7F1` / `#1A1714` palette, while `design/README.md` specifies
  JetBrains Mono alone on `#FFFFD8` / `#0E0E12`. Constitution Principle V makes both authoritative
  over overlapping concerns and provides no tiebreaker. This spec follows `design/README.md`; the
  constitution needs a precedence clause so the conflict does not recur on the next page.
