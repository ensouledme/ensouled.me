import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { DocumentShell } from '@/components/document-shell'
import { type LiveRegion, getRegion, liveRegions, regionHref } from '@/lib/regions'

/**
 * Root layout for every regional page — the second of two (the other is
 * app/(home)). It exists so each regional page can declare its own language on
 * <html> (spec FR-008), which only a root layout renders.
 *
 * The set of pages is the set of live regions and nothing else:
 * generateStaticParams lists them, and dynamicParams = false turns any other
 * segment into the global 404 at the router, before this layout runs
 * (data-model RI-4). The notFound() in resolveRegion is therefore unreachable
 * in practice and stands only as a guard against a future config change.
 *
 * The segment is read from the typed `params` prop rather than
 * `next/root-params`: with route groups, Next's type generator resolves the
 * home layout to `/` and treats it as an ancestor of every other layout, so
 * `/[region]` is never recognised as a root layout and `region()` has no type.
 * `params` is typed from routes.d.ts, which handles groups correctly, and both
 * consumers here receive it directly — nothing needs the getter.
 */
export const dynamicParams = false

export function generateStaticParams() {
  return liveRegions().map((r) => ({ region: r.code }))
}

type RegionParams = LayoutProps<'/[region]'>['params']

/** The live region for the current segment, or the 404. */
export async function resolveRegion(params: RegionParams): Promise<LiveRegion> {
  const { region } = await params
  const found = getRegion(region)
  if (!found) notFound()
  return found
}

export async function generateMetadata({ params }: { params: RegionParams }): Promise<Metadata> {
  const region = await resolveRegion(params)
  return {
    title: region.page.title,
    description: region.page.description,
    // The page's one address. It is also served on the international host,
    // so without this the two would compete as duplicates.
    alternates: { canonical: regionHref(region) },
  }
}

export default async function RegionalLayout({ children, params }: LayoutProps<'/[region]'>) {
  const { page } = await resolveRegion(params)
  return <DocumentShell lang={page.lang}>{children}</DocumentShell>
}
