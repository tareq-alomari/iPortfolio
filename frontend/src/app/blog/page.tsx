'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { blog as api } from '@/lib/api'
import type { BlogPost } from '@/lib/types'
import { Calendar, Tag, BookOpen, ArrowLeft } from 'lucide-react'

export default function BlogPage() {
  const { locale, t } = useLocale()
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.list({ published: 'true', limit: '50' }).then((r) => setPosts(r.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-12">
      {/* ===== HEADER ===== */}
      <section className="relative mb-12 overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary-dark to-purple-800 p-8 text-center text-white shadow-xl md:p-16">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 bg-center" />
        <div className="absolute -left-16 -top-16 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
        
        <div className="relative z-10 animate-fade-in-up">
          <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-md">
            <BookOpen size={14} className="text-pink-300" />
            {posts.length} {t('مقال', 'Articles')}
          </div>
          <h1 className="mb-4 text-4xl font-extrabold md:text-5xl lg:text-6xl">{t('المدونة', 'Blog')}</h1>
          <p className="mx-auto max-w-2xl text-lg text-white/80 md:text-xl">
            {t('مقالات حول البرمجة والتقنية', 'Articles about programming and technology')}
          </p>
        </div>
      </section>

      {loading ? (
        <div className="space-y-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-xl bg-gray-200" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-50">
            <BookOpen size={24} className="text-primary" />
          </div>
          <p className="text-lg font-medium text-text-muted">{t('لا توجد مقالات بعد', 'No posts yet')}</p>
          <p className="mt-1 text-sm text-text-muted">
            {locale === 'ar' ? 'قريباً سأبدأ بنشر مقالات تقنية' : 'I will start publishing tech articles soon'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((p, idx) => (
            <Link
              key={p.id}
              href={`/blog/${p.slug}`}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-white transition-all hover:border-primary/50 hover:shadow-2xl hover:-translate-y-1.5"
              style={{ animationDelay: `${idx * 0.08}s` }}
            >
              {/* Image Section */}
              <div className="relative h-48 w-full overflow-hidden bg-surface-alt">
                {p.cover_image ? (
                  <img src={p.cover_image} alt={p.title_en} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-purple-50 to-primary/5 transition-transform duration-700 group-hover:scale-110">
                    <BookOpen size={40} className="text-primary/20" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </div>

              {/* Content Section */}
              <div className="flex flex-1 flex-col p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-text-muted">
                  {p.published_at && (
                    <span className="flex items-center gap-1.5 rounded-full bg-surface-alt px-2.5 py-1">
                      <Calendar size={14} className="text-primary" />
                      {new Date(p.published_at).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  )}
                  {p.tags && p.tags.length > 0 && (
                    <span className="rounded-full bg-primary/10 px-2.5 py-1 text-primary-dark">
                      {p.tags[0]}
                    </span>
                  )}
                </div>
                
                <h2 className="mb-3 text-xl font-bold transition-colors group-hover:text-primary">
                  {locale === 'ar' ? p.title_ar : p.title_en}
                </h2>
                
                <p className="mb-4 flex-1 line-clamp-3 text-sm leading-relaxed text-text-muted">
                  {locale === 'ar' ? p.excerpt_ar : p.excerpt_en}
                </p>
                
                <div className="flex items-center gap-2 mt-auto text-sm font-bold text-primary transition-all group-hover:gap-3">
                  {t('اقرأ المزيد', 'Read More')}
                  <ArrowLeft size={16} className="rtl:-scale-x-100" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
