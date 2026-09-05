import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ClientPage from './ClientPage'
import { absoluteSiteUrl } from '@/lib/api'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://tareq-api.onrender.com/api'
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tareq-frontend.onrender.com').replace(/\/$/, '')

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const url = `${SITE}/projects/${encodeURIComponent(params.slug)}`
  try {
    // Timeout: a cold backend (30-60s) must not stall crawler TTFB.
    const res = await fetch(`${API_URL}/projects/${encodeURIComponent(params.slug)}`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) })
    // True 404 (not a soft-404): crawlers must not index bad slugs with HTTP 200.
    if (!res.ok) notFound()

    const project = await res.json()
    // absoluteSiteUrl resolves to the host that actually serves the file
    // (frontend host for /images/*, API host for /uploads/*).
    const absoluteCover = absoluteSiteUrl(project.cover_image)
    return {
      title: `${project.title_ar} | ${project.title_en}`,
      description: project.brief_ar || project.brief_en,
      alternates: { canonical: url },
      openGraph: {
        title: project.title_ar,
        description: project.brief_ar,
        url,
        locale: 'ar_AR',
        type: 'article',
        images: absoluteCover ? [{ url: absoluteCover, width: 1200, height: 630 }] : [],
      },
      twitter: {
        card: 'summary_large_image',
        title: project.title_ar,
        description: project.brief_ar,
        images: absoluteCover ? [absoluteCover] : [],
      }
    }
  } catch {
    return { title: 'المشاريع | Projects' }
  }
}

export default function Page() {
  return <ClientPage />
}
