'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { projects as api } from '@/lib/api'
import type { Project } from '@/lib/types'
import { Sparkles, Grid3X3, List } from 'lucide-react'

const categories = ['all', 'backend', 'fullstack', 'ai', 'mobile', 'desktop', 'tool', 'innovative', 'other']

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
  const [loading, setLoading] = useState(true)
  const [cat, setCat] = useState('all')
  const [view, setView] = useState<'grid' | 'list'>('grid')

  useEffect(() => {
    const params: Record<string, string> = { limit: '50' }
    if (cat !== 'all') params.category = cat
    api.list(params).then((r) => setList(r.data)).catch(console.error).finally(() => setLoading(false))
  }, [cat])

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
            {list.length} {t('مشروع', 'Projects')}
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
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-all ${
                cat === c
                  ? 'bg-primary text-white shadow-md shadow-primary/20'
                  : 'border border-border bg-surface-alt text-text-muted hover:border-primary/50 hover:text-primary'
              }`}
            >
              {c === 'all' ? t('الكل', 'All') : c}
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
            <div key={i} className="h-56 animate-pulse rounded-xl bg-gray-200" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="py-16 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-50">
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
                  <img src={p.cover_image} alt={p.title_en} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-50 to-surface-dim transition-transform duration-700 group-hover:scale-110">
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
                <h3 className="mb-2 text-xl font-bold transition-colors group-hover:text-primary">
                  {locale === 'ar' ? p.title_ar : p.title_en}
                </h3>
                <p className="mb-5 line-clamp-2 flex-1 text-sm leading-relaxed text-text-muted">
                  {locale === 'ar' ? p.brief_ar : p.brief_en}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {p.tech_stack?.slice(0, 4).map((t) => (
                    <span key={t} className="rounded-lg bg-surface-alt px-2 py-1 text-xs font-semibold text-text-muted transition-colors group-hover:bg-primary-50 group-hover:text-primary-dark">
                      {t}
                    </span>
                  ))}
                  {p.tech_stack && p.tech_stack.length > 4 && (
                    <span className="rounded-lg bg-surface-alt px-2 py-1 text-xs font-semibold text-text-muted">
                      +{p.tech_stack.length - 4}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        /* List view */
        <div className="space-y-3">
          {list.map((p) => (
            <Link
              key={p.id}
              href={`/projects/${p.slug}`}
              className="group flex items-center gap-4 rounded-xl border border-border p-4 transition-all hover:border-primary/50 hover:shadow-md"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold transition-colors group-hover:text-primary">
                    {locale === 'ar' ? p.title_ar : p.title_en}
                  </h3>
                  {p.featured && <Sparkles size={12} className="text-accent" />}
                </div>
                <p className="mt-1 text-sm text-text-muted">
                  {locale === 'ar' ? p.brief_ar : p.brief_en}
                </p>
              </div>
              <div className="hidden gap-2 sm:flex">
                {p.tech_stack?.slice(0, 3).map((t) => (
                  <span key={t} className="rounded-md bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-dark">
                    {t}
                  </span>
                ))}
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${catColors[p.category] || catColors.other}`}>
                {p.category}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
