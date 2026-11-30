'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useLocale } from '@/context/LocaleContext'
import { projects as projectsApi, skills as skillsApi, settings as settingsApi, blog as blogApi, resolveImage, categoryLabel, resumeUrlFromSettings, socialsFromSettings } from '@/lib/api'
import type { Project, Skill, Settings, BlogPost } from '@/lib/types'
import {
  ArrowLeft, ArrowRight, Code2, Sparkles, Download, Mail, Database, Server, Cpu, Braces, Terminal,
  BookOpen, GitBranch, Layers, Zap, CheckCircle2, Calendar,
  Users, Briefcase, Flag,
  type LucideIcon,
} from 'lucide-react'
import { AnimatedCounter } from '@/components/AnimatedCounter'
import { TestimonialsSection } from '@/components/TestimonialsSection'
import { Magnetic } from '@/components/motion/Magnetic'

const catIcons: Record<string, LucideIcon> = {
  language: Braces, database: Database, devops: Terminal, ai: Cpu, tool: Code2,
}

const catLabels: Record<string, { ar: string; en: string }> = {
  language: { ar: 'لغات برمجة', en: 'Languages' },
  database: { ar: 'قواعد بيانات', en: 'Databases' },
  ai: { ar: 'ذكاء اصطناعي', en: 'AI/ML' },
  devops: { ar: 'DevOps', en: 'DevOps' },
  tool: { ar: 'أدوات', en: 'Tools' },
  methodology: { ar: 'منهجيات', en: 'Methodologies' },
}

const learningSet = new Set(['Docker', 'Kubernetes', 'GraphQL', 'Redis', 'Machine Learning', 'TypeScript', 'System Design', '.NET', 'FastAPI'])

const rolesAr = ['مهندس برمجيات', 'مهندس نظم', 'مطور أنظمة خلفية', 'مهتم في مجال الذكاء الاصطناعي']
const rolesEn = ['Software Engineer', 'Systems Architect', 'Backend Developer', 'AI Enthusiast']

export default function Home() {
  const { locale, t } = useLocale()
  const [featured, setFeatured] = useState<Project[]>([])
  const [skillList, setSkillList] = useState<Skill[]>([])
  const [siteSettings, setSiteSettings] = useState<Settings>({})
  const socials = socialsFromSettings(siteSettings)
  const [latestPosts, setLatestPosts] = useState<BlogPost[]>([])
  const [projectsTotal, setProjectsTotal] = useState(0)
  const [blogTotal, setBlogTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const loadHome = () => {
    setLoading(true)
    setLoadError('')
    // allSettled: one 429 must not blank the whole page. Render whatever
    // succeeded and warn only about the failed sections.
    Promise.allSettled([
      projectsApi.list({ featured: 'true', limit: '6' }),
      skillsApi.list(),
      settingsApi.get(),
      blogApi.list({ published: 'true', limit: '3' }),
      projectsApi.list({ countOnly: '1' }),
    ]).then((results) => {
      const [p, s, st, b, all] = results
      if (p.status === 'fulfilled') setFeatured(Array.isArray(p.value?.data) ? p.value.data : [])
      if (s.status === 'fulfilled') setSkillList(Array.isArray(s.value) ? s.value : [])
      if (st.status === 'fulfilled') setSiteSettings(st.value || {})
      if (b.status === 'fulfilled') {
        setLatestPosts(Array.isArray(b.value?.data) ? b.value.data : [])
        setBlogTotal(b.value?.meta?.total ?? 0)
      }
      if (all.status === 'fulfilled') setProjectsTotal(all.value?.meta?.total ?? 0)
      const failed = results.find((r) => r.status === 'rejected') as PromiseRejectedResult | undefined
      if (failed) setLoadError((failed.reason as any)?.message || 'Failed to load')
    })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadHome()
  }, [])

  const reduceMotion = useMemo(
    () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    []
  )

  const [roleIndex, setRoleIndex] = useState(0)
  const [displayText, setDisplayText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const innerTimer = useRef<number | null>(null)

  useEffect(() => {
    const currentRoles = locale === 'ar' ? rolesAr : rolesEn
    const targetText = currentRoles[roleIndex]

    // Reduced motion: swap full titles on a timer instead of typing them out.
    if (reduceMotion) {
      setDisplayText((prev) => (prev === targetText ? prev : targetText))
      setIsDeleting(false)
      const id = window.setTimeout(() => {
        setRoleIndex((prev) => (prev + 1) % currentRoles.length)
      }, 4000)
      return () => window.clearTimeout(id)
    }

    const timeout = setTimeout(() => {
      if (!isDeleting) {
        if (displayText.length < targetText.length) {
          setDisplayText(targetText.slice(0, displayText.length + 1))
        } else {
          innerTimer.current = window.setTimeout(() => setIsDeleting(true), 2000)
        }
      } else {
        if (displayText.length > 0) {
          setDisplayText(targetText.slice(0, displayText.length - 1))
        } else {
          setIsDeleting(false)
          setRoleIndex((prev) => (prev + 1) % currentRoles.length)
        }
      }
    }, isDeleting ? 40 : 100)

    return () => {
      clearTimeout(timeout)
      if (innerTimer.current) { clearTimeout(innerTimer.current); innerTimer.current = null }
    }
  }, [displayText, isDeleting, roleIndex, locale, reduceMotion])

  const [skillQuery, setSkillQuery] = useState('')

  const profLabel = (p: number) =>
    p >= 5 ? t('متمرس', 'Expert') : p === 4 ? t('متقدم', 'Advanced') : p === 3 ? t('متوسط', 'Intermediate') : t('أساسي', 'Foundational')

  const byCategory = skillList.reduce<Record<string, Skill[]>>((acc, s) => {
    ;(acc[s.category] ||= []).push(s)
    return acc
  }, {})
  // Admin-curated order first, proficiency as tiebreak.
  Object.values(byCategory).forEach((list) =>
    list.sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0) || (b.proficiency ?? 0) - (a.proficiency ?? 0))
  )
  const skillMatches = (s: Skill, q: string) =>
    !q || [s.name, s.name_ar].some((f) => (f || '').toLowerCase().includes(q))
  const visibleCategories = Object.entries(byCategory)
    .map(([cat, skills]) => [cat, skills.filter((s) => skillMatches(s, skillQuery.trim().toLowerCase()))] as const)
    .filter(([, skills]) => skills.length > 0)

  const learning = skillList.filter((s) => learningSet.has(s.name))

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:py-12 overflow-hidden">
      {loadError && (
        <div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {t('تعذر تحميل بعض الأقسام. تحقق من الاتصال ثم أعد المحاولة.', 'Some sections failed to load. Check your connection and retry.')}
          <button onClick={loadHome} className="ms-3 rounded font-medium underline hover:text-red-800 focus-visible:outline-2 focus-visible:outline-red-600">
            {t('إعادة المحاولة', 'Retry')}
          </button>
        </div>
      )}
      {/* ===== HERO ===== */}
      <section className="relative mb-20 pb-12 pt-12 md:pt-20 lg:pt-28">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -start-32 -top-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -end-32 -bottom-32 h-96 w-96 rounded-full bg-secondary/10 blur-3xl" />
        </div>

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          {/* TEXT SIDE */}
          <div className="order-2 text-center lg:order-1 lg:text-start">
            <div className="animate-rise-blur mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-50 px-4 py-1.5 text-xs font-medium text-primary-dark shadow-sm motion-reduce:animate-none" style={{ '--reveal-delay': '0ms' } as React.CSSProperties}>
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-success motion-reduce:animate-none" />
              {t('متاح للعمل', 'Available for work')}
            </div>

            <h1 className="animate-rise-blur mb-4 text-4xl font-extrabold leading-tight md:text-5xl lg:text-7xl motion-reduce:animate-none" style={{ '--reveal-delay': '90ms' } as React.CSSProperties}>
              {locale === 'ar' ? (
                <>مرحباً، أنا <br/><span className="gradient-text">طارق العمري</span></>
              ) : (
                <>Hi, I&apos;m <br/><span className="gradient-text">Tareq Al-Omari</span></>
              )}
            </h1>

            <p className="animate-rise-blur mb-6 min-h-[2.5rem] text-xl font-bold leading-snug text-transparent bg-clip-text bg-gradient-to-r from-text to-text-muted md:text-3xl motion-reduce:animate-none" style={{ '--reveal-delay': '180ms' } as React.CSSProperties} aria-live="off">
              {displayText}<span aria-hidden="true" className="inline-block w-[3px] h-[1em] bg-primary ms-1 -mb-1 animate-pulse motion-reduce:animate-none" />
            </p>

            <p className="animate-rise-blur mb-8 max-w-full text-base leading-relaxed text-text-muted sm:max-w-lg md:text-lg mx-auto lg:mx-0 motion-reduce:animate-none" style={{ '--reveal-delay': '260ms' } as React.CSSProperties}>
              {locale === 'ar'
                ? (siteSettings.about_text_ar || 'أصمم وأبني أنظمة برمجية متينة وقابلة للتوسع. أركز على البنية النظيفة (Clean Architecture)، وتحسين الأداء، وحل المشكلات الهندسية المعقدة لتقديم حلول تقنية تتحمل أحمال العمل العالية.')
                : (siteSettings.about_text_en || 'Architecting and building robust, scalable software systems. Focused on Clean Architecture, performance optimization, and solving complex engineering problems to deliver enterprise-grade solutions.')}
            </p>

            <div className="animate-rise-blur mb-8 flex flex-wrap justify-center gap-4 lg:justify-start motion-reduce:animate-none" style={{ '--reveal-delay': '340ms' } as React.CSSProperties}>
              <Magnetic strength={14}>
                <Link href="/projects" className="gradient-bg block rounded-xl px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary/30 transition-all hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:translate-y-0">
                  {t('تصفح المشاريع', 'Browse Projects')}
                </Link>
              </Magnetic>
              <Magnetic strength={14}>
                <Link href="/contact" className="block rounded-xl border-2 border-primary/20 bg-white/50 px-8 py-3.5 text-sm font-bold text-text backdrop-blur-sm transition-all hover:border-primary/50 hover:bg-white hover:shadow-lg hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:translate-y-0">
                  {t('تواصل معي', 'Contact Me')}
                </Link>
              </Magnetic>
            </div>

            <div className="animate-rise-blur flex items-center justify-center gap-5 lg:justify-start motion-reduce:animate-none" style={{ '--reveal-delay': '420ms' } as React.CSSProperties}>
              <a href={socials.github} target="_blank" rel="noopener noreferrer"
                className="group relative rounded-full bg-surface p-3 shadow-sm transition-all hover:shadow-md hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none" aria-label={t('حساب GitHub', 'GitHub profile')}>
                <div className="absolute inset-0 rounded-full bg-primary opacity-0 transition-opacity group-hover:opacity-10" aria-hidden="true" />
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-text-muted transition-colors group-hover:text-primary"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
              </a>
              <a href={socials.linkedin} target="_blank" rel="noopener noreferrer"
                className="group relative rounded-full bg-surface p-3 shadow-sm transition-all hover:shadow-md hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none" aria-label={t('حساب LinkedIn', 'LinkedIn profile')}>
                <div className="absolute inset-0 rounded-full bg-primary opacity-0 transition-opacity group-hover:opacity-10" aria-hidden="true" />
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-text-muted transition-colors group-hover:text-primary"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
              </a>
              <a href={socials.whatsapp} target="_blank" rel="noopener noreferrer"
                className="group relative rounded-full bg-surface p-3 shadow-sm transition-all hover:shadow-md hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none" aria-label={t('تواصل واتساب', 'WhatsApp chat')}>
                <div className="absolute inset-0 rounded-full bg-primary opacity-0 transition-opacity group-hover:opacity-10" aria-hidden="true" />
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-text-muted transition-colors group-hover:text-primary"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
              </a>
              <Link href="/contact" className="group relative rounded-full bg-surface p-3 shadow-sm transition-all hover:shadow-md hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none" aria-label={t('صفحة التواصل', 'Contact page')}>
                <div className="absolute inset-0 rounded-full bg-primary opacity-0 transition-opacity group-hover:opacity-10" aria-hidden="true" />
                <Mail size={20} aria-hidden="true" className="text-text-muted transition-colors group-hover:text-primary" />
              </Link>
            </div>
          </div>

          {/* IMAGE SIDE */}
          <div className="animate-rise-blur order-1 flex justify-center lg:order-2 motion-reduce:animate-none" style={{ '--reveal-delay': '220ms' } as React.CSSProperties}>
            <Magnetic strength={10} className="relative">
              {/* Decorative elements behind the image */}
              <div className="animate-drift absolute -inset-4 rounded-full bg-gradient-to-tr from-primary/30 to-secondary/30 blur-2xl motion-reduce:animate-none" aria-hidden="true" />
              <div className="absolute -bottom-6 -start-6 h-24 w-24 rounded-full bg-accent/20 blur-xl animate-float stagger-2 motion-reduce:animate-none" />
              <div className="absolute -end-8 -top-8 h-32 w-32 rounded-full bg-primary/20 blur-xl animate-float stagger-3 motion-reduce:animate-none" />
              
              <div className="relative h-64 w-64 md:h-80 md:w-80 lg:h-[400px] lg:w-[400px]">
                <div className="gradient-border h-full w-full rounded-full p-1.5 shadow-2xl overflow-hidden">
                  <div className="h-full w-full rounded-full overflow-hidden bg-surface">
                    <Image
                      src="/images/me.jpg"
                      alt={t('طارق العمري', 'Tareq Al-Omari')}
                      width={400}
                      height={400}
                      priority
                      sizes="(max-width: 768px) 256px, (max-width: 1024px) 320px, 400px"
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-105 motion-reduce:transition-none"
                    />
                  </div>
                </div>
              </div>

              {/* Floating badges */}
              <div className="absolute -bottom-2 -start-2 md:bottom-4 md:-start-4 lg:-start-8 glass-card animate-float stagger-1 motion-reduce:animate-none flex items-center gap-2 md:gap-3 rounded-2xl p-2 md:p-3 shadow-xl">
                <div className="flex h-8 w-8 md:h-10 md:w-10 items-center justify-center rounded-full bg-primary-50 text-primary">
                  <Code2 size={18} className="md:w-5 md:h-5" />
                </div>
                <div>
                  <p className="text-[10px] md:text-xs font-semibold text-text-muted">{t('خبرة', 'Experience')}</p>
                  <p className="text-xs md:text-sm font-bold">3+ {t('سنوات', 'Years')}</p>
                </div>
              </div>

              <div className="absolute -end-2 top-8 md:-end-4 md:top-12 lg:-end-8 glass-card animate-float stagger-3 motion-reduce:animate-none flex items-center gap-2 md:gap-3 rounded-2xl p-2 md:p-3 shadow-xl">
                <div className="flex h-8 w-8 md:h-10 md:w-10 items-center justify-center rounded-full bg-green-50 text-green-600">
                  <CheckCircle2 size={18} className="md:w-5 md:h-5" />
                </div>
                <div>
                  <p className="text-[10px] md:text-xs font-semibold text-text-muted">{t('مشاريع', 'Projects')}</p>
                  <p className="text-xs md:text-sm font-bold">36+ {t('مكتملة', 'Completed')}</p>
                </div>
              </div>
            </Magnetic>
          </div>
        </div>
      </section>

      {/* ===== INFINITE TECH MARQUEE ===== */}
      <section className="mb-20 overflow-hidden relative">
        <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-background to-transparent z-10" />
        <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-background to-transparent z-10" />
        <div className="flex w-max gap-4 animate-marquee py-4 hover:[animation-play-state:paused] focus-within:[animation-play-state:paused] motion-reduce:animate-none">
          {[...skillList, ...skillList].map((s, i) => (
            <div key={`${s.id}-${i}`} aria-hidden={i >= skillList.length} className="flex-shrink-0 flex items-center gap-3 rounded-full border border-border bg-surface-alt/40 px-6 py-3 backdrop-blur-md transition-all hover:bg-surface hover:shadow-lg hover:scale-105 motion-reduce:transition-none cursor-default group">
              {s.icon ? (
                <Image src={resolveImage(s.icon)!} alt={i < skillList.length ? s.name : ''} width={24} height={24} className="h-6 w-6 object-contain filter grayscale transition-all group-hover:grayscale-0 motion-reduce:transition-none" />
              ) : (
                <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-extrabold text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                  {s.name.charAt(0).toUpperCase()}
                </span>
              )}
              <span className="font-bold text-text-muted group-hover:text-text transition-colors">{s.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ===== ENGINEERING PHILOSOPHY ===== */}
      <section className="scroll-reveal mb-20">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold md:text-4xl">{t('فلسفتي الهندسية', 'Engineering Philosophy')}</h2>
          <p className="mt-4 text-text-muted max-w-2xl mx-auto">{t('لا أكتفي بكتابة الكود، بل أبني أنظمة متينة تعيش طويلاً وتتحمل التوسع.', 'I don\'t just write code, I build robust systems that live long and scale gracefully.')}</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="group rounded-3xl border border-border bg-surface p-8 transition-all hover:-translate-y-2 hover:shadow-2xl hover:border-primary/50 relative overflow-hidden">
            <div className="absolute -end-8 -top-8 h-32 w-32 rounded-full bg-primary/10 blur-2xl transition-all group-hover:bg-primary/20" />
            <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner">
              <Layers size={28} />
            </div>
            <h3 className="mb-3 text-xl font-bold">{t('البنية النظيفة', 'Clean Architecture')}</h3>
            <p className="text-sm leading-relaxed text-text-muted">
              {locale === 'ar' ? 'فصل الاهتمامات وتقسيم النظام لطبقات تضمن سهولة الصيانة وقابلية التوسع دون تداخل معقد.' : 'Separation of concerns and layering to ensure maintainability and scalability without complex coupling.'}
            </p>
          </div>
          <div className="group rounded-3xl border border-border bg-surface p-8 transition-all hover:-translate-y-2 hover:shadow-2xl hover:border-secondary/50 relative overflow-hidden">
            <div className="absolute -end-8 -top-8 h-32 w-32 rounded-full bg-secondary/10 blur-2xl transition-all group-hover:bg-secondary/20" />
            <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/10 text-secondary shadow-inner">
              <Server size={28} />
            </div>
            <h3 className="mb-3 text-xl font-bold">{t('قابلية التوسع', 'Scalability')}</h3>
            <p className="text-sm leading-relaxed text-text-muted">
              {locale === 'ar' ? 'تصميم قواعد البيانات وبنية الخوادم لتتحمل أعباء العمل العالية وتنمو مع ازدياد المستخدمين بثبات.' : 'Designing databases and server architecture to handle high workloads and grow steadily with user base.'}
            </p>
          </div>
          <div className="group rounded-3xl border border-border bg-surface p-8 transition-all hover:-translate-y-2 hover:shadow-2xl hover:border-accent/50 relative overflow-hidden">
            <div className="absolute -end-8 -top-8 h-32 w-32 rounded-full bg-accent/10 blur-2xl transition-all group-hover:bg-accent/20" />
            <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-accent shadow-inner">
              <Zap size={28} />
            </div>
            <h3 className="mb-3 text-xl font-bold">{t('الأداء العالي', 'High Performance')}</h3>
            <p className="text-sm leading-relaxed text-text-muted">
              {locale === 'ar' ? 'كتابة خوارزميات فعالة وتقليل استهلاك الموارد لضمان سرعة استجابة فائقة للأنظمة الموزعة.' : 'Writing efficient algorithms and minimizing resource footprint to ensure ultra-fast response times for distributed systems.'}
            </p>
          </div>
        </div>
      </section>

      {/* ===== STATS ===== */}
      <section className="scroll-reveal mb-14">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { end: projectsTotal, suffix: '+', labelAr: 'مشروع', labelEn: 'Projects', icon: Code2, color: 'from-blue-500/20 to-cyan-500/5' },
            { end: skillList.length, suffix: '+', labelAr: 'مهارة تقنية', labelEn: 'Technologies', icon: Braces, color: 'from-sky-500/20 to-cyan-500/5' },
            { end: blogTotal, suffix: '+', labelAr: 'مقال', labelEn: 'Articles', icon: BookOpen, color: 'from-amber-500/20 to-yellow-500/5' },
            { end: 3, suffix: '+', labelAr: 'سنوات خبرة', labelEn: 'Years Exp.', icon: Server, color: 'from-green-500/20 to-emerald-500/5' },
          ].map((s) => {
            const Icon = s.icon
            return (
              <div key={s.labelEn} className="group relative overflow-hidden rounded-2xl border border-border bg-surface p-6 text-center shadow-sm transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl motion-reduce:transition-none">
                <div className={`absolute inset-0 bg-gradient-to-br ${s.color} opacity-0 transition-opacity duration-500 group-hover:opacity-100`} />
                <div className="relative z-10 mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary transition-transform group-hover:scale-110 group-hover:bg-primary group-hover:text-white">
                  <Icon size={24} />
                </div>
                <p className="relative z-10 text-3xl font-extrabold tracking-tight sm:text-4xl text-text">
                  <AnimatedCounter end={s.end} suffix={s.suffix} />
                </p>
                <p className="relative z-10 mt-1 text-xs font-medium uppercase tracking-wider text-text-muted sm:text-sm">{t(s.labelAr, s.labelEn)}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* ===== QUICK BIO + CURRENT FOCUS ===== */}
      <section className="scroll-reveal mb-14 grid gap-5 lg:grid-cols-5">
        <div className="group relative overflow-hidden rounded-3xl border border-border bg-surface p-8 shadow-sm transition-all hover:shadow-xl lg:col-span-3">
          <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-primary/5 blur-3xl transition-all group-hover:bg-primary/20" />
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50">
              <Zap size={20} className="text-primary" />
            </div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-text-muted">
              {t('نبذة سريعة', 'Quick Bio')}
            </h2>
          </div>
          <p className="relative z-10 text-lg leading-relaxed text-text-muted md:text-xl">
            {locale === 'ar'
              ? 'مهندس برمجيات شغوف ببناء أنظمة متينة وقابلة للتوسع. أركز على هندسة النظم (Systems Engineering)، البنية النظيفة (Clean Architecture)، وحل المشكلات المعقدة جذرياً. هدفي هو تصميم وبناء برمجيات عالية الجودة تواكب أفضل المعايير الهندسية، مع اهتمام خاص بالأنظمة الموزعة وهندسة البيانات.'
              : 'Software Engineer passionate about building robust and scalable systems. I focus on Systems Engineering, Clean Architecture, and solving complex problems from the ground up. My goal is to design high-quality software that adheres to top engineering standards, with a keen interest in distributed systems and data engineering.'}
          </p>
          <Link href="/about" className="relative z-10 mt-6 inline-flex items-center gap-2 rounded-xl bg-surface-alt px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            {t('اكتشف المزيد عني', 'Discover more about me')} {locale === 'ar' ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
          </Link>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-border bg-surface p-8 shadow-sm transition-all hover:shadow-xl lg:col-span-2">
          <div className="absolute -bottom-20 -left-20 h-40 w-40 rounded-full bg-accent/10 blur-3xl transition-all hover:scale-150" />
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 shadow-inner">
              <BookOpen size={20} className="text-accent" />
            </div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-text-muted">
              {t('أتعلم حالياً', 'Currently Learning')}
            </h2>
          </div>
          {learning.length > 0 ? (
            <div className="space-y-3 relative z-10">
              {learning.map((s) => (
                <div key={s.id} className="group flex items-center gap-3 rounded-xl border border-border bg-surface-alt/50 px-4 py-3 shadow-sm backdrop-blur-md transition-all hover:bg-surface hover:shadow-md hover:border-accent/30">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/20 text-accent">
                    <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                  </div>
                  <span className="font-semibold text-text">{s.name}</span>
                </div>
              ))}
            </div>
          ) : (
             <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-border bg-surface-alt/50 text-center backdrop-blur-sm">
                <p className="text-sm font-medium text-text-muted">
                  {locale === 'ar' ? 'أستكشف تقنيات وأنظمة جديدة حالياً...' : 'Exploring new technologies & systems...'}
                </p>
             </div>
          )}
          <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-text-muted relative z-10">
            <GitBranch size={14} className="text-accent" />
            <span>{t('التعلم المستمر هو المفتاح', 'Continuous learning is key')}</span>
          </div>
        </div>
      </section>

      {/* ===== FEATURED PROJECTS ===== */}
      <section className="scroll-reveal mb-14">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">{t('مشاريع مميزة', 'Featured Projects')}</h2>
            <p className="mt-1 text-sm text-text-muted">{t('أحدث ما عملت عليه', 'My latest work')}</p>
          </div>
          <Link href="/projects" className="group hidden items-center gap-1 rounded text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-primary sm:flex">
            {t('عرض الكل', 'View All')} {locale === 'ar'
              ? <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
              : <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />}
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-44 animate-pulse rounded-xl bg-surface-alt" />)}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.slice(0, 6).map((p) => {
              const cover = resolveImage(p.cover_image)
              return (
              <Link key={p.id} href={`/projects/${p.slug}`}
                className="group relative overflow-hidden rounded-xl border border-border bg-surface transition-all hover:border-primary/50 hover:shadow-lg hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none">
                <div className="absolute inset-x-0 top-0 z-10 h-1 bg-gradient-to-r from-primary via-secondary to-accent opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100" aria-hidden="true" />
                <div className="relative h-40 w-full overflow-hidden bg-surface-alt">
                  {cover ? (
                    <Image src={cover} alt={locale === 'ar' ? p.title_ar : p.title_en} width={600} height={160} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary-dark via-primary to-secondary" aria-hidden="true">
                      <Sparkles size={28} className="text-white/70" />
                      <span className="px-4 text-center text-xs font-bold text-white/90">{categoryLabel(p.category, locale)}</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100" aria-hidden="true" />
                </div>
                <div className="p-5">
                <div className="mb-2">
                  <span className="rounded-md bg-accent/10 px-2 py-0.5 text-[11px] font-medium text-accent-dark">{categoryLabel(p.category, locale)}</span>
                </div>
                <h3 className="mb-1.5 font-semibold transition-colors group-hover:text-primary">
                  {locale === 'ar' ? p.title_ar : p.title_en}
                </h3>
                <p className="mb-3 line-clamp-2 text-sm leading-relaxed text-text-muted">
                  {locale === 'ar' ? p.brief_ar : p.brief_en}
                </p>
                <div className="flex flex-wrap gap-1">
                  {p.tech_stack?.slice(0, 3).map((tech) => (
                    <span key={tech} className="rounded-md bg-primary-50 px-2 py-0.5 text-[11px] font-medium text-primary-dark">{tech}</span>
                  ))}
                </div>
                </div>
              </Link>
              )
            })}
          </div>
        )}

        {!loading && featured.length === 0 && (
          <p className="rounded-xl border border-dashed border-border bg-surface-alt px-4 py-10 text-center text-sm text-text-muted">
            {t('لا توجد مشاريع مميزة حالياً', 'No featured projects right now')}
          </p>
        )}
        <div className="mt-4 text-center sm:hidden">
          <Link href="/projects" className="inline-flex items-center gap-1 rounded text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-primary">
            {t('عرض الكل', 'View All')} {locale === 'ar' ? <ArrowLeft size={14} /> : <ArrowRight size={14} />}
          </Link>
        </div>
      </section>

      {/* ===== LATEST ARTICLES ===== */}
      {(loading || latestPosts.length > 0) && (
        <section className="scroll-reveal mb-14">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">{t('أحدث المقالات', 'Latest Articles')}</h2>
              <p className="mt-1 text-sm text-text-muted">{t('أفكار وملاحظات من المدونة', 'Thoughts and notes from the blog')}</p>
            </div>
            <Link href="/blog" className="group hidden items-center gap-1 rounded text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-primary sm:flex">
              {t('كل المقالات', 'All articles')} {locale === 'ar'
                ? <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
                : <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />}
            </Link>
          </div>

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
              {[1, 2, 3].map((i) => <div key={i} className="h-56 animate-pulse rounded-xl bg-surface-alt motion-reduce:animate-none" />)}
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {latestPosts.map((p) => {
                const cover = resolveImage(p.cover_image)
                return (
                  <Link key={p.id} href={`/blog/${p.slug}`}
                    className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-all hover:border-primary/50 hover:shadow-lg hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none">
                    <div className="relative h-40 w-full overflow-hidden bg-surface-alt">
                      {cover ? (
                        <Image src={cover} alt={locale === 'ar' ? p.title_ar : p.title_en} width={600} height={160} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center" aria-hidden="true">
                          <BookOpen size={32} className="text-primary/20" />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      {p.published_at && (
                        <p className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-text-muted">
                          <Calendar size={12} aria-hidden="true" className="text-primary" />
                          {new Date(p.published_at).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      )}
                      <h3 className="mb-1.5 font-semibold leading-snug transition-colors group-hover:text-primary">
                        {locale === 'ar' ? p.title_ar : p.title_en}
                      </h3>
                      <p className="line-clamp-2 flex-1 text-sm leading-relaxed text-text-muted">
                        {locale === 'ar' ? p.excerpt_ar : p.excerpt_en}
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
          <div className="mt-4 text-center sm:hidden">
            <Link href="/blog" className="inline-flex items-center gap-1 rounded text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-primary">
              {t('كل المقالات', 'All articles')} {locale === 'ar' ? <ArrowLeft size={14} /> : <ArrowRight size={14} />}
            </Link>
          </div>
        </section>
      )}

      {/* ===== SKILLS (single display — categories) ===== */}
      <section className="scroll-reveal mb-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">{t('التقنيات', 'Technologies')}</h2>
            <p className="mt-1 text-sm text-text-muted">
              {t('الأدوات والمكتبات التي أستخدمها بانتظام', 'Tools and libraries I regularly use')}
            </p>
          </div>
          {!loading && skillList.length > 0 && (
            <div className="relative w-full sm:w-64">
              <input
                value={skillQuery}
                onChange={(e) => setSkillQuery(e.target.value)}
                placeholder={t('بحث في التقنيات...', 'Search technologies...')}
                aria-label={t('بحث في التقنيات', 'Search technologies')}
                className="w-full rounded-xl border border-border bg-surface py-2.5 pe-4 ps-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
          )}
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
            {[1, 2, 3].map((i) => <div key={i} className="h-32 animate-pulse rounded-xl bg-surface-alt motion-reduce:animate-none" />)}
          </div>
        ) : Object.keys(byCategory).length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-surface-alt px-4 py-10 text-center text-sm text-text-muted">
            {t('لا توجد مهارات لعرضها حالياً', 'No skills to display right now')}
          </p>
        ) : visibleCategories.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-surface-alt px-4 py-10 text-center text-sm text-text-muted">
            {t('لا توجد نتائج مطابقة لبحثك', 'No technologies match your search')}
          </p>
        ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCategories.map(([cat, skills]) => {
            const Icon = catIcons[cat] || Code2
            const labels = catLabels[cat] || { ar: cat, en: cat }
            return (
              <div key={cat} className="rounded-xl border border-border bg-surface p-5 transition-all hover:border-primary/50 hover:shadow-md">
                <div className="mb-4 flex items-center gap-2.5">
                  <div className="rounded-lg bg-primary-50 p-2 text-primary">
                    <Icon size={18} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold">{t(labels.ar, labels.en)}</h3>
                    <p className="text-[11px] text-text-muted">{skills.length} {t('تقنية', 'tools')}</p>
                  </div>
                </div>
                <ul className="space-y-2">
                  {skills.map((s) => {
                    const level = Math.min(5, Math.max(0, s.proficiency ?? 0))
                    return (
                      <li key={s.id} className="flex items-center justify-between gap-3 rounded-lg bg-surface-alt/60 px-3 py-2 transition-colors hover:bg-surface-alt">
                        <span className="truncate text-sm font-medium" title={s.name_ar || undefined}>{s.name}</span>
                        <span className="flex shrink-0 items-center gap-1" role="img" aria-label={`${s.name}: ${level}/5 — ${profLabel(level)}`}>
                          {[1, 2, 3, 4, 5].map((i) => (
                            <span
                              key={i}
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 rounded-full ${i <= level ? 'bg-primary' : 'bg-border'}`}
                            />
                          ))}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </div>
        )}
      </section>

      {/* ===== EXPERIENCE TIMELINE ===== */}
      <section className="scroll-reveal mb-14">
        <div className="mb-6">
          <h2 className="text-2xl font-bold sm:text-3xl">{t('المسيرة', 'Journey')}</h2>
          <p className="mt-1 text-sm text-text-muted">{t('محطات رئيسية', 'Key milestones')}</p>
        </div>

        <div className="relative">
          <div className="absolute start-[23px] top-0 h-full w-0.5 bg-border md:start-[31px]" aria-hidden="true" />
          <ol className="space-y-5">
            {[
              {
                yearAr: '2023 - 2026', yearEn: '2023 - 2026',
                titleAr: 'مطور واجهات خلفية — فريق DemoSoft',
                titleEn: 'Backend Developer — DemoSoft Team',
                descAr: 'تحليل وتصميم النظم، تطوير واختبار APIs، العمل ضمن فريق وتصميم أنظمة جاهزة للإنتاج',
                descEn: 'System analysis & design, developing and testing APIs, team collaboration and designing production-ready systems',
                icon: Users, current: false,
              },
              {
                yearAr: '2023 - الآن', yearEn: '2023 - Present',
                titleAr: 'العمل عن بعد — Freelancer',
                titleEn: 'Freelance Developer',
                descAr: 'تطوير مشاريع برمجية وأنظمة مخصصة للعملاء مع التركيز على جودة الأداء وقابلية التوسع',
                descEn: 'Developing custom software projects and systems for clients focusing on performance quality and scalability',
                icon: Briefcase, current: true,
              },
              {
                yearAr: '2023', yearEn: '2023',
                titleAr: 'مؤسس — مجتمع فكر برمجي',
                titleEn: 'Founder — Feker Programming Community',
                descAr: 'تأسيس وإدارة مجتمع برمجي لمساعدة المطورين في حل التحديات البرمجية وتقديم إرشادات تقنية',
                descEn: 'Founded and managed a programming community to help developers solve challenges and provide technical guidance',
                icon: Flag, current: false,
              },
            ].map((item) => {
              const Icon = item.icon
              return (
              <li key={item.titleEn} className="relative flex gap-4 md:gap-6">
                <div className="relative z-10 flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary/10 text-primary md:h-[62px] md:w-[62px]" aria-hidden="true">
                  <Icon size={22} className="md:h-7 md:w-7" />
                  {item.current && (
                    <span className="absolute -end-0.5 -top-0.5 flex h-3.5 w-3.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75 motion-reduce:animate-none" />
                      <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-background bg-success" />
                    </span>
                  )}
                </div>
                <div className="flex-1 rounded-xl border border-border bg-surface p-4 transition-all hover:border-primary/50 hover:shadow-md focus-within:border-primary/50 md:p-5">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-primary-50 px-2 py-0.5 text-[11px] font-bold text-primary-dark" dir="ltr">
                      {locale === 'ar' ? item.yearAr : item.yearEn}
                    </span>
                    {item.current && (
                      <span className="rounded-md bg-green-100 px-2 py-0.5 text-[11px] font-bold text-green-700">
                        {t('مستمر', 'Present')}
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold">{t(item.titleAr, item.titleEn)}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-text-muted">{t(item.descAr, item.descEn)}</p>
                </div>
              </li>
              )
            })}
          </ol>
        </div>
      </section>


      {/* ===== TESTIMONIALS ===== */}
      <TestimonialsSection />

      {/* ===== CTA ===== */}
      <section className="scroll-reveal relative overflow-hidden rounded-2xl">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary-dark to-secondary" />
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/5 blur-2xl" />
          <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-white/5 blur-2xl" />
        </div>
        <div className="relative px-6 py-14 text-center text-white sm:px-16 sm:py-20">
          <div className="mx-auto mb-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium backdrop-blur-sm">
            <Sparkles size={14} aria-hidden="true" />
            {t('فرصة للتعاون', 'Collaboration')}
          </div>
          <h2 className="mb-3 text-2xl font-bold sm:text-4xl">
            {t('هل لديك مشروع؟', 'Have a Project?')}
          </h2>
          <p className="mx-auto mb-8 max-w-xl text-sm text-white/80 sm:text-base">
            {t('أنا متاح للمشاريع المستقلة وفرص العمل عن بعد.', "I'm available for freelance and remote opportunities.")}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-surface px-6 py-3 text-sm font-semibold text-primary shadow-lg transition-all hover:bg-white/90 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:translate-y-0">
              <Mail size={16} /> {t('تواصل معي', 'Get in Touch')}
            </Link>
            <a href={resumeUrlFromSettings(siteSettings)} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-white/10 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:translate-y-0">
              <Download size={16} /> {t('السيرة الذاتية', 'Resume')}
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
