import { createHash } from 'node:crypto'
import { runInNewContext } from 'node:vm'
import { describe, expect, it } from 'vitest'
import { THEME_INIT_SCRIPT, THEME_INIT_SCRIPT_SHA256 } from '@/lib/theme-init'
import { resolveTheme } from '@/lib/theme-schema'

/**
 * contracts/theme-contract.md C2 and C5.
 *
 * The inline boot script cannot import Zod — it must stay a few hundred bytes
 * of dependency-free source — so it repeats the resolution rule in minimal
 * form. This suite is what keeps that duplication honest.
 */

/** Evaluates the real inline script against a fake document + storage. */
function runBootScript(stored: string | null | (() => never)): string | null {
  const documentElement = {
    _attr: null as string | null,
    setAttribute(_name: string, value: string) {
      this._attr = value
    },
    removeAttribute() {
      this._attr = null
    },
  }
  const fakeWindow = {
    document: { documentElement },
    localStorage: {
      getItem() {
        if (typeof stored === 'function') stored()
        return stored as string | null
      },
    },
  }
  // node:vm rather than `new Function`: a real sandbox, and it keeps the
  // script running against exactly the globals a browser would give it.
  runInNewContext(THEME_INIT_SCRIPT, {
    window: fakeWindow,
    document: fakeWindow.document,
    localStorage: fakeWindow.localStorage,
    DOMException,
  })
  return documentElement._attr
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
