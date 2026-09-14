'use client'

import type { AnchorHTMLAttributes } from 'react'
import { hrefWithTheme, readDocumentTheme } from '@/lib/theme'

/**
 * A link to the other site — ensouled.me from a regional page, or a regional
 * domain from the homepage — that carries the visitor's theme with it
 * (theme contract C11).
 *
 * The two origins share no storage, so the choice travels on the URL:
 * `?theme=paper` or `?theme=night`, added the moment the visitor starts to
 * follow the link and read by the boot script on the other side before its
 * first paint. Decorating on interaction rather than at render keeps the
 * static HTML theme-free and correct, and with scripting off the bare href
 * still works — the other site then falls back to its own storage.
 *
 * Pointer down covers mouse, touch, and middle-click; focus covers keyboard
 * activation; click is the belt to those braces. Setting the attribute is
 * idempotent, so firing all three is harmless.
 */
export function CrossSiteLink({ href, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const carry = (event: { currentTarget: HTMLAnchorElement }) => {
    event.currentTarget.href = hrefWithTheme(href, readDocumentTheme())
  }
  return <a href={href} onPointerDown={carry} onFocus={carry} onClick={carry} {...rest} />
}
