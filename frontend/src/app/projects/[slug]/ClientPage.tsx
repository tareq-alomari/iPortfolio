'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { useLocale } from '@/context/LocaleContext'
import { projects as api, resolveImage, categoryLabel } from '@/lib/api'
import type { Project } from '@/lib/types'
import { ArrowLeft, ArrowRight, ExternalLink, Calendar, Clock, User, Building, CheckCircle2 } from 'lucide-react'
import { ShareButtons } from '@/components/ShareButtons'

export default function ProjectDetailPage() {
  const { locale, t } = useLocale()
  const { slug } = useParams()
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    setLoadError('')
    api.get(slug as string)
      .then((p) => setProject({
        ...p,
        images: (p.images || []).filter((img) => resolveImage(img.url)),
      }))
      .catch((err: any) => {
        if (err?.status === 404) setProject(null)
        else setLoadError(err?.message || 'Failed to load')
      })
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="animate-pulse space-y-6" aria-hidden="true">
        <div className="h-6 w-32 rounded bg-surface-alt" />
        <div className="h-10 w-3/4 rounded bg-surface-alt" />
        <div className="h-4 w-1/2 rounded bg-surface-alt" />
        <div className="h-64 rounded-xl bg-surface-alt" />
      </div>
      <p className="sr-only">{t('جاري التحميل', 'Loading')}</p>
    </div>
  )

  if (loadError) return (
    <div className="mx-auto flex max-w-4xl flex-col items-center justify-center px-4 py-20 text-center">
      <p role="alert" className="mb-3 text-lg font-medium text-red-600">
        {t('تعذر تحميل المشروع. تحقق من الاتصال ثم أعد المحاولة.', 'Could not load the project. Check your connection and retry.')}
      </p>
      <div className="flex gap-3">
        <button onClick={() => window.location.reload()} className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          {t('إعادة المحاولة', 'Retry')}
        </button>
        <Link href="/projects" className="rounded-xl border border-border px-5 py-2.5 text-sm font-medium transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">
          {t('العودة للمشاريع', 'Back to Projects')}
        </Link>
      </div>
    </div>
  )

  if (!project) return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-50">
        <Building size={24} className="text-primary" />
      </div>
      <p className="text-lg font-medium text-text-muted">{t('المشروع غير موجود', 'Project not found')}</p>
      <Link href="/projects" className="mt-3 text-sm text-primary hover:underline">
        {t('العودة للمشاريع', 'Back to Projects')}
      </Link>
    </div>
  )

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <Link
        href="/projects"
        className="group mb-8 inline-flex items-center gap-1.5 rounded text-sm font-medium text-text-muted transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
      >
        {locale === 'ar'
          ? <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
          : <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />}
        {t('العودة للمشاريع', 'Back to Projects')}
      </Link>

      {/* ===== HEADER ===== */}
      <section className="scroll-reveal relative mb-12 overflow-hidden rounded-3xl bg-gradient-to-br from-primary-dark via-primary to-accent p-8 text-white shadow-xl md:p-12 lg:p-16">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 bg-center" />
        <div className="absolute -left-16 -top-16 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
        
        <div className="relative z-10 animate-fade-in-up">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
              <Building size={12} className="text-blue-200" aria-hidden="true" />
              {categoryLabel(project.category, locale)}
            </span>
            {project.status && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-green-400/20 px-3 py-1 text-xs font-medium text-white backdrop-blur-md border border-green-400/30">
                <CheckCircle2 size={12} aria-hidden="true" />
                {project.status === 'published' ? t('منشور', 'Published') : t('مسودة', 'Draft')}
              </span>
            )}
            {project.featured && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-400/20 px-3 py-1 text-xs font-medium text-white backdrop-blur-md border border-yellow-400/30">
                {t('مميز', 'Featured')}
              </span>
            )}
          </div>
          
          <h1 className="text-4xl font-extrabold leading-tight md:text-5xl lg:text-6xl text-white">
            {locale === 'ar' ? project.title_ar : project.title_en}
          </h1>
        </div>
      </section>

      {/* Cover */}
      {resolveImage(project.cover_image) && (
        <div className="group relative mb-10 overflow-hidden rounded-3xl border border-border shadow-xl">
          <Image
            unoptimized
            src={resolveImage(project.cover_image)!}
            alt={locale === 'ar' ? project.title_ar : project.title_en}
            width={1200}
            height={630}
            className="max-h-[420px] w-full object-cover transition-transform duration-700 group-hover:scale-[1.02] motion-reduce:transition-none"
          />
          <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-black/10" aria-hidden="true" />
        </div>
      )}

      {/* Meta */}
      <div className="mb-6 flex flex-wrap gap-4 text-sm text-text-muted">
        {project.role && (
          <span className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1">
            <User size={14} className="text-primary" /> {project.role}
          </span>
        )}
        {project.year && (
          <span className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1">
            <Calendar size={14} className="text-primary" /> {project.year}
          </span>
        )}
        {project.timeline && (
          <span className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1">
            <Clock size={14} className="text-primary" /> {project.timeline}
          </span>
        )}
      </div>

      {/* Tech Stack */}
      <div className="mb-6 flex flex-wrap gap-2">
        {project.tech_stack?.map((tech, i) => (
          <span key={`${tech}-${i}`} className="gradient-border rounded-lg px-3 py-1.5 text-sm font-medium text-text">
            {tech}
          </span>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="mb-10 flex flex-wrap gap-3">
        {project.github_url && (
          <a href={project.github_url} target="_blank" rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-border px-5 py-2.5 text-sm font-medium transition-all hover:border-primary hover:text-primary hover:shadow-md hover:-translate-y-0.5">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg> GitHub
          </a>
        )}
        {project.live_url && (
          <a href={project.live_url} target="_blank" rel="noreferrer"
            className="gradient-bg inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-primary/20 transition-all hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5">
            <ExternalLink size={18} /> {t('عرض مباشر', 'Live Demo')}
          </a>
        )}
      </div>

      {/* Share */}
      <div className="mb-10">
        <ShareButtons
          title={locale === 'ar' ? project.title_ar : project.title_en}
          text={locale === 'ar' ? (project.brief_ar || '') : (project.brief_en || '')}
        />
      </div>

      {/* Description */}
      {(locale === 'ar' ? (project.description_ar || project.brief_ar) : (project.description_en || project.brief_en)) && (
      <div className="mb-10 rounded-xl border border-border bg-surface-alt p-6 md:p-8">
        <p className="text-lg leading-relaxed text-text-muted">
          {locale === 'ar' ? project.description_ar || project.brief_ar : project.description_en || project.brief_en}
        </p>
      </div>
      )}

      {/* Images */}
      {project.images && project.images.length > 0 && (
        <div className="mb-10">
          <h2 className="mb-4 text-xl font-bold">{t('صور المشروع', 'Project Images')}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {project.images.map((img) => (
              <div key={img.id} className="group overflow-hidden rounded-xl border border-border">
                <Image
                  src={resolveImage(img.url)!}
                  alt={img.alt_text || (locale === 'ar' ? project.title_ar : project.title_en)}
                  width={800}
                  height={600}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* More Info Grid */}
      <div className="grid gap-4 rounded-xl border border-border bg-surface-alt p-6 sm:grid-cols-2 md:grid-cols-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
            {t('التصنيف', 'Category')}
          </span>
          <p className="mt-1 font-medium capitalize">{categoryLabel(project.category, locale)}</p>
        </div>
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
            {t('الحالة', 'Status')}
          </span>
          <p className="mt-1 font-medium capitalize">{project.status === 'published' ? t('منشور', 'Published') : t('مسودة', 'Draft')}</p>
        </div>
        {project.role && (
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              {t('دوري', 'My Role')}
            </span>
            <p className="mt-1 font-medium">{project.role}</p>
          </div>
        )}
        {project.year && (
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              {t('السنة', 'Year')}
            </span>
            <p className="mt-1 font-medium">{project.year}</p>
          </div>
        )}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareSourceCode",
            "name": locale === 'ar' ? project.title_ar : project.title_en,
            "description": locale === 'ar' ? project.brief_ar : project.brief_en,
            "programmingLanguage": project.tech_stack || [],
            "codeRepository": project.github_url || "",
            "author": {
              "@type": "Person",
              "name": "Tareq Al-Omari",
              "url": process.env.NEXT_PUBLIC_SITE_URL || "https://tareq-frontend.onrender.com"
            }
            // Escape < so a title containing </script> can't break out (self-XSS hardening).
          }).replace(/</g, '\\u003c')
        }}
      />
    </div>
  )
}
