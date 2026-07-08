'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useLocale } from '@/context/LocaleContext'
import { blog as api, categories as catApi } from '@/lib/api'
import type { BlogPost, Category } from '@/lib/types'
import { Calendar, Tag, BookOpen, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'

export default function BlogPage() {
  const { locale, t } = useLocale()
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [cat, setCat] = useState('all')
  
  // Pagination state
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    catApi.list({ type: 'blog' }).then(r => setCategories(r.data)).catch(console.error)
  }, [])

  useEffect(() => {
    setLoading(true)
    const params: Record<string, string> = { published: 'true', limit: '10', page: page.toString() }
    if (cat !== 'all') params.category = cat
    
    api.list(params).then((r) => {
      setPosts(r.data)
      setTotalPages(r.meta?.totalPages || 1)
    }).catch(console.error).finally(() => setLoading(false))
  }, [cat, page])

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-12">
      {/* ===== HEADER ===== */}
      <section className="relative mb-12 overflow-hidden rounded-3xl bg-white p-8 text-center border border-border shadow-sm md:p-16">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 bg-center" />
        <div className="absolute -left-16 -top-16 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
        
        <div className="relative z-10 animate-fade-in-up">
          <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary backdrop-blur-md">
            <BookOpen size={14} className="text-primary" />
            {t('المقالات', 'Articles')}
          </div>
          <h1 className="mb-4 text-4xl font-extrabold md:text-5xl lg:text-6xl text-text">{t('المدونة', 'Blog')}</h1>
          <p className="mx-auto max-w-2xl text-lg text-text-muted md:text-xl">
            {t('مقالات حول البرمجة والتقنية', 'Articles about programming and technology')}
          </p>
        </div>
      </section>

      {/* Filters */}
      <div className="mb-8 flex flex-wrap items-center gap-2">
        <button
          onClick={() => { setCat('all'); setPage(1); }}
          className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-all ${
            cat === 'all'
              ? 'bg-primary text-white shadow-md shadow-primary/20'
              : 'border border-border bg-surface-alt text-text-muted hover:border-primary/50 hover:text-primary'
          }`}
        >
          {t('الكل', 'All')}
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => { setCat(c.name_en); setPage(1); }}
            className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-all ${
              cat === c.name_en
                ? 'bg-primary text-white shadow-md shadow-primary/20'
                : 'border border-border bg-surface-alt text-text-muted hover:border-primary/50 hover:text-primary'
            }`}
          >
            {locale === 'ar' ? c.name_ar : c.name_en}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-xl bg-surface-alt" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <BookOpen size={24} className="text-primary" />
          </div>
          <p className="text-lg font-medium text-text-muted">{t('لا توجد مقالات هنا', 'No posts here')}</p>
          <button onClick={() => setCat('all')} className="mt-3 text-sm text-primary hover:underline">
            {t('عرض الكل', 'View all posts')}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((p, idx) => (
            <Link
              key={p.id}
              href={`/blog/${p.slug}`}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-white transition-all hover:border-primary/50 hover:shadow-xl hover:-translate-y-1.5 sm:flex-row"
              style={{ animationDelay: `${idx * 0.08}s` }}
            >
              {/* Image Section */}
              <div className="relative h-48 w-full sm:w-64 shrink-0 overflow-hidden bg-surface-alt">
                {p.cover_image ? (
                  <Image src={p.cover_image} alt={p.title_en} width={600} height={192} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-white dark:bg-surface-alt transition-transform duration-700 group-hover:scale-110">
                    <BookOpen size={40} className="text-primary/20" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </div>

              {/* Content Section */}
              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <div className="mb-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-text-muted">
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
                
                <p className="mb-4 flex-1 line-clamp-2 text-sm leading-relaxed text-text-muted">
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

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="mt-12 flex justify-center items-center gap-4">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-lg border border-border bg-white disabled:opacity-50 hover:bg-surface-alt transition-colors"
          >
            {locale === 'ar' ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
          
          <span className="text-sm font-medium text-text">
            {t(`صفحة ${page} من ${totalPages}`, `Page ${page} of ${totalPages}`)}
          </span>
          
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-2 rounded-lg border border-border bg-white disabled:opacity-50 hover:bg-surface-alt transition-colors"
          >
            {locale === 'ar' ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
          </button>
        </div>
      )}
    </div>
  )
}
