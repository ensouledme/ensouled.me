import type { Metadata } from 'next'
import { DocumentShell } from '@/components/document-shell'
import { INTERNATIONAL_ORIGIN } from '@/lib/site'

/**
 * Root layout for `/`. One of two — the other is app/(regions)/[region] — and
 * both render DocumentShell, which owns everything in <html> and <head>.
 */
export const metadata: Metadata = {
  title: 'ensouled',
  description: 'an open community contributing to a new era of humanity.',
  alternates: { canonical: `${INTERNATIONAL_ORIGIN}/` },
}

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return <DocumentShell lang="en">{children}</DocumentShell>
}
