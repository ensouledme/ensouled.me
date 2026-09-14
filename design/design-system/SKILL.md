---
name: ensouled-design
description: Use this skill to generate well-branded interfaces and assets for ensouled, either for production or throwaway prototypes/mocks/etc. Contains essential design guidelines, colors, type, fonts, assets, and UI kit components for prototyping.
user-invocable: true
---

Read the README.md file within this skill, and explore the other available files.

If creating visual artifacts (slides, mocks, throwaway prototypes, etc), copy assets out and create static HTML files for the user to view. If working on production code, you can copy assets and read the rules here to become an expert in designing with this brand.

If the user invokes this skill without any other guidance, ask them what they want to build or design, ask some questions, and act as an expert designer who outputs HTML artifacts _or_ production code, depending on the need.

## Quick reference

Token values below are informational; `colors_and_type.css` is the single source of truth — if they ever disagree, the CSS wins.

- **Brand name** is always lowercase: `ensouled` (never Ensouled, never ENSOULED).
- **Voice:** plainspoken and honest. Short sentences. No exclamation marks. No emoji.
- **Type:** Space Grotesk (`--font-display`) + Inter (`--font-body`) + Fraunces (`--font-accent`, serif italic for stressed words) + JetBrains Mono (`--font-mono`). Tight letter-spacing on display.
- **Color:** pale-lemon paper `--paper` #FFFFD8 + graphite ink `--ink` #16161A. Accents: signal blue `--signal` #2A4BFF, coral `--coral` #FF5A4E, pulse mint `--pulse` #00C39A (live/active only). No pure white, no pure black, no gradients. Dark theme: night `#0E0E12` with the lemon as foreground.
- **Spacing:** generous. 64–192px section padding (`--space-8`…`--space-11`). White space is a design element.
- **Borders:** hairline rules over cards and shadows. 0–4px corner radii.
- **Motion:** 220ms base (`--dur-base`), soft ease (`--ease-out`), no bounces, no scale, no springs.
- **Iconography:** symbolic SVG vocabulary (sun, moon, eye, hand, flame + grid, scaffold, node, blueprint) for ornament; Lucide for functional UI icons.

Always start by importing `colors_and_type.css` from the system root.
