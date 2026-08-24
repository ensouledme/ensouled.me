---
name: ensouled-design
description: Use this skill to generate well-branded interfaces and assets for ensouled, either for production or throwaway prototypes/mocks/etc. Contains essential design guidelines, colors, type, fonts, assets, and UI kit components for prototyping.
user-invocable: true
---

Read the README.md file within this skill, and explore the other available files.

If creating visual artifacts (slides, mocks, throwaway prototypes, etc), copy assets out and create static HTML files for the user to view. If working on production code, you can copy assets and read the rules here to become an expert in designing with this brand.

If the user invokes this skill without any other guidance, ask them what they want to build or design, ask some questions, and act as an expert designer who outputs HTML artifacts _or_ production code, depending on the need.

## Quick reference

- **Brand name** is always lowercase: `ensouled` (never Ensouled, never ENSOULED).
- **Voice:** plainspoken and honest. Short sentences. No exclamation marks. No emoji.
- **Type:** Space Grotesk (display) + Fraunces (accent, serif italic for stressed words) + Inter (body) + JetBrains Mono (mono). Tight letter-spacing on display.
- **The website is text-only** and uses JetBrains Mono exclusively. The other faces are for print, slides, and future non-text surfaces.
- **Color:** paper `#FFFFD8` (pale lemon) + ink `#16161A` (graphite). Accents: signal blue `#2A4BFF`, coral `#FF5A4E`, pulse `#00C39A`. No pure white, no pure black, no gradients.
- **Web theme:** the site ships two themes, night (default) and paper, defined by the seven `--theme-*` tokens in `colors_and_type.css`. That block is canonical — it is where a colour change starts.
- **Spacing:** generous. 64–192px section padding. White space is a design element.
- **Borders:** hairline rules over cards and shadows. 0–4px corner radii.
- **Motion:** 220ms base, soft ease, no bounces, no scale, no springs.
- **Iconography:** symbolic SVG vocabulary (sun, moon, eye, hand, flame) for ornament; Lucide for functional UI icons.

Always start by importing `colors_and_type.css` from the system root.
