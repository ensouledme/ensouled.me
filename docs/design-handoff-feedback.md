# Feedback for the design handoff exporter

What was sent upstream, kept in the repo because `design/` is regenerated wholesale and cannot hold
notes of its own — see Constitution Principle V. It is the record of what was asked for, so the
next handoff can be checked against it.

Status: **sent 2026-08-24**, awaiting a response. Raised against the handoff of the same date.

Nothing to do until the next handoff arrives. When it does, `tests/unit/design-sync.test.ts` will
say whether items 1–3 were acted on: if the token table is still parseable and still matches
`lib/tokens.ts`, item 2 held. Items 1 and 4 are prose and need a read of
`design-system/SKILL.md` and `design/README.md`'s stack advice — the tests cannot see those.

---

The handoff is unzipped over `design/` as a whole directory (per your `SPEC_KIT.md`), so anything we
correct locally is wiped by the next export. These need fixing in the source templates.

## 1. `design-system/SKILL.md` contradicts `design-system/colors_and_type.css` in the same bundle

The quick reference says:

- *"Color: warm paper `#FAF7F1` + ink `#1A1714`. Accents: ochre, terracotta, moss."*
- *"Type: Fraunces (display, 300–400 weight) + Inter (body) + JetBrains Mono (mono)."*

`colors_and_type.css` in the same folder defines `--paper: #FFFFD8`, `--ink: #16161A`, accents
signal blue `#2A4BFF` / coral `#FF5A4E` / pulse `#00C39A`, and `--font-display: Space Grotesk`,
`--font-accent: Fraunces`, `--font-body: Inter`, `--font-mono: JetBrains Mono`.
`design-system/README.md` agrees with the CSS.

SKILL.md is the only file with the old palette — and the one your instructions say to read first
before any UI work. Please regenerate it from the CSS.

## 2. Token hexes are duplicated between `design/README.md` and `design-system/colors_and_type.css`

Two copies of the same values, which have already drifted apart once. Please pick one home. We now
machine-check the `design/README.md` table against the code, so if you keep it there, keep its shape
stable (`| token | night | paper | usage |`).

## 3. "Line-height 1.9 on prose, 1.4 on the h1" is ambiguous and caused a real defect

Read as a global default it inflates the project-row pitch from 35px to 44px and stops matching your
own screenshots. The `.dc.html` applies 1.9 *only* to the intro paragraph and the join paragraph;
rows, labels, footer and toggle inherit the browser default. Please say so explicitly.

## 4. `design/README.md` recommends "Astro or plain HTML… avoid heavy frameworks"

This repo is Next.js by governance decision and is growing a backend. Please mark stack advice as
advisory, or drop it — as written it reads as a requirement and points the wrong way.

## What landed correctly

The corrected paper `muted` `#6f6f5c` and `live` `#00785d` are in this export. The originals
(`#8a8a72`, `#00a37f`) measured 3.45:1 and 3.14:1 and failed WCAG AA for normal-size text. Please
keep the corrected values as source.

## One question

If the bundle will always be a full-directory replacement, which files (if any) are safe for us to
edit? We currently assume none.
