import { Metadata } from 'next'
import ClientPage from './ClientPage'
import { SERVER_API_URL } from '@/lib/server-api'

const API_URL = SERVER_API_URL

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  try {
    const res = await fetch(`${API_URL}/projects/${params.slug}`)
    if (!res.ok) return { title: 'مستند غير موجود | Not Found' }
    
    const project = await res.json()
    return {
      title: `${project.title_ar} | ${project.title_en}`,
      description: project.brief_ar || project.brief_en,
      openGraph: {
        title: project.title_ar,
        description: project.brief_ar,
        images: project.cover_image ? [{ url: project.cover_image }] : [],
      },
      twitter: {
        card: 'summary_large_image',
        title: project.title_ar,
        description: project.brief_ar,
        images: project.cover_image ? [project.cover_image] : [],
      }
    }
  } catch (error) {
    return { title: 'المشاريع | Projects' }
  }
}

export default function Page() {
  return <ClientPage />
}
