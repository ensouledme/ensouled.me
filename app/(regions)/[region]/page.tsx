import { RegionalPage } from '@/components/regional/regional-page'
import { resolveRegion } from './layout'

/** Server Component. One template, rendered with this region's content. */
export default async function Region({ params }: PageProps<'/[region]'>) {
  const region = await resolveRegion(params)
  return <RegionalPage region={region} />
}
