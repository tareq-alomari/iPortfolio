'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { projects as projectsApi, skills as skillsApi, settings as settingsApi } from '@/lib/api'
import type { Project, Skill, Settings } from '@/lib/types'
import {
  ArrowLeft, Code2, Sparkles, Download, Mail, Database, Server, Cpu, Braces, Terminal,
  ExternalLink, GraduationCap, BookOpen, Globe, GitBranch, Layers, Zap, CheckCircle2,
} from 'lucide-react'
import { AnimatedCounter } from '@/components/AnimatedCounter'
import { TestimonialsSection } from '@/components/TestimonialsSection'

const catIcons: Record<string, any> = {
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

  const rolesAr = ['مهندس برمجيات', 'مهندس نظم', 'مطور أنظمة خلفية', 'شغوف بهندسة البيانات']
  const rolesEn = ['Software Engineer', 'Systems Architect', 'Backend Developer', 'Data Engineering Enthusiast']
  
  const [roleIndex, setRoleIndex] = useState(0)
  const [displayText, setDisplayText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const currentRoles = locale === 'ar' ? rolesAr : rolesEn
    const targetText = currentRoles[roleIndex]
    
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        if (displayText.length < targetText.length) {
          setDisplayText(targetText.slice(0, displayText.length + 1))
        } else {
          setTimeout(() => setIsDeleting(true), 2000)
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

    return () => clearTimeout(timeout)
  }, [displayText, isDeleting, roleIndex, locale])

  const byCategory = skillList.reduce<Record<string, Skill[]>>((acc, s) => {
    ;(acc[s.category] ||= []).push(s)
    return acc
  }, {})

  const learning = skillList.filter((s) => learningSet.has(s.name))
  const mastered = skillList.filter((s) => s.proficiency && s.proficiency >= 4)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:py-12 overflow-hidden">
      {/* ===== HERO ===== */}
      <section className="relative mb-20 pb-12 pt-12 md:pt-20 lg:pt-28">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -right-32 -bottom-32 h-96 w-96 rounded-full bg-secondary/10 blur-3xl" />
        </div>

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          {/* TEXT SIDE */}
          <div className="order-2 text-center lg:order-1 lg:text-start animate-fade-in-up">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-50 px-4 py-1.5 text-xs font-medium text-primary-dark shadow-sm">
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-success" />
              {t('متاح للعمل', 'Available for work')}
            </div>

            <h1 className="mb-4 text-4xl font-extrabold leading-tight md:text-5xl lg:text-7xl">
              {locale === 'ar' ? (
                <>مرحباً، أنا <br/><span className="gradient-text">طارق العمري</span></>
              ) : (
                <>Hi, I&apos;m <br/><span className="gradient-text">Tareq Al-Omari</span></>
              )}
            </h1>

            <p className="mb-6 h-8 text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-text to-text-muted md:text-3xl">
              {displayText}<span className="inline-block w-[3px] h-[1em] bg-primary ml-1 -mb-1 animate-pulse" />
            </p>

            <p className="mb-8 text-base leading-relaxed text-text-muted md:text-lg max-w-lg mx-auto lg:mx-0">
              {locale === 'ar'
                ? (siteSettings.about_text_ar || 'أصمم وأبني أنظمة برمجية متينة وقابلة للتوسع. أركز على البنية النظيفة (Clean Architecture)، وتحسين الأداء، وحل المشكلات الهندسية المعقدة لتقديم حلول تقنية تتحمل أحمال العمل العالية.')
                : (siteSettings.about_text_en || 'Architecting and building robust, scalable software systems. Focused on Clean Architecture, performance optimization, and solving complex engineering problems to deliver enterprise-grade solutions.')}
            </p>

            <div className="mb-8 flex flex-wrap justify-center gap-4 lg:justify-start">
              <Link href="/projects" className="gradient-bg rounded-xl px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary/30 transition-all hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-1">
                {t('تصفح المشاريع', 'Browse Projects')}
              </Link>
              <Link href="/contact" className="rounded-xl border-2 border-primary/20 bg-white/50 px-8 py-3.5 text-sm font-bold text-text backdrop-blur-sm transition-all hover:border-primary/50 hover:bg-white hover:shadow-lg hover:-translate-y-1">
                {t('تواصل معي', 'Contact Me')}
              </Link>
            </div>

            <div className="flex items-center justify-center gap-5 lg:justify-start">
              <a href="https://github.com/tareq-alomari" target="_blank" rel="noreferrer"
                className="group relative rounded-full bg-white p-3 shadow-sm transition-all hover:shadow-md hover:-translate-y-1" aria-label="GitHub">
                <div className="absolute inset-0 rounded-full bg-primary opacity-0 transition-opacity group-hover:opacity-10" />
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-text-muted transition-colors group-hover:text-primary"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
              </a>
              <a href="https://linkedin.com/in/tareq-alomari" target="_blank" rel="noreferrer"
                className="group relative rounded-full bg-white p-3 shadow-sm transition-all hover:shadow-md hover:-translate-y-1" aria-label="LinkedIn">
                <div className="absolute inset-0 rounded-full bg-primary opacity-0 transition-opacity group-hover:opacity-10" />
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-text-muted transition-colors group-hover:text-primary"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
              </a>
              <a href="https://x.com/tareq_alomari" target="_blank" rel="noreferrer"
                className="group relative rounded-full bg-white p-3 shadow-sm transition-all hover:shadow-md hover:-translate-y-1" aria-label="X">
                <div className="absolute inset-0 rounded-full bg-primary opacity-0 transition-opacity group-hover:opacity-10" />
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-text-muted transition-colors group-hover:text-primary"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              </a>
              <Link href="/contact" className="group relative rounded-full bg-white p-3 shadow-sm transition-all hover:shadow-md hover:-translate-y-1" aria-label="Contact">
                <div className="absolute inset-0 rounded-full bg-primary opacity-0 transition-opacity group-hover:opacity-10" />
                <Mail size={20} className="text-text-muted transition-colors group-hover:text-primary" />
              </Link>
            </div>
          </div>

          {/* IMAGE SIDE */}
          <div className="order-1 flex justify-center lg:order-2 animate-fade-in-up stagger-2">
            <div className="relative">
              {/* Decorative elements behind the image */}
              <div className="absolute -inset-4 animate-float rounded-full bg-gradient-to-tr from-primary/30 to-secondary/30 blur-2xl" />
              <div className="absolute -bottom-6 -left-6 h-24 w-24 rounded-full bg-accent/20 blur-xl animate-float stagger-2" />
              <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/20 blur-xl animate-float stagger-3" />
              
              <div className="relative h-64 w-64 md:h-80 md:w-80 lg:h-[400px] lg:w-[400px]">
                <div className="gradient-border h-full w-full rounded-full p-1.5 shadow-2xl overflow-hidden">
                  <div className="h-full w-full rounded-full overflow-hidden bg-white">
                    <img 
                      src="/images/me.jpg" 
                      alt="Tareq Al-Omari" 
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                  </div>
                </div>
              </div>

              {/* Floating badges */}
              <div className="absolute -bottom-2 -left-2 md:bottom-4 md:-left-4 lg:-left-8 glass-card animate-float stagger-1 flex items-center gap-2 md:gap-3 rounded-2xl p-2 md:p-3 shadow-xl">
                <div className="flex h-8 w-8 md:h-10 md:w-10 items-center justify-center rounded-full bg-primary-50 text-primary">
                  <Code2 size={18} className="md:w-5 md:h-5" />
                </div>
                <div>
                  <p className="text-[10px] md:text-xs font-semibold text-text-muted">{t('خبرة', 'Experience')}</p>
                  <p className="text-xs md:text-sm font-bold">3+ {t('سنوات', 'Years')}</p>
                </div>
              </div>

              <div className="absolute -right-2 top-8 md:-right-4 md:top-12 lg:-right-8 glass-card animate-float stagger-3 flex items-center gap-2 md:gap-3 rounded-2xl p-2 md:p-3 shadow-xl">
                <div className="flex h-8 w-8 md:h-10 md:w-10 items-center justify-center rounded-full bg-green-50 text-green-600">
                  <CheckCircle2 size={18} className="md:w-5 md:h-5" />
                </div>
                <div>
                  <p className="text-[10px] md:text-xs font-semibold text-text-muted">{t('مشاريع', 'Projects')}</p>
                  <p className="text-xs md:text-sm font-bold">36+ {t('مكتملة', 'Completed')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== INFINITE TECH MARQUEE ===== */}
      <section className="mb-20 overflow-hidden relative">
        <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-background to-transparent z-10" />
        <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-background to-transparent z-10" />
        <div className="flex w-[200%] gap-4 animate-marquee py-4 hover:[animation-play-state:paused]">
          {[...skillList, ...skillList, ...skillList].map((s, i) => (
            <div key={`${s.id}-${i}`} className="flex-shrink-0 flex items-center gap-3 rounded-full border border-border bg-surface-alt/40 px-6 py-3 backdrop-blur-md transition-all hover:bg-surface hover:shadow-lg hover:scale-105 cursor-default group">
              {s.icon ? (
                <img src={s.icon} alt={s.name} className="h-6 w-6 object-contain filter grayscale transition-all group-hover:grayscale-0" />
              ) : (
                <Code2 size={18} className="text-text-muted group-hover:text-primary transition-colors" />
              )}
              <span className="font-bold text-text-muted group-hover:text-text transition-colors">{s.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ===== ENGINEERING PHILOSOPHY ===== */}
      <section className="mb-20">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold md:text-4xl">{t('فلسفتي الهندسية', 'Engineering Philosophy')}</h2>
          <p className="mt-4 text-text-muted max-w-2xl mx-auto">{t('لا أكتفي بكتابة الكود، بل أبني أنظمة متينة تعيش طويلاً وتتحمل التوسع.', 'I don\'t just write code, I build robust systems that live long and scale gracefully.')}</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="group rounded-3xl border border-border bg-white p-8 transition-all hover:-translate-y-2 hover:shadow-2xl hover:border-primary/50 relative overflow-hidden">
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/10 blur-2xl transition-all group-hover:bg-primary/20" />
            <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner">
              <Layers size={28} />
            </div>
            <h3 className="mb-3 text-xl font-bold">{t('البنية النظيفة', 'Clean Architecture')}</h3>
            <p className="text-sm leading-relaxed text-text-muted">
              {locale === 'ar' ? 'فصل الاهتمامات وتقسيم النظام لطبقات تضمن سهولة الصيانة وقابلية التوسع دون تداخل معقد.' : 'Separation of concerns and layering to ensure maintainability and scalability without complex coupling.'}
            </p>
          </div>
          <div className="group rounded-3xl border border-border bg-white p-8 transition-all hover:-translate-y-2 hover:shadow-2xl hover:border-secondary/50 relative overflow-hidden">
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-secondary/10 blur-2xl transition-all group-hover:bg-secondary/20" />
            <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/10 text-secondary shadow-inner">
              <Server size={28} />
            </div>
            <h3 className="mb-3 text-xl font-bold">{t('قابلية التوسع', 'Scalability')}</h3>
            <p className="text-sm leading-relaxed text-text-muted">
              {locale === 'ar' ? 'تصميم قواعد البيانات وبنية الخوادم لتتحمل أعباء العمل العالية وتنمو مع ازدياد المستخدمين بثبات.' : 'Designing databases and server architecture to handle high workloads and grow steadily with user base.'}
            </p>
          </div>
          <div className="group rounded-3xl border border-border bg-white p-8 transition-all hover:-translate-y-2 hover:shadow-2xl hover:border-accent/50 relative overflow-hidden">
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-accent/10 blur-2xl transition-all group-hover:bg-accent/20" />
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
      <section className="mb-14">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { end: 36, suffix: '+', labelAr: 'مشروع', labelEn: 'Projects', icon: Code2, color: 'from-blue-500/20 to-cyan-500/5' },
            { end: 30, suffix: '+', labelAr: 'مهارة تقنية', labelEn: 'Technologies', icon: Braces, color: 'from-purple-500/20 to-pink-500/5' },
            { end: 3, suffix: '+', labelAr: 'سنوات خبرة', labelEn: 'Years Exp.', icon: Server, color: 'from-green-500/20 to-emerald-500/5' },
            { end: 6, suffix: '+', labelAr: 'شهادة ودورة', labelEn: 'Certificates', icon: GraduationCap, color: 'from-orange-500/20 to-yellow-500/5' },
          ].map((s, idx) => {
            const Icon = s.icon
            return (
              <div key={s.labelEn} className="group relative overflow-hidden rounded-2xl border border-border bg-white p-6 text-center shadow-sm transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl" style={{ animationDelay: `${idx * 0.1}s` }}>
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
      <section className="mb-14 grid gap-5 lg:grid-cols-5">
        <div className="group relative overflow-hidden rounded-3xl border border-border bg-white p-8 shadow-sm transition-all hover:shadow-xl lg:col-span-3">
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
          <Link href="/about" className="relative z-10 mt-6 inline-flex items-center gap-2 rounded-xl bg-surface-alt px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-white">
            {t('اكتشف المزيد عني', 'Discover more about me')} <ArrowLeft size={16} />
          </Link>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-border bg-white p-8 shadow-sm transition-all hover:shadow-xl lg:col-span-2">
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
      <section className="mb-14">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">{t('مشاريع مميزة', 'Featured Projects')}</h2>
            <p className="mt-1 text-sm text-text-muted">{t('أحدث ما عملت عليه', 'My latest work')}</p>
          </div>
          <Link href="/projects" className="group hidden items-center gap-1 text-sm font-medium text-primary sm:flex">
            {t('عرض الكل', 'View All')} <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-44 animate-pulse rounded-xl bg-gray-200" />)}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.slice(0, 6).map((p) => (
              <Link key={p.id} href={`/projects/${p.slug}`}
                className="group relative rounded-xl border border-border bg-white p-5 transition-all hover:border-primary/50 hover:shadow-lg hover:-translate-y-0.5">
                <div className="absolute inset-x-0 top-0 h-1 rounded-t-xl bg-gradient-to-r from-primary via-secondary to-accent opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="mb-2">
                  <span className="rounded-md bg-accent/10 px-2 py-0.5 text-[11px] font-medium text-accent-dark">{p.category}</span>
                </div>
                <h3 className="mb-1.5 font-semibold transition-colors group-hover:text-primary">
                  {locale === 'ar' ? p.title_ar : p.title_en}
                </h3>
                <p className="mb-3 line-clamp-2 text-sm leading-relaxed text-text-muted">
                  {locale === 'ar' ? p.brief_ar : p.brief_en}
                </p>
                <div className="flex flex-wrap gap-1">
                  {p.tech_stack?.slice(0, 3).map((t) => (
                    <span key={t} className="rounded-md bg-primary-50 px-2 py-0.5 text-[11px] font-medium text-primary-dark">{t}</span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-4 text-center sm:hidden">
          <Link href="/projects" className="inline-flex items-center gap-1 text-sm font-medium text-primary">
            {t('عرض الكل', 'View All')} <ArrowLeft size={14} />
          </Link>
        </div>
      </section>

      {/* ===== SKILLS (single display — categories) ===== */}
      <section className="mb-14">
        <div className="mb-6">
          <h2 className="text-2xl font-bold sm:text-3xl">{t('التقنيات', 'Technologies')}</h2>
          <p className="mt-1 text-sm text-text-muted">
            {t('الأدوات والمكتبات التي أستخدمها بانتظام', 'Tools and libraries I regularly use')}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(byCategory).map(([cat, skills]) => {
            const Icon = catIcons[cat] || Code2
            const labels = catLabels[cat] || { ar: cat, en: cat }
            return (
              <div key={cat} className="rounded-xl border border-border bg-white p-5 transition-all hover:border-primary/50 hover:shadow-md">
                <div className="mb-3 flex items-center gap-2.5">
                  <div className="rounded-lg bg-primary-50 p-2 text-primary">
                    <Icon size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold">{t(labels.ar, labels.en)}</h3>
                    <p className="text-[11px] text-text-muted">{skills.length} {t('تقنية', 'tools')}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((s) => (
                    <span key={s.id} className="rounded-md bg-surface-alt px-2.5 py-1 text-xs font-medium text-text-muted transition-colors hover:bg-primary-50 hover:text-primary-dark">
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* ===== EXPERIENCE TIMELINE ===== */}
      <section className="mb-14">
        <div className="mb-6">
          <h2 className="text-2xl font-bold sm:text-3xl">{t('المسيرة', 'Journey')}</h2>
          <p className="mt-1 text-sm text-text-muted">{t('محطات رئيسية', 'Key milestones')}</p>
        </div>

        <div className="relative">
          <div className="absolute right-[23px] top-0 h-full w-0.5 bg-border md:right-[31px]" />
          <div className="space-y-5">
            {[
              {
                year: '2023 - 2026',
                titleAr: 'مطور واجهات خلفية — فريق DemoSoft',
                titleEn: 'Backend Developer — DemoSoft Team',
                descAr: 'تحليل وتصميم النظم، تطوير واختبار APIs، العمل ضمن فريق وتصميم أنظمة جاهزة للإنتاج',
                descEn: 'System analysis & design, developing and testing APIs, team collaboration and designing production-ready systems',
              },
              {
                year: '2023 - الآن',
                titleAr: 'العمل عن بعد — Freelancer',
                titleEn: 'Freelance Developer',
                descAr: 'تطوير مشاريع برمجية وأنظمة مخصصة للعملاء مع التركيز على جودة الأداء وقابلية التوسع',
                descEn: 'Developing custom software projects and systems for clients focusing on performance quality and scalability',
              },
              {
                year: '2023',
                titleAr: 'مؤسس — مجتمع فكر برمجي',
                titleEn: 'Founder — Feker Programming Community',
                descAr: 'تأسيس وإدارة مجتمع برمجي لمساعدة المطورين في حل التحديات البرمجية وتقديم إرشادات تقنية',
                descEn: 'Founded and managed a programming community to help developers solve challenges and provide technical guidance',
              },
            ].map((item, i) => (
              <div key={i} className="relative flex gap-4 md:gap-6">
                <div className="relative z-10 flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary md:h-[62px] md:w-[62px]">
                  <span className="text-xs font-bold md:text-sm">{item.year}</span>
                </div>
                <div className="rounded-xl border border-border bg-white p-4 transition-all hover:border-primary/50 hover:shadow-md md:p-5 flex-1">
                  <h3 className="font-semibold">{t(item.titleAr, item.titleEn)}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-text-muted">{t(item.descAr, item.descEn)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== OPEN SOURCE (improved) ===== */}
      <section className="mb-14">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">{t('المصادر المفتوحة', 'Open Source')}</h2>
            <p className="mt-1 text-sm text-text-muted">{t('مساهماتي ومشاريعي المفتوحة', 'My contributions & open projects')}</p>
          </div>
          <a href="https://github.com/tareq-alomari" target="_blank" rel="noreferrer"
            className="group hidden items-center gap-1 text-sm font-medium text-primary sm:flex">
            GitHub <ExternalLink size={12} className="transition-transform group-hover:-translate-y-0.5" />
          </a>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              name: 'Analiyse',
              descAr: 'منصة تحليل بيانات (تحت التطوير) — Python، Django، PostgreSQL',
              descEn: 'Data analysis platform (WIP) — Python, Django, PostgreSQL',
              icon: Database,
            },
            {
              name: 'Portfolio API',
              descAr: 'API متكاملة للمعرض الشخصي — .NET، Clean Architecture، C#',
              descEn: 'Full-featured portfolio API — .NET, Clean Architecture, C#',
              icon: Server,
            },
            {
              name: 'OpenCode',
              descAr: 'مساهمات في أدوات الذكاء الاصطناعي مفتوحة المصدر',
              descEn: 'Contributions to open-source AI tooling',
              icon: Terminal,
            },
          ].map((repo) => {
            const Icon = repo.icon
            return (
              <div key={repo.name} className="rounded-xl border border-border bg-white p-5 transition-all hover:border-primary/50 hover:shadow-md">
                <div className="mb-3 flex items-center gap-2.5">
                  <div className="rounded-lg bg-surface-alt p-2 text-text-muted">
                    <Layers size={16} />
                  </div>
                  <div className="flex items-center gap-2">
                    <Globe size={14} className="text-text-muted" />
                    <span className="text-sm font-semibold">{repo.name}</span>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-text-muted">
                  {t(repo.descAr, repo.descEn)}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <TestimonialsSection />

      {/* ===== CTA ===== */}
      <section className="relative overflow-hidden rounded-2xl">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary-dark to-secondary" />
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/5 blur-2xl" />
          <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-white/5 blur-2xl" />
        </div>
        <div className="relative px-6 py-14 text-center text-white sm:px-16 sm:py-20">
          <div className="mx-auto mb-4 inline-flex rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium backdrop-blur-sm">
            <Sparkles size={14} className="ml-1.5" />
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
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-primary shadow-lg transition-all hover:bg-white/90 hover:-translate-y-0.5">
              <Mail size={16} /> {t('تواصل معي', 'Get in Touch')}
            </Link>
            <a href="/Tareq-AlOmari-CV.pdf" target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-white/10 hover:-translate-y-0.5">
              <Download size={16} /> {t('السيرة الذاتية', 'Resume')}
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
