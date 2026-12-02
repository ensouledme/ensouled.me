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

---

# Copy change request — 2026-09-15

Status: **landed.** The first 2026-09-15 handoff carried items 1 and 2; a second export the same
day carried item 3. The first export also renamed the Czech canvas to `Regional - Czechia.dc.html` and adopted the "ensouled" header
link, closing the exception noted in CLAUDE.md. Raised against the 2026-09-14 handoff. The wording below was
committed to `lib/content.ts` and `lib/regions/czechia.ts` on `main` (commit `23931e8`) ahead of the
design source, so `tests/unit/content.test.ts` (CI-1) and `tests/unit/regions.test.ts` (RC-1) fail
and the deploy is blocked until a handoff carrying these strings lands. Copy is frozen against
`design/README.md`, so the change goes upstream first; the repo side is already in place.

Three strings change. Everything else in the bundle stays as exported. Each replacement is
verbatim — the tests compare character for character, including the em dash and the straight
apostrophe.

## 1. Homepage intro (`Ensouled Site.dc.html`, README §Screens 1 item 2) — landed 2026-09-15

Replace:

> a world shaped by your views, so it makes sense to the people in it. Step by step, in the open.

with:

> a world shaped by your views, so it makes sense to you, yet one of shared understanding where people are united in their differences. Step by step, in the open.

Full paragraph after the change:

> **ensouled** is an open community contributing to a new era of humanity. Today's world is built by someone else, and it doesn't ask for our feedback. We are building one that does — a world shaped by your views, so it makes sense to you, yet one of shared understanding where people are united in their differences. Step by step, in the open. This site is text. It will grow.

## 2. Czech intro (`Regional - Czechia.dc.html`, README §Screens 3 item 2) — landed 2026-09-15

Replace everything after "[ensouled]":

> , která přispívá k nové éře lidství. Dnešní svět staví někdo jiný a na náš názor se neptá. Stavíme takový, který se ptá — svět podle vašich představ, aby dával smysl lidem, kteří v něm žijí. Krok za krokem, otevřeně.

with:

> , která přispívá k nové éře lidství. Pojďme začít v naší společnosti, organizacích a prostředí využívat nástroje, principy a technologie, které nás nerozdělují, ale spojují. Ukažme novou cestu k opravdovému světu a jako první vybudujme šťastnější a lépe spolupracující společnost založenou na osobní energii každého člověka, hlubším uvědomění a pochopení, která se stane inspirací pro ostatní země, společnosti a komunity.

Note the spelling "Pojďme" (with ď). The first draft in the repo had "Pojdmě"; it is corrected in
`lib/regions/czechia.ts` on the branch that carries this request, so both sides must use "Pojďme".

## 3. Czech join paragraph (same file, README §Screens 3 item 3) — landed 2026-09-15 (second export)

Replace:

> Nemáme centrálu ani oficiální účet

with:

> Nemáme jedno sídlo ani oficiální účet

Full paragraph after the change:

> **Změna je možná.** Nemáme jedno sídlo ani oficiální účet — jsme nezávislí lidé, kteří spolu mluví. Napište některému z nás a řekněte, jak by podle vás věci měly vypadat.

## When the handoff lands

Unzip it over `design/` as usual, then run the unit suite. CI-1 and RC-1 pass only when the
README carries the three strings above exactly; `design-sync` confirms the tokens did not move in
the same export. Then diff the rest of `design/` by hand, as CLAUDE.md says.

---

# Copy change request — 2026-12-02

Status: **requested 2026-12-02**, awaiting a handoff. Raised against the third 2026-09-15 export.
The community is not running yet, so the pages stop describing it in the present tense. The wording
below shipped in `lib/content.ts` and `lib/regions/czechia.ts` ahead of the design source, on the
owner's instruction. `tests/unit/content.test.ts` (CI-1) and `tests/unit/regions.test.ts` (RC-1)
accept the four strings through `tests/unit/pending-copy.ts`, which lists each one against the
wording the design still carries.

Four strings change. Everything else in the bundle stays as exported. Each replacement is
verbatim — the tests compare character for character, including the em dash.

## 1. Homepage intro (`Ensouled Site.dc.html`, README §Screens 1 item 2)

Replace the whole paragraph with one sentence:

> **ensouled** will be an open community contributing to a new era of humanity.

Everything after the first sentence is removed for now — "Today's world is built by someone else"
through "This site is text. It will grow." The owner intends to come back to that text, so it may
return in a later request.

## 2. Homepage join paragraph (same file, README §Screens 1 item 5)

Replace:

> There is no headquarters and no official account — ensouled is independent people talking to each other.

with:

> There will be no headquarters and no official account — ensouled will be independent people talking to each other.

## 3. Czech intro (`Regional - Czechia.dc.html`, README §Screens 3 item 2)

Replace the whole paragraph with one sentence:

> **Oduševnělí** budou česká část otevřené komunity [ensouled].

Everything after the first sentence is removed for now — "Pojďme začít v naší společnosti" through
"ostatní země, společnosti a komunity." As with the homepage intro, the owner intends to come back
to that text.

## 4. Czech join paragraph (same file, README §Screens 3 item 3)

Replace:

> Nemáme jedno sídlo ani oficiální účet — jsme nezávislí lidé, kteří spolu mluví.

with:

> Nebudeme mít jedno sídlo ani oficiální účet — budeme nezávislí lidé, kteří spolu mluví.

## When the handoff lands

Unzip it over `design/` as usual, then run the unit suite. CI-1 and RC-1 fail for each string the
handoff has adopted, naming the entry to delete from `PENDING_COPY` in
`tests/unit/pending-copy.ts`. Once the map is empty the copy is frozen against the README again.
Then diff the rest of `design/` by hand, as CLAUDE.md says.
