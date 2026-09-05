'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { useLocale } from '@/context/LocaleContext'
import { blog as api, resolveImage } from '@/lib/api'
import type { BlogPost } from '@/lib/types'
import { ArrowLeft, ArrowRight, Calendar, Tag, BookOpen, User } from 'lucide-react'
import { ShareButtons } from '@/components/ShareButtons'
import ReactMarkdown from 'react-markdown'

export default function BlogPostPage() {
  const { locale, t } = useLocale()
  const { slug } = useParams()
  const [post, setPost] = useState<BlogPost | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    setLoadError('')
    api.get(slug as string)
      .then(setPost)
      .catch((err: any) => {
        if (err?.status === 404) setPost(null)
        else setLoadError(err?.message || 'Failed to load')
      })
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="animate-pulse space-y-6 motion-reduce:animate-none" aria-hidden="true">
        <div className="h-6 w-32 rounded bg-surface-alt" />
        <div className="h-10 w-3/4 rounded bg-surface-alt" />
        <div className="h-4 w-1/2 rounded bg-surface-alt" />
        <div className="h-64 rounded-xl bg-surface-alt" />
      </div>
      <p className="sr-only">{t('جاري التحميل', 'Loading')}</p>
    </div>
  )

  if (loadError) return (
    <div className="mx-auto flex max-w-3xl flex-col items-center justify-center px-4 py-20 text-center">
      <p role="alert" className="mb-3 text-lg font-medium text-red-600">
        {t('تعذر تحميل المقال. تحقق من الاتصال ثم أعد المحاولة.', 'Could not load the post. Check your connection and retry.')}
      </p>
      <div className="flex gap-3">
        <button onClick={() => window.location.reload()} className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          {t('إعادة المحاولة', 'Retry')}
        </button>
        <Link href="/blog" className="rounded-xl border border-border px-5 py-2.5 text-sm font-medium transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">
          {t('العودة للمدونة', 'Back to Blog')}
        </Link>
      </div>
    </div>
  )

  if (!post) return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-50">
        <BookOpen size={24} className="text-primary" aria-hidden="true" />
      </div>
      <p className="text-lg font-medium text-text-muted">{t('المقال غير موجود', 'Post not found')}</p>
      <Link href="/blog" className="mt-3 rounded text-sm text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary">
        {t('العودة للمدونة', 'Back to Blog')}
      </Link>
    </div>
  )

  const body = locale === 'ar' ? (post.content_ar || post.content_en || '') : (post.content_en || post.content_ar || '')

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/blog" className="group mb-8 inline-flex items-center gap-1.5 rounded text-sm font-medium text-text-muted transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">
        {locale === 'ar'
          ? <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
          : <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />}
        {t('العودة للمدونة', 'Back to Blog')}
      </Link>

      {/* ===== HEADER ===== */}
      <header className="scroll-reveal relative mb-12 overflow-hidden rounded-3xl bg-gradient-to-br from-blue-900 via-primary-dark to-primary p-8 text-white shadow-xl md:p-12 lg:p-16">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 bg-center" />
        <div className="absolute -left-16 -top-16 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
        
        <div className="relative z-10 animate-fade-in-up">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {post.tags?.map((tag, i) => (
              <span key={`${tag}-${i}`} className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
                <Tag size={12} className="text-sky-200" aria-hidden="true" />
                {tag}
              </span>
            ))}
          </div>

          <h1 className="mb-6 text-4xl font-extrabold leading-tight md:text-5xl lg:text-6xl text-white">
            {locale === 'ar' ? post.title_ar : post.title_en}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-white/90">
            {post.published_at && (
              <span className="flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1.5 backdrop-blur-sm border border-white/10">
                <Calendar size={14} className="text-sky-200" aria-hidden="true" />
                {new Date(post.published_at).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            )}
            <span className="flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1.5 backdrop-blur-sm border border-white/10">
                <User size={14} className="text-sky-200" aria-hidden="true" />
              {t('طارق العمري', 'Tareq Al-Omari')}
            </span>
          </div>
        </div>
      </header>

      {post.cover_image ? (
        <div className="mb-8 overflow-hidden rounded-xl border border-border">
          <Image src={resolveImage(post.cover_image)!} alt={locale === 'ar' ? post.title_ar : post.title_en} width={800} height={400} sizes="(max-width: 768px) 100vw, 768px" className="w-full object-cover transition-transform duration-500 hover:scale-105 motion-reduce:transition-none" />
        </div>
      ) : (
        <div className="mb-8 flex h-48 items-center justify-center rounded-xl border border-border bg-surface-alt" aria-hidden="true">
          <BookOpen size={40} className="text-primary/20" />
        </div>
      )}

      {body ? (
        <div className="prose max-w-none overflow-hidden dark:prose-invert">
          <ReactMarkdown>
            {body}
          </ReactMarkdown>
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-border bg-surface-alt px-4 py-10 text-center text-sm text-text-muted">
          {t('لا يوجد محتوى لهذا المقال بعد', 'This post has no content yet')}
        </p>
      )}

      {/* Share */}
      <div className="mt-10 border-t border-border pt-6">
        <ShareButtons
          title={locale === 'ar' ? post.title_ar : post.title_en}
          text={locale === 'ar' ? (post.excerpt_ar || '') : (post.excerpt_en || '')}
        />
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": locale === 'ar' ? post.title_ar : post.title_en,
            "image": resolveImage(post.cover_image) ? [resolveImage(post.cover_image)] : [],
            "datePublished": post.published_at,
            "dateModified": post.updated_at || post.published_at,
            "author": [{
                "@type": "Person",
                "name": "Tareq Al-Omari",
                "url": process.env.NEXT_PUBLIC_SITE_URL || "https://tareq-frontend.onrender.com"
              }]
            // Escape < so a title containing </script> can't break out (self-XSS hardening).
          }).replace(/</g, '\\u003c')
        }}
      />
    </article>
  )
}
