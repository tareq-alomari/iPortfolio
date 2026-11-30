'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { useLocale } from '@/context/LocaleContext'
import { blog as api, categories as catApi, resolveImage, categoryLabel, scrollToTopSmooth } from '@/lib/api'
import type { BlogPost, Category } from '@/lib/types'
import { Calendar, BookOpen, ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'

function BlogContent() {
  const { locale, t } = useLocale()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  // Filter state is URL-driven (shareable links, working back button).
  const [cat, setCat] = useState(() => searchParams.get('cat') || 'all')

  // Pagination state
  const [page, setPage] = useState(() => {
    const p = parseInt(searchParams.get('page') || '1', 10)
    return Number.isFinite(p) && p > 0 ? p : 1
  })
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [error, setError] = useState('')
  const [nonce, setNonce] = useState(0)

  // Keep the URL canonical: back button and shared links restore the view.
  useEffect(() => {
    const params = new URLSearchParams()
    if (cat !== 'all') params.set('cat', cat)
    if (page !== 1) params.set('page', String(page))
    const qs = params.toString()
    router.replace(`/blog${qs ? `?${qs}` : ''}`, { scroll: false })
  }, [cat, page, router])

  useEffect(() => {
    catApi.list({ type: 'blog' }).then(r => setCategories(Array.isArray(r?.data) ? r.data : [])).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    setError('')
    const params: Record<string, string> = { published: 'true', limit: '10', page: page.toString() }
    if (cat !== 'all') params.category = cat

    api.list(params).then((r) => {
      const tp = r.meta?.totalPages || 1
      // Deep link to ?page=999 (or a category that shrank): clamp into range
      // instead of stranding the user on an empty page.
      if (page > tp) { setPage(tp); return }
      setPosts(Array.isArray(r?.data) ? r.data : [])
      setTotalPages(tp)
      setTotal(r?.meta?.total ?? 0)
    }).catch((err: any) => setError(err?.message || 'Failed to load')).finally(() => setLoading(false))
  }, [cat, page, nonce])

  const goPage = (n: number) => {
    if (loading) return
    setPage(Math.min(Math.max(1, n), totalPages))
    scrollToTopSmooth()
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-12">
      {/* ===== HEADER ===== */}
      <section className="scroll-reveal relative mb-12 overflow-hidden rounded-3xl bg-gradient-to-br from-blue-900 via-primary-dark to-primary p-8 text-center text-white shadow-xl md:p-16">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 bg-center" aria-hidden="true" />
        <div className="absolute -left-16 -top-16 h-32 w-32 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
        <div className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />

        <div className="relative z-10 animate-fade-in-up motion-reduce:animate-none">
          <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-md">
            <BookOpen size={14} className="text-blue-200" aria-hidden="true" />
            {t('المقالات', 'Articles')}
          </div>
          <h1 className="mb-4 text-4xl font-extrabold md:text-5xl lg:text-6xl">{t('المدونة', 'Blog')}</h1>
          <p className="mx-auto max-w-2xl text-lg text-white/80 md:text-xl">
            {t('مقالات حول البرمجة والتقنية', 'Articles about programming and technology')}
          </p>
          {!loading && total > 0 && (
            <div className="mx-auto mt-6 flex w-max items-center gap-2 rounded-full bg-white/15 px-5 py-2 text-sm font-semibold backdrop-blur-md" aria-live="polite">
              <span>{locale === 'ar' ? `${total} مقالات` : `${total} articles`}</span>
            </div>
          )}
        </div>
      </section>

      {/* Filters */}
      <div className="mb-8 flex flex-wrap items-center gap-2">
        <button
          onClick={() => { setCat('all'); setPage(1); }}
          aria-pressed={cat === 'all'}
          className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-primary ${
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
            aria-pressed={cat === c.name_en}
            className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-primary ${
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
      ) : error ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-12 text-center">
          <p className="mb-4 text-sm text-red-600">
            {t('تعذر تحميل المقالات. تحقق من الاتصال ثم أعد المحاولة.', 'Could not load posts. Check your connection and retry.')}
          </p>
          <button onClick={() => setNonce((n) => n + 1)} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            {t('إعادة المحاولة', 'Retry')}
          </button>
        </div>
      ) : posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <BookOpen size={24} className="text-primary" aria-hidden="true" />
          </div>
          <p className="text-lg font-medium text-text-muted">{t('لا توجد مقالات هنا', 'No posts here')}</p>
          <button onClick={() => { setCat('all'); setPage(1) }} className="mt-3 rounded text-sm text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary">
            {t('عرض الكل', 'View all posts')}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((p) => (
            <Link
              key={p.id}
              href={`/blog/${p.slug}`}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all hover:border-primary/50 hover:shadow-xl hover:-translate-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none sm:flex-row"
            >
              {/* Image Section */}
              <div className="relative h-48 w-full sm:w-64 shrink-0 overflow-hidden bg-surface-alt">
                {p.cover_image ? (
                  <Image src={resolveImage(p.cover_image)!} alt={locale === 'ar' ? p.title_ar : p.title_en} width={600} height={192} sizes="(max-width: 640px) 100vw, 256px" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 motion-reduce:transition-none" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-surface dark:bg-surface-alt transition-transform duration-700 group-hover:scale-110 motion-reduce:transition-none" aria-hidden="true">
                    <BookOpen size={40} className="text-primary/20" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100" aria-hidden="true" />
              </div>

              {/* Content Section */}
              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <div className="mb-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-text-muted">
                  {p.category && (
                    <span className="rounded-full bg-accent/10 px-2.5 py-1 text-accent-dark">
                      {categoryLabel(p.category, locale)}
                    </span>
                  )}
                  {p.published_at && (
                    <span className="flex items-center gap-1.5 rounded-full bg-surface-alt px-2.5 py-1">
                      <Calendar size={14} className="text-primary" />
                      {new Date(p.published_at).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  )}
                  {p.tags && p.tags.length > 0 && (
                    <>
                      {p.tags.slice(0, 3).map((tag, i) => (
                        <span key={`${tag}-${i}`} className="rounded-full bg-primary/10 px-2.5 py-1 text-primary-dark">
                          {tag}
                        </span>
                      ))}
                      {p.tags.length > 3 && (
                        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-primary-dark">
                          +{p.tags.length - 3}
                        </span>
                      )}
                    </>
                  )}
                </div>
                
                <h2 className="mb-3 text-xl font-bold transition-colors group-hover:text-primary">
                  {locale === 'ar' ? p.title_ar : p.title_en}
                </h2>
                
                <p className="mb-4 flex-1 line-clamp-2 text-sm leading-relaxed text-text-muted">
                  {locale === 'ar' ? p.excerpt_ar : p.excerpt_en}
                </p>
                
                <div className="flex items-center gap-2 mt-auto text-sm font-bold text-primary">
                  {t('اقرأ المزيد', 'Read More')}
                  {locale === 'ar' ? <ArrowLeft size={16} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <nav aria-label={t('ترقيم الصفحات', 'Pagination')} className="mt-12 flex justify-center items-center gap-4">
          <button
            onClick={() => goPage(page - 1)}
            disabled={page === 1 || loading}
            aria-label={t('الصفحة السابقة', 'Previous page')}
            className="rounded-lg border border-border bg-surface p-2 transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {locale === 'ar' ? <ChevronRight size={20} aria-hidden="true" /> : <ChevronLeft size={20} aria-hidden="true" />}
          </button>

          <span className="text-sm font-medium text-text" aria-live="polite">
            {locale === 'ar' ? `صفحة ${page} من ${totalPages}` : `Page ${page} of ${totalPages}`}
          </span>

          <button
            onClick={() => goPage(page + 1)}
            disabled={page === totalPages || loading}
            aria-label={t('الصفحة التالية', 'Next page')}
            className="rounded-lg border border-border bg-surface p-2 transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {locale === 'ar' ? <ChevronLeft size={20} aria-hidden="true" /> : <ChevronRight size={20} aria-hidden="true" />}
          </button>
        </nav>
      )}
    </div>
  )
}

function BlogFallback() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-12" aria-hidden="true">
      <div className="mb-12 h-64 animate-pulse rounded-3xl bg-surface-alt motion-reduce:animate-none" />
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-36 animate-pulse rounded-2xl bg-surface-alt motion-reduce:animate-none" />
        ))}
      </div>
    </div>
  )
}

export default function BlogPage() {
  return (
    <Suspense fallback={<BlogFallback />}>
      <BlogContent />
    </Suspense>
  )
}
