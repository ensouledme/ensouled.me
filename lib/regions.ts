import type { RegionalContent } from '@/lib/regional-content'
import { CZECHIA_CONTENT } from '@/lib/regions/czechia'

/**
 * The regional communities, in the order the homepage lists them.
 *
 * Adding a region is appending an entry here plus one content file under
 * `lib/regions/` — nothing under `app/` or `components/` changes. The homepage
 * `/ regions` rows and the set of regional routes are both derived from this
 * list, so a live region always has a page and a page always has a row.
 *
 * `status` is the discriminant: a live region must carry its page content and
 * a coming-soon region cannot, so "listed as live with no page behind it" is a
 * type error, not a broken link. The code is the URL segment (`/${code}`) and
 * must be lowercase — the router matches it case-sensitively.
 */
interface RegionBase {
  readonly code: string
  readonly name: string
  readonly description: string
}

export interface LiveRegion extends RegionBase {
  readonly status: 'live'
  readonly page: RegionalContent
}

export interface SoonRegion extends RegionBase {
  readonly status: 'soon'
}

export type Region = LiveRegion | SoonRegion

export const REGIONS: readonly Region[] = [
  {
    code: 'czechia',
    name: 'Oduševnělí',
    description: 'Czechia, in Czech',
    status: 'live',
    page: CZECHIA_CONTENT,
  },
]

export function liveRegions(): readonly LiveRegion[] {
  return REGIONS.filter((region): region is LiveRegion => region.status === 'live')
}

/** The live region at `/${code}`, or `undefined` — exact, case-sensitive match. */
export function getRegion(code: string): LiveRegion | undefined {
  return liveRegions().find((region) => region.code === code)
}
