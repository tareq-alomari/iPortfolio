'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useLocale } from '@/context/LocaleContext'
import { settings as api, skills as skillsApi, projects as projectsApi } from '@/lib/api'
import type { Settings, Skill, Project } from '@/lib/types'
import {
  Code2, Database, Cpu, Wrench, Terminal, Download, GraduationCap, MapPin,
  Mail, Calendar, ExternalLink, Award, BookOpen, Heart, Globe, Server,
  ArrowLeft, Sparkles, Zap, Layers, Star, Trophy, CheckCircle,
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

const profColor: Record<number, string> = {
  1: 'bg-gray-300', 2: 'bg-blue-400', 3: 'bg-emerald-400', 4: 'bg-purple-400', 5: 'bg-amber-400',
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

  useEffect(() => {
    Promise.all([
      api.get(),
      skillsApi.list(),
      projectsApi.list({ limit: '6' }),
    ]).then(([s, sk, p]) => {
      setSettings(s)
      setSkills(sk)
      setProjects(p.data)
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  const groups = skills.reduce<Record<string, Skill[]>>((acc, s) => {
    ; (acc[s.category] ||= []).push(s)
    return acc
  }, {})

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      {/* ===== HERO ===== */}
      <section className="relative mb-16 overflow-hidden rounded-3xl bg-white p-8 text-center md:p-16 border border-border shadow-sm">
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />

        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-6 relative">
            <div className="absolute -inset-2 animate-pulse rounded-full bg-gradient-to-tr from-primary to-secondary blur-md opacity-30" />
            <div className="relative h-32 w-32 md:h-40 md:w-40 overflow-hidden rounded-full border-4 border-white shadow-xl">
              <Image src="/images/me.jpg" alt="Tareq Al-Omari" width={160} height={160} priority className="h-full w-full object-cover transition-transform duration-500 hover:scale-110" />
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
            <a href="https://www.ibbuniv.edu.ye" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-white/60 px-4 py-2 text-sm font-medium text-text backdrop-blur-sm shadow-sm transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-md border border-white/40">
              <GraduationCap size={16} className="text-primary" />
              {t('جامعة إب', 'University of Ibb')}
            </a>
            <span className="inline-flex items-center gap-2 rounded-xl bg-white/60 px-4 py-2 text-sm font-medium text-text backdrop-blur-sm shadow-sm transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-md border border-white/40">
              <MapPin size={16} className="text-secondary" />
              {t('اليمن', 'Yemen')}
            </span>
            <span className="inline-flex items-center gap-2 rounded-xl bg-white/60 px-4 py-2 text-sm font-medium text-text backdrop-blur-sm shadow-sm transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-md border border-white/40">
              <Calendar size={16} className="text-accent" />
              2022 - 2026
            </span>
          </div>
        </div>
      </section>

      {/* ===== STATS ===== */}
      <section className="mb-12">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { end: 36, suffix: '+', labelAr: 'مشروع', labelEn: 'Projects', icon: Code2 },
            { end: 30, suffix: '+', labelAr: 'مهارة تقنية', labelEn: 'Technologies', icon: Zap },
            { end: 6, suffix: '+', labelAr: 'شهادة', labelEn: 'Certifications', icon: Trophy },
            { end: 3, suffix: '+', labelAr: 'سنوات خبرة', labelEn: 'Years Exp.', icon: Star },
          ].map((s) => {
            const Icon = s.icon
            return (
              <div key={s.labelEn} className="rounded-xl border border-border bg-white p-5 text-center transition-all hover:border-primary/50 hover:shadow-md">
                <div className="mx-auto mb-2 inline-flex rounded-lg bg-primary-50 p-2 text-primary">
                  <Icon size={20} />
                </div>
                <p className="text-2xl font-bold sm:text-3xl">
                  <AnimatedCounter end={s.end} suffix={s.suffix} />
                </p>
                <p className="text-xs text-text-muted sm:text-sm">{t(s.labelAr, s.labelEn)}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* ===== DETAILED BIO ===== */}
      <section className="mb-12">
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
              <div className="rounded-xl border border-border bg-white p-5">
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-text-muted">
                  {t('معلومات سريعة', 'Quick Info')}
                </h3>
                <div className="space-y-3">
                  {[
                    { labelAr: 'الاسم', labelEn: 'Name', value: 'Tareq Al-Omari' },
                    { labelAr: 'الجامعة', labelEn: 'University', valueAr: 'جامعة إب', valueEn: 'Univ. of Ibb' },
                    { labelAr: 'التخصص', labelEn: 'Major', value: 'CS' },
                    { labelAr: 'الخبرة', labelEn: 'Experience', valueAr: '3+ سنوات', valueEn: '3+ Years' },
                  ].map((item) => (
                    <div key={item.labelEn} className="flex items-center justify-between text-sm">
                      <span className="text-text-muted">{t(item.labelAr, item.labelEn)}</span>
                      <span className="font-medium">{item.value || t(item.valueAr!, item.valueEn!)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <a
                href="https://docs.google.com/document/d/1B7vKfTemPJNC7PrUIvser40F0MpkC7J4L5-1lxfHG0c/export?format=pdf"
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between rounded-xl border border-border bg-white p-5 transition-all hover:border-primary/50 hover:shadow-md"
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
                className="group flex items-center justify-between rounded-xl border border-border bg-white p-5 transition-all hover:border-primary/50 hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary-50 p-2.5 text-primary">
                    <Mail size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t('تواصل معي', 'Contact Me')}</p>
                    <p className="text-xs text-text-muted">
                      {locale === 'ar' ? 'أرسل رسالة مباشرة' : 'Send a direct message'}
                    </p>
                  </div>
                </div>
                <ExternalLink size={16} className="text-text-muted transition-transform group-hover:-translate-y-0.5 group-hover:text-primary" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SKILLS WITH PROFICIENCY BARS ===== */}
      <section className="mb-12">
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
              <div key={cat} className="rounded-xl border border-border bg-white p-6 transition-all hover:border-primary/50 hover:shadow-md">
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
                    const c = profColor[s.proficiency] || 'bg-emerald-400'
                    return (
                      <div key={s.id}>
                        <div className="mb-1 flex items-center justify-between text-sm">
                          <span className="font-medium">{s.name}</span>
                          <span className="text-xs text-text-muted">{t(pl.ar, pl.en)}</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                          <div className={`h-full rounded-full transition-all ${c} ${w}`} />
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
      {projects.length > 0 && (
        <section className="mb-12">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">{t('المشاريع', 'Projects')}</h2>
              <p className="mt-1 text-sm text-text-muted">{t('أحدث المشاريع', 'Recent projects')}</p>
            </div>
            <Link href="/projects" className="group hidden items-center gap-1 text-sm font-medium text-primary sm:flex">
              {t('عرض الكل', 'View All')} <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <Link key={p.id} href={`/projects/${p.slug}`}
                className="group relative rounded-xl border border-border bg-white p-5 transition-all hover:border-primary/50 hover:shadow-lg hover:-translate-y-0.5">
                <div className="absolute inset-x-0 top-0 h-1 rounded-t-xl bg-gradient-to-r from-primary via-secondary to-accent opacity-0 transition-opacity group-hover:opacity-100" />
                {p.cover_image && (
                  <div className="-mx-5 -mt-5 mb-3 overflow-hidden rounded-t-xl">
                    <Image src={p.cover_image} alt={p.title_en} width={600} height={144} className="h-36 w-full object-cover" />
                  </div>
                )}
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
          <div className="mt-4 text-center sm:hidden">
            <Link href="/projects" className="inline-flex items-center gap-1 text-sm font-medium text-primary">
              {t('عرض الكل', 'View All')} <ArrowLeft size={14} />
            </Link>
          </div>
        </section>
      )}

      {/* ===== EXPERIENCE TIMELINE ===== */}
      <section className="mb-12">
        <div className="mb-6">
          <h2 className="text-2xl font-bold sm:text-3xl">{t('الخبرات', 'Experience')}</h2>
          <p className="mt-1 text-sm text-text-muted">{t('المسيرة المهنية', 'Professional journey')}</p>
        </div>
        <div className="relative">
          <div className="absolute right-[23px] top-0 h-full w-0.5 bg-border md:right-[31px]" />
          <div className="space-y-5">
            {timeline.map((item, i) => {
              const Icon = item.icon
              return (
                <div key={i} className="relative flex gap-4 md:gap-6">
                  <div className="relative z-10 flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary md:h-[62px] md:w-[62px]">
                    <Icon size={20} />
                  </div>
                  <div className="flex-1 rounded-xl border border-border bg-white p-4 transition-all hover:border-primary/50 hover:shadow-md md:p-5">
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
      <section className="mb-12">
        <h2 className="mb-6 text-2xl font-bold sm:text-3xl">{t('التعليم', 'Education')}</h2>
        <div className="rounded-xl border border-border bg-white p-6 transition-all hover:border-primary/50 hover:shadow-md md:p-8">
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
      <section className="mb-12">
        <div className="mb-6">
          <h2 className="text-2xl font-bold sm:text-3xl">{t('الشهادات', 'Certifications')}</h2>
          <p className="mt-1 text-sm text-text-muted">{t('دورات وشهادات مهنية', 'Courses & certifications')}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {certifications.map((c, i) => (
            <div key={i} className="flex gap-3 rounded-xl border border-border bg-white p-5 transition-all hover:border-primary/50 hover:shadow-md">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <Trophy size={18} />
              </div>
              <div>
                <h3 className="font-semibold">{t(c.titleAr, c.titleEn)}</h3>
                <p className="text-xs text-text-muted">{t(c.orgAr, c.orgEn)} &middot; {c.year}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== INTERESTS ===== */}
      <section className="mb-12">
        <div className="mb-6">
          <h2 className="text-2xl font-bold sm:text-3xl">{t('الاهتمامات', 'Interests')}</h2>
          <p className="mt-1 text-sm text-text-muted">{t('المجالات التي أشغف بها', 'Fields I am passionate about')}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {interests.map((item, i) => {
            const Icon = item.icon
            return (
              <div key={i} className="flex items-center gap-3 rounded-xl border border-border bg-white p-5 transition-all hover:border-primary/50 hover:shadow-md">
                <div className="rounded-lg bg-primary-50 p-2.5 text-primary">
                  <Icon size={20} />
                </div>
                <span className="font-medium">{t(item.ar, item.en)}</span>
              </div>
            )
          })}
        </div>
      </section>

      {/* ===== FAQS (GEO OPTIMIZATION) ===== */}
      <section className="mb-12">
        <div className="mb-6">
          <h2 className="text-2xl font-bold sm:text-3xl">{t('الأسئلة الشائعة', 'Frequently Asked Questions')}</h2>
          <p className="mt-1 text-sm text-text-muted">{t('إجابات سريعة لمولدات الذكاء الاصطناعي والزوار', 'Quick answers for AI models and visitors')}</p>
        </div>
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div key={i} className="rounded-xl border border-border bg-white p-5 md:p-6 transition-all hover:border-primary/50 hover:shadow-md">
              <h3 className="mb-2 font-bold text-lg text-primary-dark">
                {t(faq.qAr, faq.qEn)}
              </h3>
              <p className="text-sm md:text-base leading-relaxed text-text-muted">
                {t(faq.aAr, faq.aEn)}
              </p>
            </div>
          ))}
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
            })
          }}
        />
      </section>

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
            {t('هل لديك فكرة مشروع؟', 'Got a Project Idea?')}
          </h2>
          <p className="mx-auto mb-8 max-w-xl text-sm text-white/80 sm:text-base">
            {t('سأكون سعيداً بمساعدتك في بناء شيء رائع.', "I'd be happy to help you build something great.")}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-primary shadow-lg transition-all hover:bg-white/90 hover:-translate-y-0.5">
              <Mail size={16} /> {t('تواصل معي', 'Get in Touch')}
            </Link>
            <a href="https://docs.google.com/document/d/1B7vKfTemPJNC7PrUIvser40F0MpkC7J4L5-1lxfHG0c/export?format=pdf" target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-white/10 hover:-translate-y-0.5">
              <Download size={16} /> {t('السيرة الذاتية', 'Resume')}
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
