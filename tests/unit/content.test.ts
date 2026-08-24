import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  CONTACT_EMAIL,
  COPYRIGHT,
  INTRO,
  JOIN,
  LABELS,
  PROJECTS,
  SOCIAL_LINKS,
} from '@/lib/content'

/**
 * FR-003 / CI-1..CI-4 — the copy is frozen and verbatim from design/README.md.
 * Checked here as well as in E2E so a typo fails at the cheapest layer.
 */

const designReadme = readFileSync(join(process.cwd(), 'design', 'README.md'), 'utf8')

describe('CI-1 — every string appears verbatim in the design source', () => {
  it('the intro sentence is present in design/README.md', () => {
    // The design source wraps the brand in ** for emphasis; compare the prose.
    expect(designReadme).toContain(INTRO.rest.trim())
  })

  it.each(PROJECTS)('project "$name" and its description are in the design source', (project) => {
    expect(designReadme).toContain(project.name)
    expect(designReadme).toContain(project.description)
  })

  it('the join copy is present', () => {
    expect(designReadme).toContain(JOIN.lead)
    expect(designReadme).toContain(JOIN.rest.trim())
  })

  it('the contact address and copyright are present', () => {
    expect(designReadme).toContain(CONTACT_EMAIL)
    expect(designReadme).toContain(COPYRIGHT)
  })
})

describe('voice rules (Constitution Principle V.3)', () => {
  const allCopy = [
    INTRO.brand,
    INTRO.rest,
    ...PROJECTS.flatMap((p) => [p.name, p.description]),
    JOIN.lead,
    JOIN.rest,
    COPYRIGHT,
    ...SOCIAL_LINKS.map((s) => s.label),
    LABELS.projects,
    LABELS.join,
  ].join(' ')

  it('the brand name is always lowercase', () => {
    expect(allCopy).not.toMatch(/Ensouled|ENSOULED/)
    expect(INTRO.brand).toBe('ensouled')
  })

  it('contains no exclamation marks', () => {
    expect(allCopy).not.toContain('!')
  })

  it('contains no emoji', () => {
    // © ® ™ are Extended_Pictographic in Unicode but are legitimate typography,
    // not emoji. The copyright line needs ©, so exclude them before matching.
    const withoutLegalSymbols = allCopy.replace(/[©®™]/g, '')
    expect(withoutLegalSymbols).not.toMatch(/\p{Extended_Pictographic}/u)
  })

  it('contains no marketing words', () => {
    for (const word of ['unleash', 'empower', 'journey', 'ecosystem', 'revolutionary']) {
      expect(allCopy.toLowerCase()).not.toContain(word)
    }
  })

  it('project names and social labels are lowercase', () => {
    for (const p of PROJECTS) expect(p.name).toBe(p.name.toLowerCase())
    for (const s of SOCIAL_LINKS) expect(s.label).toBe(s.label.toLowerCase())
  })
})

describe('structure', () => {
  it('has exactly four projects, live then soon, in the design order', () => {
    expect(PROJECTS.map((p) => p.name)).toEqual([
      'the commons',
      'open tools',
      'night school',
      'the archive',
    ])
    expect(PROJECTS.map((p) => p.status)).toEqual(['live', 'live', 'soon', 'soon'])
  })

  it('every social href is an absolute https URL', () => {
    // The *placeholder* check is a deploy gate, not a PR gate — see
    // scripts/check-launch-ready.mjs. This only guards the shape.
    for (const social of SOCIAL_LINKS) {
      expect(social.href).toMatch(/^https:\/\//)
    }
  })

  it('has exactly three social links (CI-2: no online count)', () => {
    expect(SOCIAL_LINKS.map((s) => s.label)).toEqual(['x', 'linkedin', 'discord'])
  })

  it('CI-3 — the copyright line reads exactly "© 2026 ensouled"', () => {
    expect(COPYRIGHT).toBe('© 2026 ensouled')
  })

  it('CI-4 — the contact address is hello@ensouled.org', () => {
    expect(CONTACT_EMAIL).toBe('hello@ensouled.org')
  })
})
