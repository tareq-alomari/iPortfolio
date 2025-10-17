'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { projects as api } from '@/lib/api'
import type { Project } from '@/lib/types'
import { ArrowLeft, ExternalLink, Calendar, Clock, User } from 'lucide-react'

export default function ProjectDetailPage() {
  const { locale, t } = useLocale()
  const { slug } = useParams()
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return
    api.get(slug as string).then(setProject).catch(console.error).finally(() => setLoading(false))
  }, [slug])

  if (loading) return <div className="mx-auto max-w-4xl px-4 py-12"><div className="h-96 animate-pulse rounded-xl bg-gray-200" /></div>
  if (!project) return <div className="py-12 text-center text-text-muted">{t('المشروع غير موجود', 'Project not found')}</div>

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <Link href="/projects" className="mb-6 flex items-center gap-1 text-sm text-primary hover:underline">
        <ArrowLeft size={14} /> {t('العودة للمشاريع', 'Back to Projects')}
      </Link>

      <h1 className="mb-4 text-3xl font-bold">{locale === 'ar' ? project.title_ar : project.title_en}</h1>

      <div className="mb-6 flex flex-wrap gap-4 text-sm text-text-muted">
        {project.role && (
          <span className="flex items-center gap-1"><User size={14} /> {project.role}</span>
        )}
        {project.year && (
          <span className="flex items-center gap-1"><Calendar size={14} /> {project.year}</span>
        )}
        {project.timeline && (
          <span className="flex items-center gap-1"><Clock size={14} /> {project.timeline}</span>
        )}
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {project.tech_stack?.map((t) => (
          <span key={t} className="rounded-md bg-primary-light px-3 py-1 text-sm text-primary-dark">{t}</span>
        ))}
      </div>

      <div className="mb-8 flex gap-3">
        {project.github_url && (
          <a href={project.github_url} target="_blank" rel="noreferrer"
            className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm transition-colors hover:bg-surface-alt">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg> GitHub
          </a>
        )}
        {project.live_url && (
          <a href={project.live_url} target="_blank" rel="noreferrer"
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm text-white transition-colors hover:bg-primary-dark">
            <ExternalLink size={16} /> {t('عرض مباشر', 'Live Demo')}
          </a>
        )}
      </div>

      {/* Description */}
      <div className="prose prose-sm max-w-none">
        <p className="text-lg leading-relaxed text-text-muted">
          {locale === 'ar' ? project.description_ar || project.brief_ar : project.description_en || project.brief_en}
        </p>
      </div>

      {/* Images */}
      {project.images && project.images.length > 0 && (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {project.images.map((img) => (
            <img key={img.id} src={img.url} alt={img.alt_text || ''} className="rounded-xl border border-border" />
          ))}
        </div>
      )}

      {/* More info */}
      <div className="mt-8 grid gap-4 rounded-xl border border-border bg-surface-alt p-6 sm:grid-cols-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">{t('التصنيف', 'Category')}</span>
          <p className="mt-1">{project.category}</p>
        </div>
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">{t('الحالة', 'Status')}</span>
          <p className="mt-1">{project.status}</p>
        </div>
      </div>
    </div>
  )
}
