'use client'

import { useEffect, useState } from 'react'
import { projects as projectsApi, messages as messagesApi, skills as skillsApi, blog as blogApi, auth as authApi, testimonials as tmApi } from '@/lib/api'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { FolderKanban, Mail, BarChart3, FileEdit, MessageSquare, ArrowLeft, ArrowRight, CheckCircle2, BellRing, Tags, Star, Bot, FileText, Settings } from 'lucide-react'

export default function DashboardPage() {
  const { locale, t } = useLocale()
  const [stats, setStats] = useState({ projects: 0, unread: 0, skills: 0, posts: 0, pending: 0 })
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    authApi.me().then(setUser).catch(() => {})
    // Lightweight counters only: never pull full message bodies for a count.
    // The testimonials count is best-effort and must not fail the whole dashboard.
    const pendingCount = tmApi.listAdmin()
      .then((r) => (Array.isArray(r?.data) ? r.data.filter((x: any) => x.status === 'pending').length : 0))
      .catch(() => 0)
    Promise.allSettled([
      projectsApi.list({ limit: '1' }),
      messagesApi.unreadCount(),
      skillsApi.list(),
      blogApi.list({ limit: '1' }),
      pendingCount,
    ]).then((results) => {
      const [p, u, s, b, pending] = results
      setStats({
        projects: p.status === 'fulfilled' ? (p.value?.meta?.total ?? 0) : 0,
        unread: u.status === 'fulfilled' ? (u.value?.count ?? 0) : 0,
        skills: s.status === 'fulfilled' && Array.isArray(s.value) ? s.value.length : 0,
        posts: b.status === 'fulfilled' ? (b.value?.meta?.total ?? 0) : 0,
        pending: pending.status === 'fulfilled' ? (pending.value as number) ?? 0 : 0,
      })
      const failed = results.find((r) => r.status === 'rejected') as PromiseRejectedResult | undefined
      if (failed) setError((failed.reason as any)?.message || 'Failed to load')
    })
      .finally(() => setLoading(false))
  }, [])

  const cards = [
    { id: 'projects', href: '/admin/projects', label: t('المشاريع', 'Projects'), value: stats.projects, icon: FolderKanban, color: 'text-blue-600 bg-blue-50' },
    { id: 'posts', href: '/admin/blog', label: t('المقالات', 'Blog Posts'), value: stats.posts, icon: FileEdit, color: 'text-sky-600 bg-sky-50' },
    { id: 'unread', href: '/admin/messages', label: t('الرسائل غير المقروءة', 'Unread Messages'), value: stats.unread, icon: MessageSquare, color: 'text-green-600 bg-green-50' },
    { id: 'skills', href: '/admin/skills', label: t('المهارات', 'Skills'), value: stats.skills, icon: BarChart3, color: 'text-orange-600 bg-orange-50' },
  ]
  const GoIcon = locale === 'ar' ? ArrowLeft : ArrowRight

  const attention: { key: string; href: string; text: string }[] = []
  if (stats.unread > 0) attention.push({
    key: 'unread', href: '/admin/messages',
    text: locale === 'ar' ? `${stats.unread} رسائل غير مقروءة بانتظار الرد` : `${stats.unread} unread messages awaiting reply`,
  })
  if (stats.pending > 0) attention.push({
    key: 'pending', href: '/admin/testimonials',
    text: locale === 'ar' ? `${stats.pending} تقييمات بانتظار المراجعة` : `${stats.pending} testimonials awaiting review`,
  })
  if (stats.projects === 0) attention.push({
    key: 'noprojects', href: '/admin/projects/new',
    text: locale === 'ar' ? 'لا توجد مشاريع بعد — أضف مشروعك الأول' : 'No projects yet — add your first one',
  })
  if (stats.posts === 0) attention.push({
    key: 'noposts', href: '/admin/blog/new',
    text: locale === 'ar' ? 'لا توجد مقالات بعد — اكتب أول مقال' : 'No posts yet — write your first one',
  })

  return (
    <div className="animate-fade-in-up">
      {/* ===== HEADER ===== */}
      <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-primary-dark via-primary to-accent p-8 text-white shadow-xl md:p-12">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 bg-center" />
        <div className="absolute -left-16 -top-16 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
        
        <div className="relative z-10">
          <h1 className="mb-2 text-3xl font-extrabold md:text-4xl lg:text-5xl">{t('لوحة التحكم', 'Dashboard')}</h1>
          {user && (
            <p className="text-lg text-white/90">
              {t('مرحباً بعودتك،', 'Welcome back,')} <span className="font-bold text-white">{user.name}</span>
            </p>
          )}
        </div>
      </section>

      {error && (
        <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {t('تعذر تحميل الإحصائيات:', 'Could not load stats:')} {error}
          <button onClick={() => window.location.reload()} className="ms-3 font-medium underline hover:text-red-800">
            {t('إعادة المحاولة', 'Retry')}
          </button>
        </div>
      )}
      {!loading && !error && (
        attention.length > 0 ? (
          <div role="status" className="mb-8 rounded-2xl border border-amber-200 bg-amber-50 p-4 md:p-5">
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700" aria-hidden="true">
                <BellRing size={16} />
              </span>
              <h2 className="font-bold text-amber-800">{t('يحتاج انتباهك', 'Needs your attention')}</h2>
            </div>
            <ul className="space-y-2">
              {attention.map((a) => (
                <li key={a.key}>
                  <Link href={a.href} className="group flex items-center justify-between gap-3 rounded-xl bg-white/70 px-4 py-2.5 text-sm font-medium text-text transition-all hover:bg-surface hover:shadow-sm focus-visible:outline-2 focus-visible:outline-amber-600">
                    <span>{a.text}</span>
                    <GoIcon size={16} aria-hidden="true" className={`shrink-0 text-amber-600 transition-transform motion-reduce:transition-none ${locale === 'ar' ? 'group-hover:-translate-x-0.5' : 'group-hover:translate-x-0.5'}`} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div role="status" className="mb-8 flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 md:p-5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-700" aria-hidden="true">
              <CheckCircle2 size={16} />
            </span>
            <p className="text-sm font-medium text-green-800">
              {t('كل شيء تحت السيطرة — لا رسائل جديدة ولا عناصر معلقة.', 'All clear — no new messages or pending items.')}
            </p>
          </div>
        )
      )}
      {!error && (
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? (
          <div role="status" aria-label={t('جاري التحميل', 'Loading')} className="contents">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-36 animate-pulse rounded-xl bg-surface-alt motion-reduce:animate-none" aria-hidden="true" />
            ))}
          </div>
        ) : cards.map((c) => {
          const Icon = c.icon
          return (
            <Link key={c.id} href={c.href}
              aria-label={`${c.label}: ${c.value}`}
              className="group relative overflow-hidden rounded-xl border border-border bg-surface p-6 shadow-sm transition-all hover:border-primary/50 hover:shadow-xl hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none">
              <div className="absolute -end-4 -top-4 h-24 w-24 rounded-full bg-gradient-to-br from-primary/5 to-secondary/5 blur-xl transition-all group-hover:scale-150 group-hover:from-primary/10 group-hover:to-secondary/10 motion-reduce:transition-none" aria-hidden="true" />
              <div className="relative z-10 mb-4 flex items-center justify-between">
                <div className={`rounded-xl p-3 ${c.color} shadow-inner`}>
                  <Icon size={22} aria-hidden="true" />
                </div>
                <GoIcon size={18} aria-hidden="true" className="text-text-dim opacity-0 transition-all group-hover:opacity-100" />
              </div>
              <p className="relative z-10 text-3xl font-bold tracking-tight">{c.value}</p>
              <p className="relative z-10 mt-1 text-sm font-medium text-text-muted transition-colors group-hover:text-primary">{c.label}</p>
            </Link>
          )
        })}
      </div>
      )}

      <div className="rounded-2xl border border-border bg-surface p-6 md:p-8 shadow-sm">
        <h2 className="mb-4 font-semibold">{t('إجراءات سريعة', 'Quick Actions')}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link href="/admin/projects/new" className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm transition-all hover:border-primary/50 hover:bg-primary-50 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">
            <FolderKanban size={18} aria-hidden="true" />
            {t('مشروع جديد', 'New Project')}
          </Link>
          <Link href="/admin/blog/new" className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm transition-all hover:border-primary/50 hover:bg-primary-50 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">
            <FileEdit size={18} aria-hidden="true" />
            {t('مقال جديد', 'New Blog Post')}
          </Link>
          <Link href="/admin/messages" className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm transition-all hover:border-primary/50 hover:bg-primary-50 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">
            <Mail size={18} aria-hidden="true" />
            {t('عرض الرسائل', 'View Messages')}
          </Link>
          <Link href="/admin/skills" className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm transition-all hover:border-primary/50 hover:bg-primary-50 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">
            <BarChart3 size={18} aria-hidden="true" />
            {t('إدارة المهارات', 'Manage Skills')}
          </Link>
          <Link href="/admin/categories" className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm transition-all hover:border-primary/50 hover:bg-primary-50 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">
            <Tags size={18} aria-hidden="true" />
            {t('إدارة التصنيفات', 'Manage Categories')}
          </Link>
          <Link href="/admin/testimonials" className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm transition-all hover:border-primary/50 hover:bg-primary-50 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">
            <Star size={18} aria-hidden="true" />
            {t('مراجعة التقييمات', 'Review Testimonials')}
          </Link>
          <Link href="/admin/resume" className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm transition-all hover:border-primary/50 hover:bg-primary-50 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">
            <FileText size={18} aria-hidden="true" />
            {t('إدارة السيرة الذاتية', 'Manage Resume')}
          </Link>
          <Link href="/admin/ai" className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm transition-all hover:border-primary/50 hover:bg-primary-50 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">
            <Bot size={18} aria-hidden="true" />
            {t('محادثات المساعد', 'AI Chats')}
          </Link>
          <Link href="/admin/settings" className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm transition-all hover:border-primary/50 hover:bg-primary-50 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">
            <Settings size={18} aria-hidden="true" />
            {t('إعدادات الموقع', 'Site Settings')}
          </Link>
        </div>
      </div>
    </div>
  )
}
