'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { useLocale } from '@/context/LocaleContext'
import { projects as api, categories as catApi, resolveImage, categoryLabel, scrollToTopSmooth } from '@/lib/api'
import type { Project, Category } from '@/lib/types'
import { Sparkles, Grid3X3, List, ChevronLeft, ChevronRight, FolderGit2, Globe } from 'lucide-react'

const catColors: Record<string, string> = {
  backend: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  fullstack: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  ai: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  mobile: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
  desktop: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
  tool: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
  innovative: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  other: 'bg-surface-alt text-text-muted dark:bg-gray-800 dark:text-gray-300',
}

function ProjectsContent() {
  const { locale, t } = useLocale()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [list, setList] = useState<Project[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  // Filter state is URL-driven (shareable links, working back button).
  const [cat, setCat] = useState(() => searchParams.get('cat') || 'all')
  const [view, setView] = useState<'grid' | 'list'>('grid')

  // Pagination state
  const [page, setPage] = useState(() => {
    const p = parseInt(searchParams.get('page') || '1', 10)
    return Number.isFinite(p) && p > 0 ? p : 1
  })
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [error, setError] = useState('')
  const [nonce, setNonce] = useState(0)

  // Restore persisted view preference after hydration (avoids SSR mismatch).
  useEffect(() => {
    try {
      if (localStorage.getItem('projects-view') === 'list') setView('list')
    } catch { /* private mode */ }
  }, [])

  const setViewPersisted = (v: 'grid' | 'list') => {
    setView(v)
    try { localStorage.setItem('projects-view', v) } catch { /* private mode */ }
  }

  // Keep the URL canonical: back button and shared links restore the view.
  useEffect(() => {
    const params = new URLSearchParams()
    if (cat !== 'all') params.set('cat', cat)
    if (page !== 1) params.set('page', String(page))
    const qs = params.toString()
    router.replace(`/projects${qs ? `?${qs}` : ''}`, { scroll: false })
  }, [cat, page, router])

  useEffect(() => {
    catApi.list({ type: 'project' }).then(r => setCategories(Array.isArray(r?.data) ? r.data : [])).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    setError('')
    const params: Record<string, string> = { limit: '6', page: page.toString() }
    if (cat !== 'all') params.category = cat
    api.list(params).then((r) => {
      const tp = r.meta?.totalPages || 1
      // Deep link to ?page=999 (or a category that shrank): clamp into range
      // instead of stranding the user on an empty page.
      if (page > tp) { setPage(tp); return }
      setList(Array.isArray(r?.data) ? r.data : [])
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
    <div className="mx-auto max-w-7xl overflow-x-clip px-4 py-8 md:py-12">
      {/* ===== HEADER ===== */}
      <section className="scroll-reveal relative mb-12 overflow-hidden rounded-3xl bg-gradient-to-br from-primary-dark via-primary to-secondary p-8 text-center text-white shadow-xl md:p-16">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 bg-center" />
        <div className="absolute -left-16 -top-16 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
        
        <div className="relative z-10 animate-fade-in-up">
          <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-md">
            <Sparkles size={14} className="text-yellow-300" />
            {t('المشاريع', 'Projects')}
          </div>
          <h1 className="mb-4 text-4xl font-extrabold md:text-5xl lg:text-6xl">{t('المشاريع', 'Projects')}</h1>
          <p className="mx-auto max-w-2xl text-lg text-white/80 md:text-xl">
            {t('مجموعة من المشاريع في مختلف المجالات', 'A collection of projects across various fields')}
          </p>
          {!loading && total > 0 && (
            <div className="mx-auto mt-6 flex w-max items-center gap-2 rounded-full bg-white/15 px-5 py-2 text-sm font-semibold backdrop-blur-md" aria-live="polite">
              <span>{locale === 'ar' ? `${total} مشاريع` : `${total} projects`}</span>
              <span className="h-1 w-1 rounded-full bg-white/50" aria-hidden="true" />
              <span>{locale === 'ar' ? `${categories.length} تصنيفات` : `${categories.length} categories`}</span>
            </div>
          )}
        </div>
      </section>

      {/* Filters + View Toggle */}
      <div className="sticky top-16 z-30 -mx-4 mb-8 flex flex-wrap items-center justify-between gap-4 bg-background/85 px-4 py-3 backdrop-blur-md">
        <div className="flex flex-wrap gap-2">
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
        <div className="flex gap-1 rounded-lg border border-border p-1" role="group" aria-label={t('طريقة العرض', 'View mode')}>
          <button
            onClick={() => setViewPersisted('grid')}
            aria-label={t('عرض شبكي', 'Grid view')}
            aria-pressed={view === 'grid'}
            title={t('عرض شبكي', 'Grid view')}
            className={`rounded-md p-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-primary ${view === 'grid' ? 'bg-primary text-white' : 'text-text-muted hover:text-text'}`}
          >
            <Grid3X3 size={16} aria-hidden="true" />
          </button>
          <button
            onClick={() => setViewPersisted('list')}
            aria-label={t('عرض قائمة', 'List view')}
            aria-pressed={view === 'list'}
            title={t('عرض قائمة', 'List view')}
            className={`rounded-md p-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-primary ${view === 'list' ? 'bg-primary text-white' : 'text-text-muted hover:text-text'}`}
          >
            <List size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      {!loading && !error && total > 0 && (
        <p className="mb-4 text-sm text-text-muted" aria-live="polite">
          {locale === 'ar' ? `عرض ${list.length} من ${total} مشاريع` : `Showing ${list.length} of ${total} projects`}
        </p>
      )}
      {loading ? (
        view === 'list' ? (
          <div className="flex flex-col gap-4" aria-hidden="true">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-36 animate-pulse rounded-2xl bg-surface-alt motion-reduce:animate-none" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-56 animate-pulse rounded-xl bg-surface-alt motion-reduce:animate-none" />
            ))}
          </div>
        )
      ) : error ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-12 text-center">
          <p className="mb-4 text-sm text-red-600">
            {t('تعذر تحميل المشاريع. تحقق من الاتصال ثم أعد المحاولة.', 'Could not load projects. Check your connection and retry.')}
          </p>
          <button onClick={() => setNonce((n) => n + 1)} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            {t('إعادة المحاولة', 'Retry')}
          </button>
        </div>
      ) : list.length === 0 ? (
        <div className="py-16 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 dark:bg-primary/10">
            <Sparkles size={24} className="text-primary" aria-hidden="true" />
          </div>
          <p className="text-lg font-medium text-text-muted">
            {t('لا توجد مشاريع في هذا التصنيف', 'No projects in this category')}
          </p>
          <button onClick={() => { setCat('all'); setPage(1) }} className="mt-3 rounded text-sm text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary">
            {t('عرض الكل', 'View all projects')}
          </button>
        </div>
      ) : view === 'grid' ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <div
              key={p.id}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all hover:border-primary/50 hover:shadow-2xl hover:-translate-y-1.5 motion-reduce:transition-none"
            >
              <Link
                href={`/projects/${p.slug}`}
                aria-label={locale === 'ar' ? `${p.title_ar} — عرض التفاصيل` : `${p.title_en} — view details`}
                className="flex flex-1 flex-col rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {/* Image Section */}
                <div className="relative h-48 w-full overflow-hidden bg-surface-alt">
                  {p.cover_image ? (
                    <Image src={resolveImage(p.cover_image)!} alt="" width={600} height={192} sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 motion-reduce:transition-none" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-surface transition-transform duration-700 group-hover:scale-110 motion-reduce:transition-none" aria-hidden="true">
                      <Sparkles size={40} className="text-primary/20" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100" aria-hidden="true" />
                  {p.featured && (
                    <div className="absolute start-3 top-3 inline-flex items-center gap-1 rounded-full bg-accent/90 px-2.5 py-1 text-xs font-bold text-white shadow-lg backdrop-blur-sm">
                      <Sparkles size={12} aria-hidden="true" />
                      {t('مميز', 'Featured')}
                    </div>
                  )}
                  {p.year && (
                    <div className="absolute bottom-3 start-3 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm" dir="ltr">
                      {p.year}
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-3 flex justify-center opacity-0 transition-all duration-300 group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none" aria-hidden="true">
                    <span className="rounded-full bg-white/90 px-4 py-1.5 text-xs font-bold text-text shadow-lg backdrop-blur-sm">
                      {t('عرض التفاصيل', 'View details')}
                    </span>
                  </div>
                </div>

                {/* Content Section */}
                <div className="flex flex-1 flex-col p-6">
                  <div className="mb-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold shadow-sm ${catColors[p.category] || catColors.other}`}>
                      {categoryLabel(p.category, locale)}
                    </span>
                  </div>

                  <h3 className="mb-2 text-xl font-bold text-text transition-colors group-hover:text-primary">
                    {locale === 'ar' ? p.title_ar : p.title_en}
                  </h3>
                  <p className="mb-4 flex-1 text-sm leading-relaxed text-text-muted line-clamp-2">
                    {locale === 'ar' ? p.brief_ar : p.brief_en}
                  </p>

                  <div className="flex flex-wrap gap-1.5 border-t border-border pt-4">
                    {(p.tech_stack || []).slice(0, 3).map((tech, i) => (
                      <span key={`${tech}-${i}`} className="rounded bg-surface-alt px-2 py-1 text-[10px] font-medium text-text-muted">
                        {tech}
                      </span>
                    ))}
                    {(p.tech_stack?.length || 0) > 3 && (
                      <span className="rounded bg-surface px-2 py-1 text-[10px] font-medium text-text-muted">
                        +{p.tech_stack.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
              {(p.github_url || p.live_url) && (
                <span className="absolute end-3 top-3 z-10 flex gap-1.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100 focus-within:opacity-100 motion-reduce:transition-none max-lg:opacity-100">
                  {p.github_url && (
                    <a
                      href={p.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      aria-label={t('كود المصدر على GitHub', 'Source code on GitHub')}
                      title="GitHub"
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-white"
                    >
                      <FolderGit2 size={15} aria-hidden="true" />
                    </a>
                  )}
                  {p.live_url && (
                    <a
                      href={p.live_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      aria-label={t('العرض المباشر', 'Live demo')}
                      title={t('عرض مباشر', 'Live demo')}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-white"
                    >
                      <Globe size={15} aria-hidden="true" />
                    </a>
                  )}
                </span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {list.map((p) => (
            <Link
              key={p.id}
              href={`/projects/${p.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all hover:border-primary/50 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:flex-row"
            >
              <div className="relative h-48 w-full sm:w-64 sm:shrink-0 bg-surface-alt overflow-hidden">
                {p.cover_image ? (
                  <Image src={resolveImage(p.cover_image)!} alt={locale === 'ar' ? p.title_ar : p.title_en} width={600} height={192} sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 motion-reduce:transition-none" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-surface dark:bg-surface-alt transition-transform duration-700 group-hover:scale-110 motion-reduce:transition-none" aria-hidden="true">
                    <Sparkles size={40} className="text-primary/20" />
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col justify-center p-6 sm:p-8">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold shadow-sm ${catColors[p.category] || catColors.other}`}>
                      {categoryLabel(p.category, locale)}
                    </span>
                    {p.year && (
                      <span className="rounded-full bg-surface-alt px-2.5 py-1 text-[11px] font-bold text-text-muted" dir="ltr">
                        {p.year}
                      </span>
                    )}
                  </span>
                  {p.featured && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-accent"><Sparkles size={12} aria-hidden="true" />{t('مميز', 'Featured')}</span>
                  )}
                </div>
                <h3 className="mb-2 text-xl font-bold text-text group-hover:text-primary transition-colors">
                  {locale === 'ar' ? p.title_ar : p.title_en}
                </h3>
                <p className="mb-4 text-sm leading-relaxed text-text-muted">
                  {locale === 'ar' ? p.brief_ar : p.brief_en}
                </p>
                <div className="flex flex-wrap gap-2">
                  {(p.tech_stack || []).map((tech, i) => (
                    <span key={`${tech}-${i}`} className="rounded-md bg-surface px-2.5 py-1 text-xs font-medium text-text-muted">
                      {tech}
                    </span>
                  ))}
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

          <span className="text-sm font-medium" aria-live="polite">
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

function ProjectsFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:py-12" aria-hidden="true">
      <div className="mb-12 h-64 animate-pulse rounded-3xl bg-surface-alt motion-reduce:animate-none" />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-56 animate-pulse rounded-xl bg-surface-alt motion-reduce:animate-none" />
        ))}
      </div>
    </div>
  )
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<ProjectsFallback />}>
      <ProjectsContent />
    </Suspense>
  )
}
