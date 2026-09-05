import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ClientPage from './ClientPage'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://tareq-api.onrender.com/api'
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tareq-frontend.onrender.com').replace(/\/$/, '')

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const url = `${SITE}/blog/${encodeURIComponent(params.slug)}`
  try {
    // Timeout: a cold backend (30-60s) must not stall crawler TTFB.
    const res = await fetch(`${API_URL}/blog/${encodeURIComponent(params.slug)}`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) })
    // True 404 (not a soft-404): crawlers must not index bad slugs with HTTP 200.
    if (!res.ok) notFound()

    const post = await res.json()
    // Note: the branded PNG comes from ./opengraph-image (convention-based);
    // SVG covers are not used here because chat apps can't render SVG unfurls.
    return {
      title: `${post.title_ar} | ${post.title_en}`,
      description: post.excerpt_ar || post.excerpt_en,
      alternates: { canonical: url },
      openGraph: {
        title: post.title_ar,
        description: post.excerpt_ar,
        url,
        locale: 'ar_AR',
        type: 'article',
        publishedTime: post.published_at,
      },
      twitter: {
        card: 'summary_large_image',
        title: post.title_ar,
        description: post.excerpt_ar,
      }
    }
  } catch {
    return { title: 'المدونة | Blog' }
  }
}

export default function Page() {
  return <ClientPage />
}
