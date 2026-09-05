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
    const res = await fetch(`${API_URL}/projects/${encodeURIComponent(params.slug)}`, { next: { revalidate: 3600 } })
    if (!res.ok) return { title: 'مستند غير موجود | Not Found' }

    const project = await res.json()
    const cover = resolveImage(project.cover_image)
    const absoluteCover = cover && !/^https?:\/\//i.test(cover) ? `${API_URL.replace(/\/api$/, '')}${cover}` : cover
    return {
      title: `${project.title_ar} | ${project.title_en}`,
      description: project.brief_ar || project.brief_en,
      openGraph: {
        title: project.title_ar,
        description: project.brief_ar,
        images: absoluteCover ? [{ url: absoluteCover }] : [],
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
