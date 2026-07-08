'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { useLocale } from '@/context/LocaleContext'
import { blog as api } from '@/lib/api'
import type { BlogPost } from '@/lib/types'
import { ArrowLeft, Calendar, Tag, BookOpen, Clock, User } from 'lucide-react'
import ReactMarkdown from 'react-markdown'

export default function BlogPostPage() {
  const { locale, t } = useLocale()
  const { slug } = useParams()
  const [post, setPost] = useState<BlogPost | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return
    api.get(slug as string).then(setPost).catch(console.error).finally(() => setLoading(false))
  }, [slug])

  if (loading) return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="animate-pulse space-y-6">
        <div className="h-6 w-32 rounded bg-gray-200" />
        <div className="h-10 w-3/4 rounded bg-gray-200" />
        <div className="h-4 w-1/2 rounded bg-gray-200" />
        <div className="h-64 rounded-xl bg-gray-200" />
      </div>
    </div>
  )

  if (!post) return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-50">
        <BookOpen size={24} className="text-primary" />
      </div>
      <p className="text-lg font-medium text-text-muted">{t('المقال غير موجود', 'Post not found')}</p>
      <Link href="/blog" className="mt-3 text-sm text-primary hover:underline">
        {t('العودة للمدونة', 'Back to Blog')}
      </Link>
    </div>
  )

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/blog" className="group mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-text-muted transition-colors hover:text-primary">
        <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
        {t('العودة للمدونة', 'Back to Blog')}
      </Link>

      {/* ===== HEADER ===== */}
      <header className="relative mb-12 overflow-hidden rounded-3xl bg-gradient-to-br from-purple-800 via-primary-dark to-primary p-8 text-white shadow-xl md:p-12 lg:p-16">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 bg-center" />
        <div className="absolute -left-16 -top-16 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
        
        <div className="relative z-10 animate-fade-in-up">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {post.tags?.map((t) => (
              <span key={t} className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
                <Tag size={12} className="text-pink-200" />
                {t}
              </span>
            ))}
          </div>

          <h1 className="mb-6 text-4xl font-extrabold leading-tight md:text-5xl lg:text-6xl text-white">
            {locale === 'ar' ? post.title_ar : post.title_en}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-white/90">
            {post.published_at && (
              <span className="flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1.5 backdrop-blur-sm border border-white/10">
                <Calendar size={14} className="text-pink-200" />
                {new Date(post.published_at).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US')}
              </span>
            )}
            <span className="flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1.5 backdrop-blur-sm border border-white/10">
              <User size={14} className="text-pink-200" />
              {t('طارق العمري', 'Tareq Al-Omari')}
            </span>
          </div>
        </div>
      </header>

      {post.cover_image && (
        <div className="mb-8 overflow-hidden rounded-xl border border-border">
          <Image src={post.cover_image} alt={post.title_en} width={800} height={400} className="w-full object-cover transition-transform duration-500 hover:scale-105" />
        </div>
      )}

      <div className="prose max-w-none dark:prose-invert">
        <ReactMarkdown>
          {locale === 'ar' ? (post.content_ar || '') : (post.content_en || '')}
        </ReactMarkdown>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": locale === 'ar' ? post.title_ar : post.title_en,
            "image": post.cover_image ? [post.cover_image] : [],
            "datePublished": post.published_at,
            "dateModified": post.updated_at || post.published_at,
            "author": [{
                "@type": "Person",
                "name": "Tareq Al-Omari",
                "url": "https://tareq-frontend.onrender.com"
              }]
          })
        }}
      />
    </article>
  )
}
