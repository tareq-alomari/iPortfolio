import { Metadata } from 'next'
import ClientPage from './ClientPage'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://tareq-api.onrender.com/api'

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  try {
    const res = await fetch(`${API_URL}/blog/${params.slug}`)
    if (!res.ok) return { title: 'مستند غير موجود | Not Found' }
    
    const post = await res.json()
    return {
      title: `${post.title_ar} | ${post.title_en}`,
      description: post.excerpt_ar || post.excerpt_en,
      openGraph: {
        title: post.title_ar,
        description: post.excerpt_ar,
        images: post.cover_image ? [{ url: post.cover_image }] : [],
        type: 'article',
        publishedTime: post.published_at,
      },
      twitter: {
        card: 'summary_large_image',
        title: post.title_ar,
        description: post.excerpt_ar,
        images: post.cover_image ? [post.cover_image] : [],
      }
    }
  } catch (error) {
    return { title: 'المدونة | Blog' }
  }
}

export default function Page() {
  return <ClientPage />
}
