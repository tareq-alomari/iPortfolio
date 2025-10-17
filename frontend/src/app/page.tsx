'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { projects as projectsApi, skills as skillsApi, settings as settingsApi } from '@/lib/api'
import type { Project, Skill, Settings } from '@/lib/types'
import { ArrowLeft, ExternalLink, Code2, Sparkles } from 'lucide-react'

export default function Home() {
  const { locale, t } = useLocale()
  const [featured, setFeatured] = useState<Project[]>([])
  const [skillList, setSkillList] = useState<Skill[]>([])
  const [siteSettings, setSiteSettings] = useState<Settings>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      projectsApi.list({ featured: 'true', limit: '6' }),
      skillsApi.list(),
      settingsApi.get(),
    ]).then(([p, s, st]) => {
      setFeatured(p.data)
      setSkillList(s)
      setSiteSettings(st)
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  const groups = skillList.reduce<Record<string, Skill[]>>((acc, s) => {
    ;(acc[s.category] ||= []).push(s)
    return acc
  }, {})

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      {/* Hero */}
      <section className="mb-20 text-center">
        <h1 className="mb-4 text-4xl font-bold tracking-tight md:text-5xl">
          {t('مرحباً، أنا طارق العمري', "Hi, I'm Tareq Al-Omari")}
        </h1>
        <p className="mx-auto mb-6 max-w-2xl text-lg text-text-muted">
          {locale === 'ar'
            ? (siteSettings.about_text_ar || 'مهندس برمجيات متخصص في تطوير الواجهات الخلفية')
            : (siteSettings.about_text_en || 'Backend Software Engineer')}
        </p>
        <div className="flex justify-center gap-4">
          <Link
            href="/projects"
            className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-dark"
          >
            {t('تصفح المشاريع', 'Browse Projects')}
          </Link>
          <Link
            href="/contact"
            className="rounded-lg border border-border px-6 py-2.5 text-sm font-medium transition-colors hover:bg-surface-alt"
          >
            {t('تواصل معي', 'Contact Me')}
          </Link>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="mb-20">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold">{t('مشاريع مميزة', 'Featured Projects')}</h2>
          <Link href="/projects" className="flex items-center gap-1 text-sm text-primary hover:underline">
            {t('عرض الكل', 'View All')} <ArrowLeft size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 animate-pulse rounded-xl bg-gray-200" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <Link
                key={p.id}
                href={`/projects/${p.slug}`}
                className="group rounded-xl border border-border p-6 transition-all hover:border-primary hover:shadow-md"
              >
                <div className="mb-3 flex items-center gap-2 text-xs text-text-muted">
                  <Sparkles size={14} className="text-accent" />
                  {p.category}
                </div>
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
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Skills Cloud */}
      <section className="mb-20">
        <h2 className="mb-8 text-2xl font-bold">{t('المهارات', 'Skills')}</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(groups).map(([cat, skills]) => (
            <div key={cat} className="rounded-xl border border-border p-5">
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-primary">{cat}</h3>
              <div className="flex flex-wrap gap-2">
                {skills.map((s) => (
                  <span
                    key={s.id}
                    className="rounded-md bg-surface-alt px-3 py-1 text-sm transition-colors hover:bg-primary-light"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="rounded-2xl bg-gradient-to-r from-primary to-primary-dark px-8 py-12 text-center text-white">
        <h2 className="mb-3 text-2xl font-bold">
          {t('هل لديك مشروع؟', 'Have a project?')}
        </h2>
        <p className="mb-6 text-white/80">
          {t('دعنا نعمل معاً لبناء شيء رائع', "Let's work together to build something great")}
        </p>
        <Link
          href="/contact"
          className="inline-block rounded-lg bg-white px-6 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-white/90"
        >
          {t('تواصل معي', 'Get in Touch')}
        </Link>
      </section>
    </div>
  )
}
