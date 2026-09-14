import { createHash } from 'node:crypto'

/**
 * The inline boot script — the mechanism the pre-paint guarantee rests on
 * (FR-013, contract C4).
 *
 * It runs synchronously in <head>, before the parser reaches <body>, so the
 * first painted frame is already in the visitor's stored theme. It sets one
 * attribute and touches no layout property, so it cannot itself cause a shift.
 *
 * It cannot import Zod — it must stay a few hundred dependency-free bytes — so
 * it repeats the C2 resolution rule in minimal form: anything that is not
 * exactly "paper" becomes night, which covers absent, empty, malformed, and
 * third-party-written values in one branch. tests/unit/theme-init.test.ts runs
 * this script and `resolveTheme` over the same table to keep them agreeing.
 *
 * Night is the bare default (C3): paper sets the attribute, night leaves it
 * absent, so a failure here degrades to the correct palette.
 *
 * Since feature 003 it also honours `?theme=paper|night` on the URL — how a
 * choice travels between ensouled.me and odusevneli.cz, which share no
 * storage (C11). A valid parameter beats storage, is written to storage, and
 * is removed from the URL so a reload does not re-apply it. The same
 * `(paper|night)` alternation is the whole validation: anything else is
 * ignored and storage decides, as before.
 */
export const THEME_INIT_SCRIPT =
  'try{' +
  // C11: a theme carried on the URL by a cross-origin link wins over storage,
  // is persisted (failure tolerated), and is stripped from the address bar.
  'var m=/[?&]theme=(paper|night)(?=&|$)/.exec(location.search),t;' +
  'if(m){t=m[1];' +
  "try{localStorage.setItem('ensouled-theme',t)}catch(e){}" +
  "history.replaceState(null,'',location.pathname+" +
  "location.search.replace(/[?&]theme=(paper|night)(?=&|$)/,'').replace(/^&/,'?')+location.hash)}" +
  "else t=localStorage.getItem('ensouled-theme');" +
  "if(t==='paper')document.documentElement.setAttribute('data-theme','paper')" +
  '}catch(e){}'

/**
 * Derived from the constant above, never transcribed by hand. A mismatch would
 * break theming under CSP in production while working fine locally, so the
 * unit suite asserts these agree (C5).
 */
export const THEME_INIT_SCRIPT_SHA256 = `sha256-${createHash('sha256')
  .update(THEME_INIT_SCRIPT, 'utf8')
  .digest('base64')}`
