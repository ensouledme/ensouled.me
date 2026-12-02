import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { RegionalContent } from '@/lib/regional-content'
import { REGIONS, getRegion, liveRegions } from '@/lib/regions'
import { CZECHIA_CONTENT } from '@/lib/regions/czechia'
import { INTERNATIONAL_ORIGIN, REGION_ORIGINS } from '@/lib/site'
import { expectInDesign } from './pending-copy'

/**
 * data-model.md §1 (RI-1..RI-3) and §2 (RC-1, RC-2, RC-4); spec FR-017,
 * FR-029, FR-030. Walks the content records generically so the next region's
 * strings are checked the day they are added, with no test edit.
 */

const designReadme = readFileSync(join(process.cwd(), 'design', 'README.md'), 'utf8')

/** The fields authored here rather than sourced from the design (spec FR-016). */
const AUTHORED = new Set(['title', 'description', 'toggle.names.paper', 'toggle.names.night'])

function stringLeaves(value: unknown, path = ''): Array<[string, string]> {
  if (typeof value === 'string') return [[path, value]]
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) =>
      stringLeaves(child, path ? `${path}.${key}` : key),
    )
  }
  return []
}

describe('REGIONS — data-model §1', () => {
  it('RI-1 — codes are unique, lowercase, and URL-safe', () => {
    const codes = REGIONS.map((r) => r.code)
    expect(new Set(codes).size).toBe(codes.length)
    for (const code of codes) expect(code).toMatch(/^[a-z][a-z-]*$/)
  })

  it('RI-2 — live regions carry page content and soon regions do not (checked at runtime)', () => {
    for (const region of REGIONS) {
      if (region.status === 'live') {
        expect(region.page).toBeDefined()
      } else {
        expect('page' in region).toBe(false)
      }
    }
  })

  it('RI-6 — a live region with its own domain declares an https origin with no path', () => {
    for (const region of liveRegions()) {
      if (region.origin !== undefined) {
        expect(region.origin).toMatch(/^https:\/\/[a-z0-9.-]+$/)
      }
    }
    expect(getRegion('czechia')?.origin).toBe('https://odusevneli.cz')
  })

  it('RI-7 — every origin in lib/site.ts belongs to a live region, and vice versa', () => {
    const live = new Map(liveRegions().map((r) => [r.code, r.origin]))
    for (const [code, origin] of Object.entries(REGION_ORIGINS)) {
      expect(live.get(code), `REGION_ORIGINS.${code} names no live region`).toBe(origin)
    }
    for (const [code, origin] of live) {
      if (origin !== undefined) expect(REGION_ORIGINS[code]).toBe(origin)
    }
    expect(INTERNATIONAL_ORIGIN).toMatch(/^https:\/\/[a-z0-9.-]+$/)
  })

  it('RI-3 — every live region declares a primary language subtag', () => {
    for (const region of liveRegions()) expect(region.page.lang).toMatch(/^[a-z]{2,3}$/)
  })

  it('the first region is Czechia, live, with the Czech content', () => {
    const first = REGIONS[0]
    expect(first).toMatchObject({
      code: 'czechia',
      name: 'Oduševnělí',
      description: 'Czechia, in Czech',
      status: 'live',
    })
    expect(first?.status === 'live' && first.page).toBe(CZECHIA_CONTENT)
  })

  it('liveRegions() returns exactly the live entries, in list order', () => {
    expect(liveRegions()).toEqual(REGIONS.filter((r) => r.status === 'live'))
  })

  it('getRegion() is exact and case-sensitive (RI-1)', () => {
    expect(getRegion('czechia')?.page).toBe(CZECHIA_CONTENT)
    expect(getRegion('xx')).toBeUndefined()
    expect(getRegion('CZECHIA')).toBeUndefined()
    expect(getRegion('')).toBeUndefined()
  })
})

describe('Czech content — data-model §2', () => {
  it('RC-3 — lang is cs', () => {
    expect(CZECHIA_CONTENT.lang).toBe('cs')
  })

  it('RC-4 — toggle labels and names are non-empty', () => {
    for (const value of Object.values(CZECHIA_CONTENT.toggle.labels)) expect(value).not.toBe('')
    for (const value of Object.values(CZECHIA_CONTENT.toggle.names)) expect(value).not.toBe('')
  })
})

describe('every live region — copy is verbatim and follows the voice rules', () => {
  const records: Array<[string, RegionalContent]> = liveRegions().map((r) => [r.code, r.page])

  it.each(records)('%s: RC-1 — every sourced string appears in design/README.md', (_code, page) => {
    for (const [path, value] of stringLeaves(page)) {
      if (AUTHORED.has(path) || path === 'lang') continue
      expectInDesign(designReadme, value.trim(), `${path} = ${JSON.stringify(value)}`)
    }
  })

  it.each(records)('%s: RC-2 — the brand name is always lowercase', (_code, page) => {
    const all = stringLeaves(page)
      .map(([, v]) => v)
      .join(' ')
    expect(all).not.toMatch(/Ensouled|ENSOULED/)
  })

  it.each(records)('%s: RC-2 — no exclamation marks, emoji, or marketing words', (_code, page) => {
    const all = stringLeaves(page)
      .map(([, v]) => v)
      .join(' ')
    expect(all).not.toContain('!')
    expect(all.replace(/[©®™]/g, '')).not.toMatch(/\p{Extended_Pictographic}/u)
    for (const word of ['unleash', 'empower', 'journey', 'ecosystem', 'revolutionary']) {
      expect(all.toLowerCase()).not.toContain(word)
    }
  })
})
