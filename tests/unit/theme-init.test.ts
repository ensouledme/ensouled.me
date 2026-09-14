import { createHash } from 'node:crypto'
import { runInNewContext } from 'node:vm'
import { describe, expect, it } from 'vitest'
import { THEME_QUERY_PARAM } from '@/lib/theme'
import { THEME_INIT_SCRIPT, THEME_INIT_SCRIPT_SHA256 } from '@/lib/theme-init'
import { resolveTheme } from '@/lib/theme-schema'

/**
 * contracts/theme-contract.md C2 and C5.
 *
 * The inline boot script cannot import Zod — it must stay a few hundred bytes
 * of dependency-free source — so it repeats the resolution rule in minimal
 * form. This suite is what keeps that duplication honest.
 */

interface BootEnv {
  /** `location.search`, e.g. `?theme=paper`. */
  readonly search?: string
  readonly pathname?: string
  readonly hash?: string
  /** Make `localStorage.setItem` throw, as a full or blocked store would. */
  readonly writeThrows?: boolean
}

interface BootResult {
  /** The `data-theme` attribute the script left on <html>, or null. */
  readonly attr: string | null
  /** What the script wrote to storage, if anything. */
  readonly written: string | null
  /** The URL the script replaced the history entry with, if it did. */
  readonly replacedUrl: string | null
}

/** Evaluates the real inline script against a fake document, storage, location, and history. */
function runBoot(stored: string | null | (() => never), env: BootEnv = {}): BootResult {
  const documentElement = {
    _attr: null as string | null,
    setAttribute(_name: string, value: string) {
      this._attr = value
    },
    removeAttribute() {
      this._attr = null
    },
  }
  let written: string | null = null
  let replacedUrl: string | null = null
  const fakeWindow = {
    document: { documentElement },
    localStorage: {
      getItem() {
        if (typeof stored === 'function') stored()
        return stored as string | null
      },
      setItem(_key: string, value: string) {
        if (env.writeThrows) throw new DOMException('QuotaExceededError')
        written = value
      },
    },
    location: { search: env.search ?? '', pathname: env.pathname ?? '/', hash: env.hash ?? '' },
    history: {
      replaceState(_state: unknown, _title: string, url: string) {
        replacedUrl = url
      },
    },
  }
  runInNewContext(THEME_INIT_SCRIPT, {
    window: fakeWindow,
    document: fakeWindow.document,
    localStorage: fakeWindow.localStorage,
    location: fakeWindow.location,
    history: fakeWindow.history,
    DOMException,
  })
  return { attr: documentElement._attr, written, replacedUrl }
}

/** The C2 view: only the resulting attribute. */
function runBootScript(stored: string | null | (() => never)): string | null {
  return runBoot(stored).attr
}


const TABLE: ReadonlyArray<readonly [string | null, 'night' | 'paper']> = [
  ['paper', 'paper'],
  ['night', 'night'],
  [null, 'night'],
  ['', 'night'],
  ['Paper', 'night'],
  ['PAPER', 'night'],
  ['dark', 'night'],
  ['light', 'night'],
  [' paper ', 'night'],
  ['{"theme":"paper"}', 'night'],
]

describe('C2 — the boot script agrees with resolveTheme', () => {
  it.each(TABLE)('stored %o → %s in both implementations', (stored, expected) => {
    const viaScript = runBootScript(stored) === 'paper' ? 'paper' : 'night'
    expect(viaScript).toBe(expected)
    expect(resolveTheme(stored)).toBe(expected)
  })

  it('sets data-theme="paper" only for paper, and never data-theme="night" (C3)', () => {
    expect(runBootScript('paper')).toBe('paper')
    expect(runBootScript('night')).toBeNull()
    expect(runBootScript(null)).toBeNull()
  })

  it('survives a throwing storage accessor without propagating (C4)', () => {
    expect(() =>
      runBootScript(() => {
        throw new DOMException('SecurityError')
      }),
    ).not.toThrow()
  })
})

describe('C11 — a theme carried on the URL is applied, persisted, and stripped', () => {
  it('?theme=paper with nothing stored → paper, stored, and the URL cleaned', () => {
    const r = runBoot(null, { search: '?theme=paper', pathname: '/', hash: '' })
    expect(r.attr).toBe('paper')
    expect(r.written).toBe('paper')
    expect(r.replacedUrl).toBe('/')
  })

  it('?theme=night overrides a stored paper — the visitor chose night on the other site', () => {
    const r = runBoot('paper', { search: '?theme=night' })
    expect(r.attr).toBeNull()
    expect(r.written).toBe('night')
    expect(r.replacedUrl).toBe('/')
  })

  it('keeps the hash and any other query parameters', () => {
    expect(runBoot(null, { search: '?theme=paper', hash: '#regions' }).replacedUrl).toBe('/#regions')
    expect(runBoot(null, { search: '?a=1&theme=paper', pathname: '/czechia' }).replacedUrl).toBe(
      '/czechia?a=1',
    )
    expect(runBoot(null, { search: '?theme=paper&a=1' }).replacedUrl).toBe('/?a=1')
  })

  it('an invalid or absent parameter falls back to storage and touches nothing', () => {
    for (const search of ['', '?theme=dark', '?theme=Paper', '?theme=', '?themes=paper', '?x=theme=paper']) {
      const r = runBoot('paper', { search })
      expect(r.attr, search).toBe('paper')
      expect(r.written, search).toBeNull()
      expect(r.replacedUrl, search).toBeNull()
    }
    expect(runBoot(null, { search: '?theme=dark' }).attr).toBeNull()
  })

  it('still applies the carried theme when storage cannot be written (VR-4)', () => {
    const r = runBoot(null, { search: '?theme=paper', writeThrows: true })
    expect(r.attr).toBe('paper')
    expect(r.replacedUrl).toBe('/')
  })

  it('names the parameter the link helper uses', () => {
    expect(THEME_INIT_SCRIPT).toContain(THEME_QUERY_PARAM)
  })
})

describe('C5 — the shipped hash matches the shipped script', () => {
  it('SHA-256 of the script equals the exported digest', () => {
    const computed = createHash('sha256').update(THEME_INIT_SCRIPT, 'utf8').digest('base64')
    expect(THEME_INIT_SCRIPT_SHA256).toBe(`sha256-${computed}`)
  })

  it('the script stays small enough to inline without delaying parse (C4)', () => {
    expect(THEME_INIT_SCRIPT.length).toBeLessThan(600)
  })

  it('contains no async, defer, or module syntax', () => {
    expect(THEME_INIT_SCRIPT).not.toContain('import ')
    expect(THEME_INIT_SCRIPT).not.toContain('await ')
  })
})
