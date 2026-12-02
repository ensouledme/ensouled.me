import { expect } from 'vitest'

/**
 * Copy shipped ahead of the design handoff, on the owner's instruction
 * (2026-12-02). Copy is otherwise frozen against design/README.md — see
 * CLAUDE.md and docs/design-handoff-feedback.md, "Copy change request —
 * 2026-12-02".
 *
 * Each entry maps a shipped string to the wording the design source still
 * carries for it. A pending string passes only while the design has the old
 * wording and not the new one, so the check fails the day a handoff adopts
 * the change: delete the entry then, and the string is frozen again. Do not
 * add an entry to get a red test green — an entry needs the owner's say and
 * a matching request in the feedback document.
 */
export const PENDING_COPY: ReadonlyMap<string, string> = new Map([
  [
    'will be an open community contributing to a new era of humanity.',
    'is an open community contributing to a new era of humanity.',
  ],
  [
    'There will be no headquarters and no official account — ensouled will be independent people' +
      ' talking to each other. Write to one of us and tell us how you think things should be.',
    'There is no headquarters and no official account — ensouled is independent people talking' +
      ' to each other. Write to one of us and tell us how you think things should be.',
  ],
  ['budou česká část otevřené komunity', 'jsou česká část otevřené komunity'],
  [
    'Nebudeme mít jedno sídlo ani oficiální účet — budeme nezávislí lidé, kteří spolu mluví.' +
      ' Napište některému z nás a řekněte, jak by podle vás věci měly vypadat.',
    'Nemáme jedno sídlo ani oficiální účet — jsme nezávislí lidé, kteří spolu mluví. Napište' +
      ' některému z nás a řekněte, jak by podle vás věci měly vypadat.',
  ],
])

/** Asserts `value` is verbatim in the design source, or is a declared pending change to it. */
export function expectInDesign(designReadme: string, value: string, label = value): void {
  const replaced = PENDING_COPY.get(value)
  if (replaced === undefined) {
    expect(designReadme, label).toContain(value)
    return
  }
  expect(designReadme, `${label}: the wording this pending change replaces`).toContain(replaced)
  expect(
    designReadme,
    `${label}: the handoff has adopted this string — remove it from PENDING_COPY`,
  ).not.toContain(value)
}
