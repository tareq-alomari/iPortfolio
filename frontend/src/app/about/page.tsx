'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useLocale } from '@/context/LocaleContext'
import { settings as api, skills as skillsApi, projects as projectsApi, resolveImage, categoryLabel, resumeUrlFromSettings } from '@/lib/api'
import type { Settings, Skill, Project } from '@/lib/types'
import {
  Code2, Database, Cpu, Wrench, Terminal, Download, GraduationCap, MapPin,
  Mail, Calendar, ExternalLink, Award, Heart, Globe, Server,
  ArrowLeft, ArrowRight, Sparkles, Zap, Layers, Star, Trophy, ChevronDown,
} from 'lucide-react'
import { AnimatedCounter } from '@/components/AnimatedCounter'

const catIcons: Record<string, any> = {
  language: Code2, database: Database, ai: Cpu, devops: Terminal, tool: Wrench,
}

const catLabels: Record<string, { ar: string; en: string }> = {
  language: { ar: 'لغات برمجة', en: 'Programming Languages' },
  database: { ar: 'قواعد بيانات', en: 'Databases' },
  ai: { ar: 'ذكاء اصطناعي', en: 'AI & Machine Learning' },
  devops: { ar: 'DevOps', en: 'DevOps & Tools' },
  tool: { ar: 'أدوات', en: 'Tools' },
  methodology: { ar: 'منهجيات', en: 'Methodologies' },
}

const profLabels: Record<number, { ar: string; en: string }> = {
  1: { ar: 'مبتدئ', en: 'Beginner' },
  2: { ar: 'أساسي', en: 'Elementary' },
  3: { ar: 'متوسط', en: 'Intermediate' },
  4: { ar: 'متقدم', en: 'Advanced' },
  5: { ar: 'متمرس', en: 'Expert' },
}

const profWidth: Record<number, string> = {
  1: 'w-1/5', 2: 'w-2/5', 3: 'w-3/5', 4: 'w-4/5', 5: 'w-full',
}

const timeline = [
  {
    year: '2022 - 2026',
    titleAr: 'بكالوريوس علوم حاسوب — جامعة إب',
    titleEn: 'Bachelor of Computer Science — University of Ibb',
    descAr: 'دراسة هندسة البرمجيات، هياكل البيانات، الخوارزميات، وتصميم النظم.',
    descEn: 'Studying Software Engineering, Data Structures, Algorithms, and System Design.',
    icon: GraduationCap,
  },
  {
    year: '2023 - 2026',
    titleAr: 'مطور واجهات خلفية — فريق DemoSoft',
    titleEn: 'Backend Developer — DemoSoft Team',
    descAr: 'تحليل وتصميم النظم، تطوير واختبار APIs، العمل ضمن فريق وتصميم أنظمة جاهزة للإنتاج',
    descEn: 'System analysis & design, developing and testing APIs, team collaboration and designing production-ready systems',
    icon: Server,
  },
  {
    year: '2023 - الآن',
    titleAr: 'العمل عن بعد — Freelancer',
    titleEn: 'Freelance Developer',
    descAr: 'تطوير مشاريع برمجية وأنظمة مخصصة للعملاء مع التركيز على جودة الأداء وقابلية التوسع',
    descEn: 'Developing custom software projects and systems for clients focusing on performance quality and scalability',
    icon: Code2,
  },
  {
    year: '2023',
    titleAr: 'مؤسس — مجتمع فكر برمجي',
    titleEn: 'Founder — Feker Programming Community',
    descAr: 'تأسيس وإدارة مجتمع برمجي لمساعدة المطورين في حل التحديات البرمجية وتقديم إرشادات تقنية',
    descEn: 'Founded and managed a programming community to help developers solve challenges and provide technical guidance',
    icon: Globe,
  },
]

const interests = [
  {
    ar: 'الأنظمة الموزعة و Microservices',
    en: 'Distributed Systems & Microservices',
    icon: Layers,
  },
  {
    ar: 'الذكاء الاصطناعي وتعلم الآلة',
    en: 'AI & Machine Learning',
    icon: Cpu,
  },
  {
    ar: 'الحوسبة السحابية (Azure, AWS)',
    en: 'Cloud Computing (Azure, AWS)',
    icon: Globe,
  },
  {
    ar: 'البرمجيات مفتوحة المصدر',
    en: 'Open Source Software',
    icon: Heart,
  },
]

const certifications = [
  {
    titleAr: 'دبلوم متقدم في اللغة الإنجليزية',
    titleEn: 'Advanced Diploma in English Language',
    orgAr: 'معهد سبيك ناو',
    orgEn: 'Speak Now Institute',
    year: '2022 - 2023',
  },
  {
    titleAr: 'الرخصة الدولية لقيادة الحاسوب الآلي (IC3)',
    titleEn: 'IC3 Digital Literacy Certification',
    orgAr: 'الرخصة الدولية',
    orgEn: 'IC3 Global',
    year: '2023',
  },
  {
    titleAr: 'دورة في إدارة المشاريع البرمجية Agile',
    titleEn: 'Agile Software Project Management Course',
    orgAr: 'دورة مهنية',
    orgEn: 'Professional Course',
    year: '2023',
  },
  {
    titleAr: 'دورة في تعلم الآلة',
    titleEn: 'Machine Learning Course',
    orgAr: 'Kaggle',
    orgEn: 'Kaggle',
    year: '2024',
  },
  {
    titleAr: 'دورة مبادئ التسويق الإلكتروني',
    titleEn: 'Principles of E-Marketing Course',
    orgAr: 'دورة مهنية',
    orgEn: 'Professional Course',
    year: '2023',
  },
]

const faqs = [
  {
    qAr: 'ما هي التقنيات التي يستخدمها طارق العمري؟',
    qEn: 'What technologies does Tareq Al-Omari use?',
    aAr: 'يستخدم طارق العمري تقنيات حديثة وقوية في تطوير الأنظمة الخلفية مثل Node.js و Express و NestJS بالإضافة إلى Python و Django. وفي جانب قواعد البيانات يتقن PostgreSQL و MongoDB، مع خبرة في بناء المعمارية السحابية و Docker.',
    aEn: 'Tareq Al-Omari uses modern and robust backend technologies like Node.js, Express, NestJS, and Python (Django). For databases, he is proficient in PostgreSQL and MongoDB, alongside cloud architecture and Docker.'
  },
  {
    qAr: 'كيف يمكنني التواصل مع طارق العمري لتوظيفه أو التعاون في مشروع؟',
    qEn: 'How can I contact Tareq Al-Omari for hiring or collaboration?',
    aAr: 'يمكنك التواصل مع طارق العمري مباشرة عبر صفحة "تواصل معي" في الموقع، أو إرسال بريد إلكتروني، أو التواصل عبر حساباته الرسمية في LinkedIn. يرحب دائماً بمناقشة المشاريع البرمجية الطموحة.',
    aEn: 'You can contact Tareq directly via the "Contact" page, email, or through his official LinkedIn profile. He is always open to discussing ambitious software projects.'
  },
  {
    qAr: 'ما هي منهجية طارق العمري في تطوير البرمجيات؟',
    qEn: 'What is Tareq Al-Omari\'s software development methodology?',
    aAr: 'يعتمد طارق على مبادئ هندسة البرمجيات النظيفة (Clean Architecture) والتصميم الموجه بالمجال (DDD). يركز على كتابة كود قابل للتوسع والصيانة، مع الاهتمام بالأداء العالي في الأنظمة الموزعة (Distributed Systems).',
    aEn: 'Tareq adopts Clean Architecture and Domain-Driven Design (DDD) principles. He focuses on writing scalable and maintainable code, with high attention to performance in Distributed Systems.'
  }
]


export default function AboutPage() {
  const { locale, t } = useLocale()
  const [settings, setSettings] = useState<Settings>({})
  const [skills, setSkills] = useState<Skill[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  useEffect(() => {
    Promise.allSettled([
      api.get(),
      skillsApi.list(),
      projectsApi.list({ limit: '6' }),
    ]).then(([s, sk, p]) => {
      if (s.status === 'fulfilled') setSettings(s.value || {})
      if (sk.status === 'fulfilled') setSkills(Array.isArray(sk.value) ? sk.value : [])
      if (p.status === 'fulfilled') setProjects(Array.isArray(p.value?.data) ? p.value.data : [])
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const groups = skills.reduce<Record<string, Skill[]>>((acc, s) => {
    ; (acc[s.category] ||= []).push(s)
    return acc
  }, {})

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      {/* ===== HERO ===== */}
      <section className="scroll-reveal relative mb-16 overflow-hidden rounded-3xl bg-surface p-8 text-center md:p-16 border border-border shadow-sm">
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />

        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-6 relative">
            <div className="absolute -inset-2 animate-pulse rounded-full bg-gradient-to-tr from-primary to-secondary blur-md opacity-30" />
            <div className="relative h-32 w-32 md:h-40 md:w-40 overflow-hidden rounded-full border-4 border-white shadow-xl">
              <Image src="/images/me.jpg" alt={t('طارق العمري', 'Tareq Al-Omari')} width={160} height={160} priority sizes="160px" className="h-full w-full object-cover transition-transform duration-500 hover:scale-110 motion-reduce:transition-none" />
            </div>
          </div>

          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-xs font-semibold text-primary-dark shadow-sm backdrop-blur-sm">
            <Award size={14} className="text-accent" />
            {t('نبذة عني', 'About Me')}
          </div>

          <h1 className="mb-3 text-4xl font-extrabold md:text-5xl lg:text-6xl">
            <span className="gradient-text">{t('طارق العمري', 'Tareq Al-Omari')}</span>
          </h1>

          <p className="mb-6 max-w-2xl text-lg font-medium text-text-muted md:text-xl">
            {locale === 'ar'
              ? (settings.about_text_ar || 'مهندس برمجيات | هندسة النظم')
              : (settings.about_text_en || 'Software Engineer | Systems Architecture')}
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            <a href="https://www.ibbuniv.edu.ye" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-white/60 px-4 py-2 text-sm font-medium text-text backdrop-blur-sm shadow-sm transition-all hover:-translate-y-0.5 hover:bg-surface hover:shadow-md border border-white/40">
              <GraduationCap size={16} className="text-primary" />
              {t('جامعة إب', 'University of Ibb')}
            </a>
            <span className="inline-flex items-center gap-2 rounded-xl bg-white/60 px-4 py-2 text-sm font-medium text-text backdrop-blur-sm shadow-sm border border-white/40">
              <MapPin size={16} className="text-secondary" aria-hidden="true" />
              {t('اليمن', 'Yemen')}
            </span>
            <span className="inline-flex items-center gap-2 rounded-xl bg-white/60 px-4 py-2 text-sm font-medium text-text backdrop-blur-sm shadow-sm border border-white/40">
              <Calendar size={16} className="text-accent" aria-hidden="true" />
              2022 - 2026
            </span>
          </div>
        </div>
      </section>

      {/* ===== STATS ===== */}
      <section className="scroll-reveal mb-12">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { end: 36, suffix: '+', labelAr: 'مشروع', labelEn: 'Projects', icon: Code2, color: 'from-blue-500/20 to-cyan-500/5' },
            { end: 30, suffix: '+', labelAr: 'مهارة تقنية', labelEn: 'Technologies', icon: Zap, color: 'from-sky-500/20 to-cyan-500/5' },
            { end: 6, suffix: '+', labelAr: 'شهادة', labelEn: 'Certifications', icon: Trophy, color: 'from-amber-500/20 to-yellow-500/5' },
            { end: 3, suffix: '+', labelAr: 'سنوات خبرة', labelEn: 'Years Exp.', icon: Star, color: 'from-green-500/20 to-emerald-500/5' },
          ].map((s) => {
            const Icon = s.icon
            return (
              <div key={s.labelEn} className="group relative overflow-hidden rounded-xl border border-border bg-surface p-5 text-center shadow-sm transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl motion-reduce:transition-none">
                <div className={`absolute inset-0 bg-gradient-to-br ${s.color} opacity-0 transition-opacity duration-500 group-hover:opacity-100 motion-reduce:transition-none`} aria-hidden="true" />
                <div className="relative z-10 mx-auto mb-2 inline-flex rounded-xl bg-primary-50 p-2.5 text-primary transition-all group-hover:scale-110 group-hover:bg-primary group-hover:text-white motion-reduce:transition-none">
                  <Icon size={20} aria-hidden="true" />
                </div>
                <p className="relative z-10 text-2xl font-extrabold tracking-tight sm:text-3xl">
                  <AnimatedCounter end={s.end} suffix={s.suffix} />
                </p>
                <p className="relative z-10 mt-1 text-xs font-medium uppercase tracking-wider text-text-muted sm:text-sm">{t(s.labelAr, s.labelEn)}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* ===== DETAILED BIO ===== */}
      <section className="scroll-reveal mb-12">
        <div className="grid gap-8 md:grid-cols-5">
          <div className="md:col-span-3">
            <div className="rounded-xl border border-border bg-surface-alt p-6 md:p-8">
              <h2 className="mb-4 text-xl font-bold">{t('من أنا؟', 'Who Am I?')}</h2>
              <div className="space-y-4 text-base leading-relaxed text-text-muted">
                {locale === 'ar' ? (
                  <>
                    <p>
                      مهندس برمجيات حقيقي وشغوف، أدرس علوم الحاسوب في <strong>جامعة إب</strong> (2022-2026). لا أقتصر على استخدام أطر العمل، بل أركز على الغوص في أعماق هندسة البرمجيات وبناء الأنظمة من الصفر (Systems Engineering).
                    </p>
                    <p>
                      أسعى لتطوير حلول تقنية معقدة قابلة للتوسع وعالية الجودة وفق أفضل ممارسات هندسة البرمجيات. من هندسة البيانات والخوارزميات المعقدة، إلى تصميم النظم (System Design) وتطبيق البنية النظيفة (Clean Architecture)، أكتب كوداً يحل المشاكل جذرياً ويصمد أمام الزمن وأحمال العمل العالية.
                    </p>
                    <p>
                      أمتلك عقلية تحليلية هندسية، وأؤمن أن المهندس الحقيقي لا تحده التقنيات أو اللغات، بل قدرته على حل المشاكل بطرق هندسية مجردة وفعالة. أهتم بشدة بالأنظمة الموزعة (Distributed Systems)، البنية التحتية، وتحسين الأداء.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      A genuine Software Engineer and Computer Science student at <strong>University of Ibb</strong> (2022-2026). I don't just use frameworks; I dive deep into the core of software engineering and systems design from the ground up.
                    </p>
                    <p>
                      I focus on developing complex, scalable, and high-quality technical solutions according to best software engineering practices. From data engineering and complex algorithms to System Design and Clean Architecture, I write robust code that solves problems at their root and withstands high workloads.
                    </p>
                    <p>
                      Possessing an analytical engineering mindset, I believe a true engineer is not bound by specific technologies or languages, but rather by their ability to solve problems effectively using abstract engineering principles. I have a keen interest in distributed systems, infrastructure, and performance optimization.
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="md:col-span-2">
            <div className="space-y-4">
              <div className="rounded-xl border border-border bg-surface p-5">
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-text-muted">
                  {t('معلومات سريعة', 'Quick Info')}
                </h3>
                <div className="space-y-3">
                  {[
                    { labelAr: 'الاسم', labelEn: 'Name', value: 'Tareq Al-Omari' },
                    { labelAr: 'الجامعة', labelEn: 'University', valueAr: 'جامعة إب', valueEn: 'Univ. of Ibb' },
                    { labelAr: 'التخصص', labelEn: 'Major', valueAr: 'علوم الحاسوب', valueEn: 'Computer Science' },
                    { labelAr: 'الخبرة', labelEn: 'Experience', valueAr: '3+ سنوات', valueEn: '3+ Years' },
                  ].map((item) => (
                    <div key={item.labelEn} className="flex items-center justify-between text-sm">
                      <span className="text-text-muted">{t(item.labelAr, item.labelEn)}</span>
                      <span className="font-medium">{item.value || t(item.valueAr ?? '', item.valueEn ?? '')}</span>
                    </div>
                  ))}
                </div>
              </div>

              <a
                href={resumeUrlFromSettings(settings)}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between rounded-xl border border-border bg-surface p-5 transition-all hover:border-primary/50 hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary-50 p-2.5 text-primary">
                    <Download size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t('السيرة الذاتية', 'Resume')}</p>
                    <p className="text-xs text-text-muted">PDF - {t('تحميل', 'Download')}</p>
                  </div>
                </div>
                <ExternalLink size={16} className="text-text-muted transition-transform group-hover:-translate-y-0.5 group-hover:text-primary" />
              </a>

              <Link
                href="/contact"
                className="group flex items-center justify-between rounded-xl border border-border bg-surface p-5 transition-all hover:border-primary/50 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary-50 p-2.5 text-primary">
                    <Mail size={18} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t('تواصل معي', 'Contact Me')}</p>
                    <p className="text-xs text-text-muted">
                      {t('أرسل رسالة مباشرة', 'Send a direct message')}
                    </p>
                  </div>
                </div>
                {locale === 'ar'
                  ? <ArrowLeft size={16} className="text-text-muted transition-transform group-hover:-translate-x-1 group-hover:text-primary" aria-hidden="true" />
                  : <ArrowRight size={16} className="text-text-muted transition-transform group-hover:translate-x-1 group-hover:text-primary" aria-hidden="true" />}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SKILLS WITH PROFICIENCY BARS ===== */}
      <section className="scroll-reveal mb-12">
        <div className="mb-6">
          <h2 className="text-2xl font-bold sm:text-3xl">{t('المهارات التقنية', 'Technical Skills')}</h2>
          <p className="mt-1 text-text-muted">
            {t('مستوى الكفاءة في كل تقنية', 'Proficiency level across technologies')}
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          {Object.entries(groups).map(([cat, items]) => {
            const Icon = catIcons[cat] || Code2
            const labels = catLabels[cat] || { ar: cat, en: cat }
            return (
              <div key={cat} className="rounded-xl border border-border bg-surface p-6 transition-all hover:border-primary/50 hover:shadow-md">
                <div className="mb-5 flex items-center gap-3">
                  <div className="rounded-lg bg-primary-50 p-2.5 text-primary">
                    <Icon size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold capitalize">{t(labels.ar, labels.en)}</h3>
                    <p className="text-xs text-text-muted">{items.length} {t('تقنية', 'technologies')}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {items.map((s) => {
                    const pl = profLabels[s.proficiency] || { ar: '', en: '' }
                    const w = profWidth[s.proficiency] || 'w-3/5'
                    return (
                      <div key={s.id}>
                        <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                          <span className="truncate font-medium">{s.name}</span>
                          <span className="flex shrink-0 items-center gap-1.5 text-xs text-text-muted">
                            <span className="font-bold text-text">{s.proficiency * 20}%</span>
                            <span aria-hidden="true">·</span>
                            <span>{t(pl.ar, pl.en)}</span>
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-alt dark:bg-white/10" role="progressbar" aria-label={`${s.name} — ${s.proficiency * 20}%`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={s.proficiency * 20}>
                          <div className={`h-full rounded-full bg-gradient-to-l from-primary to-secondary transition-all duration-1000 motion-reduce:transition-none ${w}`} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* ===== FEATURED PROJECTS ===== */}
      {(loading || projects.length > 0) && (
        <section className="scroll-reveal mb-12">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">{t('المشاريع', 'Projects')}</h2>
              <p className="mt-1 text-sm text-text-muted">{t('أحدث المشاريع', 'Recent projects')}</p>
            </div>
            <Link href="/projects" className="group hidden items-center gap-1 rounded text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-primary sm:flex">
              {t('عرض الكل', 'View All')} {locale === 'ar'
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
            {projects.map((p) => (
              <Link key={p.id} href={`/projects/${p.slug}`}
                className="group relative rounded-xl border border-border bg-surface p-5 transition-all hover:border-primary/50 hover:shadow-lg hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none">
                <div className="absolute inset-x-0 top-0 h-1 rounded-t-xl bg-gradient-to-r from-primary via-secondary to-accent opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100" aria-hidden="true" />
                {p.cover_image && (
                  <div className="-mx-5 -mt-5 mb-3 overflow-hidden rounded-t-xl">
                    <Image src={resolveImage(p.cover_image)!} alt={locale === 'ar' ? p.title_ar : p.title_en} width={600} height={144} sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" className="h-36 w-full object-cover" />
                  </div>
                )}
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
              </Link>
            ))}
          </div>
          )}
          <div className="mt-4 text-center sm:hidden">
            <Link href="/projects" className="inline-flex items-center gap-1 rounded text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-primary">
              {t('عرض الكل', 'View All')} {locale === 'ar' ? <ArrowLeft size={14} /> : <ArrowRight size={14} />}
            </Link>
          </div>
        </section>
      )}

      {/* ===== EXPERIENCE TIMELINE ===== */}
      <section className="scroll-reveal mb-12">
        <div className="mb-6">
          <h2 className="text-2xl font-bold sm:text-3xl">{t('الخبرات', 'Experience')}</h2>
          <p className="mt-1 text-sm text-text-muted">{t('المسيرة المهنية', 'Professional journey')}</p>
        </div>
        <div className="relative">
          <div className="absolute start-[23px] top-0 h-full w-0.5 bg-border md:start-[31px]" aria-hidden="true" />
          <div className="space-y-5">
            {timeline.map((item, i) => {
              const Icon = item.icon
              return (
                <div key={i} className="relative flex gap-4 md:gap-6">
                  <div className="relative z-10 flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary md:h-[62px] md:w-[62px]">
                    <Icon size={20} />
                  </div>
                  <div className="flex-1 rounded-xl border border-border bg-surface p-4 transition-all hover:border-primary/50 hover:shadow-md md:p-5">
                    <div className="mb-1 flex items-center gap-2">
                      <span className="rounded-md bg-primary-50 px-2 py-0.5 text-[11px] font-semibold text-primary-dark">{item.year}</span>
                    </div>
                    <h3 className="font-semibold">{t(item.titleAr, item.titleEn)}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-text-muted">{t(item.descAr, item.descEn)}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ===== EDUCATION ===== */}
      <section id="education" className="scroll-reveal mb-12 scroll-mt-20">
        <h2 className="mb-6 text-2xl font-bold sm:text-3xl">{t('التعليم', 'Education')}</h2>
        <div className="rounded-xl border border-border bg-surface p-6 transition-all hover:border-primary/50 hover:shadow-md md:p-8">
          <div className="flex gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary">
              <GraduationCap size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold">{t('بكالوريوس علوم حاسوب', 'B.Sc. Computer Science')}</h3>
              <p className="text-sm text-text-muted">{t('جامعة إب، 2022-2026', 'University of Ibb, 2022-2026')}</p>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">
                {locale === 'ar'
                  ? 'أدرس حالياً في السنة الرابعة. أركز على علوم الحاسوب النظرية والتطبيقية، مع اهتمام خاص بهندسة البرمجيات، قواعد البيانات، والذكاء الاصطناعي.'
                  : 'Currently in my fourth year. Focusing on theoretical and applied computer science, with special interest in software engineering, databases, and AI.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CERTIFICATIONS ===== */}
      <section id="certifications" className="scroll-reveal mb-12 scroll-mt-20">
        <div className="mb-6">
          <h2 className="text-2xl font-bold sm:text-3xl">{t('الشهادات', 'Certifications')}</h2>
          <p className="mt-1 text-sm text-text-muted">{t('دورات وشهادات مهنية', 'Courses & certifications')}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {certifications.map((c) => (
            <div key={c.titleEn} className="group flex gap-3 rounded-xl border border-border bg-surface p-5 transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md motion-reduce:transition-none">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 transition-transform group-hover:scale-110 motion-reduce:transition-none">
                <Trophy size={18} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold">{t(c.titleAr, c.titleEn)}</h3>
                <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-text-muted">
                  <span>{t(c.orgAr, c.orgEn)}</span>
                  <span className="rounded-md bg-amber-50 px-2 py-0.5 font-bold text-amber-700" dir="ltr">{c.year}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== INTERESTS ===== */}
      <section id="interests" className="scroll-reveal mb-12 scroll-mt-20">
        <div className="mb-6">
          <h2 className="text-2xl font-bold sm:text-3xl">{t('الاهتمامات', 'Interests')}</h2>
          <p className="mt-1 text-sm text-text-muted">{t('المجالات التي أشغف بها', 'Fields I am passionate about')}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {interests.map((item) => {
            const Icon = item.icon
            return (
              <div key={item.en} className="group flex items-center gap-3 rounded-xl border border-border bg-surface p-5 transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md motion-reduce:transition-none">
                <div className="rounded-lg bg-primary-50 p-2.5 text-primary transition-all group-hover:scale-110 group-hover:bg-primary group-hover:text-white motion-reduce:transition-none">
                  <Icon size={20} aria-hidden="true" />
                </div>
                <span className="font-medium">{t(item.ar, item.en)}</span>
              </div>
            )
          })}
        </div>
      </section>

      {/* ===== FAQS (GEO OPTIMIZATION) ===== */}
      <section id="faq" className="scroll-reveal mb-12 scroll-mt-20">
        <div className="mb-6">
          <h2 className="text-2xl font-bold sm:text-3xl">{t('الأسئلة الشائعة', 'Frequently Asked Questions')}</h2>
          <p className="mt-1 text-sm text-text-muted">{t('إجابات سريعة لمولدات الذكاء الاصطناعي والزوار', 'Quick answers for AI models and visitors')}</p>
        </div>
        <div className="space-y-3">
          {faqs.map((faq, i) => {
            const open = openFaq === i
            return (
              <div key={faq.qEn} className={`overflow-hidden rounded-xl border bg-surface transition-all ${open ? 'border-primary/50 shadow-md' : 'border-border hover:border-primary/50 hover:shadow-md'}`}>
                <h3>
                  <button
                    onClick={() => setOpenFaq(open ? null : i)}
                    aria-expanded={open}
                    aria-controls={`faq-panel-${i}`}
                    id={`faq-button-${i}`}
                    className="flex w-full items-center justify-between gap-4 p-5 text-start transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-primary md:px-6"
                  >
                    <span className={`text-lg font-bold transition-colors ${open ? 'text-primary' : 'text-primary-dark'}`}>
                      {t(faq.qAr, faq.qEn)}
                    </span>
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all motion-reduce:transition-none ${open ? 'rotate-180 bg-primary text-white' : 'bg-surface-alt text-text-muted'}`}>
                      <ChevronDown size={18} aria-hidden="true" />
                    </span>
                  </button>
                </h3>
                <div
                  id={`faq-panel-${i}`}
                  role="region"
                  aria-labelledby={`faq-button-${i}`}
                  className={`grid transition-all duration-300 motion-reduce:transition-none ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 text-sm leading-relaxed text-text-muted md:px-6 md:text-base">
                      {t(faq.aAr, faq.aEn)}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "mainEntity": faqs.map(f => ({
                "@type": "Question",
                "name": locale === 'ar' ? f.qAr : f.qEn,
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": locale === 'ar' ? f.aAr : f.aEn
                }
              }))
            // Escape < so a title containing </script> can't break out (self-XSS hardening).
            }).replace(/</g, '\\u003c')
          }}
        />
      </section>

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
            {t('هل لديك فكرة مشروع؟', 'Got a Project Idea?')}
          </h2>
          <p className="mx-auto mb-8 max-w-xl text-sm text-white/80 sm:text-base">
            {t('سأكون سعيداً بمساعدتك في بناء شيء رائع.', "I'd be happy to help you build something great.")}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-surface px-6 py-3 text-sm font-semibold text-primary shadow-lg transition-all hover:bg-white/90 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:translate-y-0">
              <Mail size={16} aria-hidden="true" /> {t('تواصل معي', 'Get in Touch')}
            </Link>
            <a href={resumeUrlFromSettings(settings)} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-white/10 hover:-translate-y-0.5">
              <Download size={16} /> {t('السيرة الذاتية', 'Resume')}
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
