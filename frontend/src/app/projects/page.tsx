'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { projects as api } from '@/lib/api'
import type { Project } from '@/lib/types'
import { Sparkles, Search } from 'lucide-react'

const categories = ['all', 'backend', 'fullstack', 'ai', 'mobile', 'desktop', 'tool', 'innovative', 'other']

export default function ProjectsPage() {
  const { locale, t } = useLocale()
  const [list, setList] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [cat, setCat] = useState('all')

  useEffect(() => {
    const params: Record<string, string> = { limit: '50' }
    if (cat !== 'all') params.category = cat
    api.list(params).then((r) => setList(r.data)).catch(console.error).finally(() => setLoading(false))
  }, [cat])

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="mb-2 text-3xl font-bold">{t('المشاريع', 'Projects')}</h1>
      <p className="mb-8 text-text-muted">
        {t('مجموعة من المشاريع في مختلف المجالات', 'A collection of projects across various fields')}
      </p>

      {/* Filters */}
      <div className="mb-8 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`rounded-lg px-4 py-1.5 text-sm transition-colors ${
              cat === c
                ? 'bg-primary text-white'
                : 'border border-border bg-surface-alt text-text-muted hover:bg-border'
            }`}
          >
            {c === 'all' ? t('الكل', 'All') : c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-48 animate-pulse rounded-xl bg-gray-200" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <p className="py-12 text-center text-text-muted">
          {t('لا توجد مشاريع في هذا التصنيف', 'No projects in this category')}
        </p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <Link
              key={p.id}
              href={`/projects/${p.slug}`}
              className="group rounded-xl border border-border p-6 transition-all hover:border-primary hover:shadow-md"
            >
              {p.featured && (
                <div className="mb-3 flex items-center gap-1.5 text-xs text-accent">
                  <Sparkles size={12} />
                  {t('مميز', 'Featured')}
                </div>
              )}
              <h3 className="mb-2 text-lg font-semibold">
                {locale === 'ar' ? p.title_ar : p.title_en}
              </h3>
              <p className="mb-4 line-clamp-2 text-sm text-text-muted">
                {locale === 'ar' ? p.brief_ar : p.brief_en}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {p.tech_stack?.slice(0, 4).map((t) => (
                  <span key={t} className="rounded-md bg-primary-light px-2 py-0.5 text-xs text-primary-dark">
                    {t}
                  </span>
                ))}
                {p.tech_stack && p.tech_stack.length > 4 && (
                  <span className="rounded-md bg-surface-alt px-2 py-0.5 text-xs text-text-muted">
                    +{p.tech_stack.length - 4}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
