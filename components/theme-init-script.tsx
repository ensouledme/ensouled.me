import { THEME_INIT_SCRIPT } from '@/lib/theme-init'

/**
 * Server Component. Emits the boot script as a synchronous inline <script>.
 *
 * Deliberately not next/script: every one of its strategies defers execution
 * past first paint, which is exactly what FR-013 forbids. This must block.
 */
export function ThemeInitScript() {
  return <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
}
