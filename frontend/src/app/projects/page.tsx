'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useLocale } from '@/context/LocaleContext'
import { projects as api, categories as catApi } from '@/lib/api'
import type { Project, Category } from '@/lib/types'
import { Sparkles, Grid3X3, List, ChevronLeft, ChevronRight } from 'lucide-react'

const catColors: Record<string, string> = {
  backend: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  fullstack: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
  ai: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  mobile: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
  desktop: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
  tool: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
  innovative: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  other: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
}

export default function ProjectsPage() {
  const { locale, t } = useLocale()
  const [list, setList] = useState<Project[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [cat, setCat] = useState('all')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  
  // Pagination state
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    catApi.list({ type: 'project' }).then(r => setCategories(r.data)).catch(console.error)
  }, [])

  useEffect(() => {
    setLoading(true)
    const params: Record<string, string> = { limit: '6', page: page.toString() }
    if (cat !== 'all') params.category = cat
    api.list(params).then((r) => {
      setList(r.data)
      setTotalPages(r.meta?.totalPages || 1)
    }).catch(console.error).finally(() => setLoading(false))
  }, [cat, page])

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:py-12">
      {/* ===== HEADER ===== */}
      <section className="relative mb-12 overflow-hidden rounded-3xl bg-gradient-to-br from-primary-dark via-primary to-secondary p-8 text-center text-white shadow-xl md:p-16">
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
        </div>
      </section>

      {/* Filters + View Toggle */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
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
        <div className="flex gap-1 rounded-lg border border-border p-1">
          <button
            onClick={() => setView('grid')}
            className={`rounded-md p-1.5 transition-colors ${view === 'grid' ? 'bg-primary text-white' : 'text-text-muted hover:text-text'}`}
          >
            <Grid3X3 size={16} />
          </button>
          <button
            onClick={() => setView('list')}
            className={`rounded-md p-1.5 transition-colors ${view === 'list' ? 'bg-primary text-white' : 'text-text-muted hover:text-text'}`}
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-56 animate-pulse rounded-xl bg-surface-alt" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="py-16 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 dark:bg-primary/10">
            <Sparkles size={24} className="text-primary" />
          </div>
          <p className="text-lg font-medium text-text-muted">
            {t('لا توجد مشاريع في هذا التصنيف', 'No projects in this category')}
          </p>
          <button onClick={() => setCat('all')} className="mt-3 text-sm text-primary hover:underline">
            {t('عرض الكل', 'View all projects')}
          </button>
        </div>
      ) : view === 'grid' ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {list.map((p, idx) => (
            <Link
              key={p.id}
              href={`/projects/${p.slug}`}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-white transition-all hover:border-primary/50 hover:shadow-2xl hover:-translate-y-1.5"
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              {/* Image Section */}
              <div className="relative h-48 w-full overflow-hidden bg-surface-alt">
                {p.cover_image ? (
                  <Image src={p.cover_image} alt={p.title_en} width={600} height={192} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-white dark:bg-surface-alt transition-transform duration-700 group-hover:scale-110">
                    <Sparkles size={40} className="text-primary/20" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                {p.featured && (
                  <div className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-accent/90 px-2.5 py-1 text-xs font-bold text-white shadow-lg backdrop-blur-sm">
                    <Sparkles size={12} />
                    {t('مميز', 'Featured')}
                  </div>
                )}
              </div>

              {/* Content Section */}
              <div className="flex flex-1 flex-col p-6">
                <div className="mb-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold shadow-sm ${catColors[p.category] || catColors.other}`}>
                    {p.category}
                  </span>
                </div>
                
                <h3 className="mb-2 text-xl font-bold text-text group-hover:text-primary transition-colors">
                  {locale === 'ar' ? p.title_ar : p.title_en}
                </h3>
                <p className="mb-4 flex-1 text-sm leading-relaxed text-text-muted line-clamp-2">
                  {locale === 'ar' ? p.brief_ar : p.brief_en}
                </p>
                
                <div className="flex flex-wrap gap-1.5 border-t border-border pt-4">
                  {(p.tech_stack || []).slice(0, 3).map((tech) => (
                    <span key={tech} className="rounded bg-surface px-2 py-1 text-[10px] font-medium text-text-muted">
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
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {list.map((p) => (
            <Link
              key={p.id}
              href={`/projects/${p.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-white transition-all hover:border-primary/50 hover:shadow-xl sm:flex-row"
            >
              <div className="relative h-48 w-full sm:w-64 sm:shrink-0 bg-surface-alt overflow-hidden">
                {p.cover_image ? (
                  <Image src={p.cover_image} alt={p.title_en} width={600} height={192} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-white dark:bg-surface-alt transition-transform duration-700 group-hover:scale-110">
                    <Sparkles size={40} className="text-primary/20" />
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col justify-center p-6 sm:p-8">
                <div className="mb-2 flex items-center justify-between">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold shadow-sm ${catColors[p.category] || catColors.other}`}>
                    {p.category}
                  </span>
                  {p.featured && (
                    <span className="text-xs font-bold text-accent">{t('★ مميز', '★ Featured')}</span>
                  )}
                </div>
                <h3 className="mb-2 text-xl font-bold text-text group-hover:text-primary transition-colors">
                  {locale === 'ar' ? p.title_ar : p.title_en}
                </h3>
                <p className="mb-4 text-sm leading-relaxed text-text-muted">
                  {locale === 'ar' ? p.brief_ar : p.brief_en}
                </p>
                <div className="flex flex-wrap gap-2">
                  {(p.tech_stack || []).map((tech) => (
                    <span key={tech} className="rounded-md bg-surface px-2.5 py-1 text-xs font-medium text-text-muted">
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
        <div className="mt-12 flex justify-center items-center gap-4">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-lg border border-border bg-white disabled:opacity-50 hover:bg-surface-alt transition-colors"
          >
            {locale === 'ar' ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
          
          <span className="text-sm font-medium">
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
