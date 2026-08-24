import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { COPYRIGHT, INTRO, JOIN, LABELS, MEMBERS, PROJECTS } from '@/lib/content'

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

  it('every member name, link label and destination is in the design source', () => {
    expect(designReadme).toContain(COPYRIGHT)
    for (const member of MEMBERS) {
      expect(designReadme).toContain(member.name)
      for (const link of member.links) {
        expect(designReadme).toContain(link.label)
        expect(designReadme).toContain(link.href.replace('mailto:', ''))
      }
    }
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
    ...MEMBERS.flatMap((m) => [m.name, ...m.links.map((l) => l.label)]),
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

  it('project names are lowercase', () => {
    for (const project of PROJECTS) expect(project.name).toBe(project.name.toLowerCase())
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

  it('every member link is an absolute https or mailto URL', () => {
    // The *placeholder* check is a deploy gate, not a PR gate — see
    // scripts/check-launch-ready.mjs. This only guards the shape.
    for (const member of MEMBERS) {
      expect(member.links.length).toBeGreaterThan(0)
      for (const link of member.links) {
        expect(link.href).toMatch(/^(https:\/\/|mailto:)/)
      }
    }
  })

  it('has at least one member to write to', () => {
    expect(MEMBERS.length).toBeGreaterThan(0)
  })

  it('CI-3 — the copyright line reads exactly "© 2026 ensouled"', () => {
    expect(COPYRIGHT).toBe('© 2026 ensouled')
  })

  it('CI-4 — at least one member offers a mailto address', () => {
    const mailtos = MEMBERS.flatMap((m) => m.links.filter((l) => l.href.startsWith('mailto:')))
    expect(mailtos.length).toBeGreaterThan(0)
    expect(mailtos[0]?.href).toBe('mailto:vlad@kahoun.info')
  })
})
