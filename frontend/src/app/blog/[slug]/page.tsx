'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { blog as api } from '@/lib/api'
import type { BlogPost } from '@/lib/types'
import { ArrowLeft, Calendar, Tag } from 'lucide-react'

export default function BlogPostPage() {
  const { locale, t } = useLocale()
  const { slug } = useParams()
  const [post, setPost] = useState<BlogPost | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return
    api.get(slug as string).then(setPost).catch(console.error).finally(() => setLoading(false))
  }, [slug])

  if (loading) return <div className="mx-auto max-w-3xl px-4 py-12"><div className="h-64 animate-pulse rounded-xl bg-gray-200" /></div>
  if (!post) return <div className="py-12 text-center text-text-muted">{t('المقال غير موجود', 'Post not found')}</div>

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/blog" className="mb-6 flex items-center gap-1 text-sm text-primary hover:underline">
        <ArrowLeft size={14} /> {t('العودة للمدونة', 'Back to Blog')}
      </Link>

      <h1 className="mb-4 text-3xl font-bold">
        {locale === 'ar' ? post.title_ar : post.title_en}
      </h1>

      <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-text-muted">
        {post.published_at && (
          <span className="flex items-center gap-1">
            <Calendar size={14} />
            {new Date(post.published_at).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US')}
          </span>
        )}
        {post.tags?.map((t) => (
          <span key={t} className="flex items-center gap-1 rounded-md bg-primary-light px-2 py-0.5 text-primary-dark">
            <Tag size={12} /> {t}
          </span>
        ))}
      </div>

      {post.cover_image && (
        <img src={post.cover_image} alt="" className="mb-8 w-full rounded-xl border border-border" />
      )}

      <div className="prose prose-sm max-w-none leading-relaxed">
        {locale === 'ar' ? post.content_ar : post.content_en}
      </div>
    </div>
  )
}
