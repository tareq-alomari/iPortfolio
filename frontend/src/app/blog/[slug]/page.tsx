import { Metadata } from 'next'
import ClientPage from './ClientPage'
import { resolveImage } from '@/lib/api'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://tareq-api.onrender.com/api'

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  try {
    const res = await fetch(`${API_URL}/blog/${encodeURIComponent(params.slug)}`, { next: { revalidate: 3600 } })
    if (!res.ok) return { title: 'مستند غير موجود | Not Found' }

    const post = await res.json()
    const cover = resolveImage(post.cover_image)
    const absoluteCover = cover && !/^https?:\/\//i.test(cover) ? `${API_URL.replace(/\/api$/, '')}${cover}` : cover
    return {
      title: `${post.title_ar} | ${post.title_en}`,
      description: post.excerpt_ar || post.excerpt_en,
      openGraph: {
        title: post.title_ar,
        description: post.excerpt_ar,
        images: absoluteCover ? [{ url: absoluteCover }] : [],
        type: 'article',
        publishedTime: post.published_at,
      },
      twitter: {
        card: 'summary_large_image',
        title: post.title_ar,
        description: post.excerpt_ar,
        images: absoluteCover ? [absoluteCover] : [],
      }
    }
  } catch {
    return { title: 'المدونة | Blog' }
  }
}

export default function Page() {
  return <ClientPage />
}
