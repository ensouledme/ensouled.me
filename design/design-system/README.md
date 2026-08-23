# ensouled — Design System

> Today's world is being created by someone else. We need a whole new infrastructure that creates the world according to you.

ensouled is a community for people ready to break free from systems and corporations and live life on their own terms. The brand expresses that promise as **playful, structural, and a little technical** — confident pale-yellow paper, electric signal blue, warm human coral. It mixes the **soulful** (sun, moon, eye, hand) with the **structural** (grid, scaffold, node, blueprint), because soul lights the structure and structure makes the soul possible.

This system was built **from scratch** based on a brand brief — there are no upstream Figma files, codebases, or reference sites to draw from. Every choice here is a proposal, open to iteration.

---

## Sources

- **Brand brief** (verbatim): _"A community of people whom are ready to break free from the system and corporations and enjoy life to the fullest, on their own terms."_
- **Tagline / manifesto seed:** _"Today's world is being created by someone else. We need a whole new infrastructure that creates the world according to you."_
- **No external assets** were provided. No Figma. No codebase. No prior decks. Logos, symbols, illustrations, and components are all original to this system.

---

## Index

| File | What's in it |
| --- | --- |
| `README.md` | This file — context, fundamentals, foundations, iconography |
| `SKILL.md` | Cross-compatible Agent Skill description for Claude Code |
| `colors_and_type.css` | All design tokens: colors, type scale, spacing, motion, light/dark |
| `assets/` | Logos (4 variants), symbolic SVG illustrations (sun, moon, eye, hand, flame, rays) |
| `preview/` | Cards rendered in the Design System tab — type, color, spacing, components |
| `ui_kits/website/` | Marketing website UI kit — Header, Hero, Manifesto, Join, Footer + interactive `index.html` |

---

## Brand context

**Audience.** People at the threshold of opting out — burned by hustle culture, algorithmic feeds, the corporate ladder. Educated, thoughtful, often creative or self-employed. They don't want a louder version of what they're leaving; they want a quieter one.

**Promise.** A community + an _infrastructure_ for living deliberately. The word "infrastructure" is important — ensouled is not just inspiration. It implies tools, places, people, agreements. Real scaffolding for a freer life.

**Posture.** Plainspoken. Anti-hype. We don't sell, we invite. The brand assumes the reader is intelligent, tired of marketing, and looking for honesty.

---

## Content fundamentals

**Voice: plainspoken and honest.** Short sentences. No fluff. No exclamation marks. No hedging. The brand speaks like a person who has thought carefully and means what they say.

- **Person:** Mostly second-person ("you"), occasional first-person plural ("we") for the community. Avoid "I" — this isn't a personal brand. Avoid "they/the world" framings that make it abstract.
- **Casing:** Sentence case everywhere. The brand name is always lowercase: **ensouled**, never Ensouled, never ENSOULED. Headlines are sentence case, never Title Case.
- **Punctuation:** Periods do real work. Em-dashes are welcome — they slow you down. No exclamation marks. No emoji. No marketing parentheses ("(yes, really!)").
- **Numerals:** Spelled out for one through nine in body copy; numerals for ten and up. Use numerals always for prices, counts, dates.
- **Length:** Headlines 3–9 words. Sentences typically 6–14 words. Paragraphs 1–4 sentences. White space carries meaning.

**Words to use:**
- _ensouled, presence, infrastructure, on your terms, quiet, real, slowly, threshold, room to breathe, the work, your own life, return, become, attend_

**Words to avoid:**
- _community-building, journey, unleash, empower, hack, productivity, optimize, ecosystem, vibrant, level up, game-changer, revolutionary, disrupt, magic, joyful, amazing, awesome, exciting_

**Examples (good):**

> A new infrastructure for your own life.
>
> Move at the pace of your own attention.
>
> Built by the people inside it. Slowly, on purpose.
>
> You don't need permission to leave.

**Examples (bad — do not write like this):**

> 🚀 Unleash your authentic self with our vibrant community of game-changers!
>
> Welcome to the journey of a lifetime — get ready to level up!

---

## Visual foundations

The visual system is **playful, structural, and a little technical** — a brand for people building a new infrastructure, not retreating from one. It mixes **soul** (sun, moon, eye, hand) with **structure** (grid, scaffold, node, blueprint), and lets a confident pale-yellow paper carry the personality.

**Color.** The base is `--paper` (#FFFFD8, a playful pale lemon — cooler and more optimistic than cream). Text is `--ink` (#16161A, graphite). Accents are **innovation + human**, not earthy: an electric **signal** blue (#2A4BFF), a warm **coral** (#FF5A4E), and a small **pulse** mint-green (#00C39A) for live/active states. Never pure white. Dark mode is deep night (`#0E0E12`) with the lemon yellow as foreground — the brand's light becomes literal.

**Type.** **Fraunces** for display (a soulful, optical-sized serif with hand-drawn warmth) at 300–400 weight. **Inter** for body (neutral, legible). **JetBrains Mono** for occasional numerals/labels and structural meta. Display type leans into negative letter-spacing and very tight line-height — quiet but confident. Italic Fraunces is used as an accent voice within prose, often colored signal-blue or coral to mark a structural or human pivot in the sentence.

**Spacing.** Generous and consistent. The system uses an 8-point base. Section padding is rarely less than 64px; hero sections breathe at 96–128px. White space _is_ a design element, not a leftover.

**Backgrounds.** Mostly flat pale-yellow paper. **No gradients.** No glow effects. Symbol-on-color tiles (sun on ink, grid on paper, scaffold on coral, node on signal) provide visual rhythm in place of photography. Full-bleed photography is rare; when used it should feel candid and contemporary, not nostalgic.

**Borders.** Hairline rules (1px solid `--rule`, a soft yellowed gray) are the default separator. We prefer rules over cards and shadows.

**Cards.** When a card is needed, it's a hairline border with no shadow, sharp 2–4px corners, and generous internal padding. **No drop shadows in light mode.** A faint `--shadow-low` (1px, 4% opacity) is the maximum.

**Corner radii.** 0–4px is the norm. Pills (`999px`) are reserved for tags/eyebrows. Avoid 8–24px "soft modern UI" radii.

**Imagery vibe.** Symbolic-first. The two symbol registers — **soulful** (sun, moon, eye, hand, flame) and **structural** (grid, scaffold, node, blueprint) — are mixed freely. When photography is used: candid and contemporary, not nostalgic, not stock. Single subject, clear light, plenty of negative space.

**Hover states.** Underline-on-hover (border-bottom thickening, not color). Buttons darken by ~6%. **No translate transforms** on hover. **No scale.** Quiet.

**Press states.** Slight color deepening only. No bounce, no scale-down.

**Animation.** Slow and short. 220ms is the base, 420ms is "long." Easing is `cubic-bezier(0.2, 0.7, 0.2, 1)` — quick start, soft settle. **No bounces. No springs.** Fades and small position shifts (4–8px) only.

**Transparency / blur.** Used very sparingly. A backdrop-blurred sticky header on the lemon paper is fine. Frosted-glass cards are not.

**Layout rules.** Single-column dominant. Asymmetric grids welcome (e.g. text in 7 columns, mark in 3). Sections separated by full-width hairline rules with optional centered ornament.

---

## Iconography

**Approach.** Iconography is **symbolic and dual-register, not utilitarian.** ensouled draws on two complementary symbol families that mix freely:

- **Soulful** — the human/inner register: sun (presence), moon (rest), eye (attention), hand (offering), flame (the work).
- **Structural** — the infrastructure register: grid (system), scaffold (building), node (network), blueprint (design), rays (broadcast).

The brand identity is in the **mix**: soul lighting structure, structure making soul possible.

**The symbol vocabulary** (all in `assets/`):

Soulful:
- `symbol-sun.svg` — the sun, primary mark
- `symbol-moon.svg` — the moon, reflection and inner life
- `symbol-eye.svg` — the eye, attention
- `symbol-hand.svg` — the open hand, offering
- `symbol-flame.svg` — the flame, the work

Structural:
- `symbol-grid.svg` — a 3×3 grid with anchored nodes
- `symbol-scaffold.svg` — vertical posts crossed with diagonals
- `symbol-node.svg` — a central hub with five connected nodes
- `symbol-blueprint.svg` — architectural plan with title-bar dots
- `symbol-circle-rays.svg` — abstract radiance, used either way

**Style rules.**
- All symbols are **single-color line work** (`stroke="currentColor"`), 1–1.25px stroke at 200×200 viewBox.
- Used at large sizes as **ornament**, not at small UI sizes as buttons.
- Filled mass is rare — only the moon, pupil, and the central node carry fill, to ground the symbol.
- Symbols inherit `currentColor` from context. Common pairings: sun on ink, grid on signal, scaffold on coral, node on paper.

**For functional UI icons** (menu, close, arrow, etc.) we use **Lucide** loaded from CDN:

```html
<script src="https://unpkg.com/lucide@latest/dist/umd/lucide.min.js"></script>
```

Lucide's 1.5px-stroke, rounded-cap aesthetic is the closest match. **Stroke width is set to 1.25–1.5** and color inherits `--fg-2` or `--fg-3`. This is a **substitution** — flagged for review.

**No emoji.** Ever. Not in marketing copy, not in headings, not in member posts.

**No unicode glyphs as icons** (★, ✓, →, etc.). Use Lucide or a project SVG.

---

## Caveats / known substitutions

- **Fonts.** Fraunces, Inter, and JetBrains Mono are loaded from Google Fonts. These are intentional first-choice picks — not substitutions — but if you have licensed alternatives (e.g. GT Sectra, Söhne) you may want to swap them in.
- **Lucide icons** are a CDN substitution; flagged above.
- **No real photography** is included. The system describes the photography vibe but does not ship example images. When real imagery is selected, register it back into the system.
- **Logos are proposals.** Three variants (wordmark, mark, lockup, monogram) are provided as a starting point — review and refine.
