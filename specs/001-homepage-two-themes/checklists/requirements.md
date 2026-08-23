# Specification Quality Checklist: ensouled homepage with night and paper themes

**Purpose**: Validate specification completeness and quality before proceeding to planning
**Created**: 2026-08-23
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] No implementation details (languages, frameworks, APIs)
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders
- [x] All mandatory sections completed

## Requirement Completeness

- [x] No [NEEDS CLARIFICATION] markers remain
- [x] Requirements are testable and unambiguous
- [x] Success criteria are measurable
- [x] Success criteria are technology-agnostic (no implementation details)
- [x] All acceptance scenarios are defined
- [x] Edge cases are identified
- [x] Scope is clearly bounded
- [x] Dependencies and assumptions identified

## Feature Readiness

- [x] All functional requirements have clear acceptance criteria
- [x] User scenarios cover primary flows
- [x] Feature meets measurable outcomes defined in Success Criteria
- [x] No implementation details leak into specification

## Notes

All items pass. Both clarifications were resolved on 2026-08-23:

- **Q1 (FR-026)** — "the commons" renders as **plain text**, not a link, while its subpage is out
  of scope.
- **Q2 (FR-024)** — the paper theme's two failing tokens are **darkened** to meet WCAG AA:
  `muted` `#8a8a72` → `#6f6f5c` (3.45:1 → 5.01:1) and `live` `#00a37f` → `#00785d`
  (3.14:1 → 5.34:1). Accessibility took precedence over exact palette fidelity. Both values were
  adopted upstream into `design/README.md` on 2026-08-23.

Consequences to carry into planning:

- The homepage screenshots are **stale in one respect** — they show "the commons" underlined. The
  paper screenshots were regenerated with the corrected colours on 2026-08-23. They remain the
  acceptance reference for everything else.
- **FR-027** — real social URLs for "x", "linkedin", and "discord" are a content dependency
  required before public launch. Does not block planning.
- The `design/README.md` vs `design/design-system/SKILL.md` conflict on typeface and palette still
  needs a precedence clause in the constitution; this spec follows `design/README.md`.

The storage mechanism named in FR-012 (`localStorage` key `ensouled-theme`) is stated as an
implementation detail deliberately: it was fixed by the feature description and by Constitution
Principle V, and it is the contract shared with future pages.
