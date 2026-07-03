'use client'

import { useEffect, useState } from 'react'
import { projects as projectsApi, messages as messagesApi, skills as skillsApi, blog as blogApi, auth as authApi } from '@/lib/api'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { FolderKanban, Mail, BarChart3, FileEdit, TrendingUp, Users, Eye, MessageSquare } from 'lucide-react'

export default function DashboardPage() {
  const { locale, t } = useLocale()
  const [stats, setStats] = useState({ projects: 0, messages: 0, unread: 0, skills: 0, posts: 0 })
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    authApi.me().then(setUser).catch(() => {})
    Promise.all([
      projectsApi.list({ limit: '1' }),
      messagesApi.list(),
      skillsApi.list(),
      blogApi.list({ limit: '1' }),
    ]).then(([p, m, s, b]) => {
      const total = m.length
      const unread = m.filter((msg: any) => !msg.is_read).length
      setStats({ projects: p.meta.total, messages: total, unread, skills: s.length, posts: b.meta.total })
    }).catch(console.error)
  }, [])

  const cards = [
    { label: t('المشاريع', 'Projects'), value: stats.projects, icon: FolderKanban, color: 'text-blue-600 bg-blue-50', change: t('+12%', '+12%') },
    { label: t('المقالات', 'Blog Posts'), value: stats.posts, icon: FileEdit, color: 'text-purple-600 bg-purple-50', change: stats.posts > 0 ? '+1' : '0' },
    { label: t('الرسائل غير المقروءة', 'Unread Messages'), value: stats.unread, icon: MessageSquare, color: 'text-green-600 bg-green-50', change: t(`${stats.unread} جديدة`, `${stats.unread} new`) },
    { label: t('المهارات', 'Skills'), value: stats.skills, icon: BarChart3, color: 'text-orange-600 bg-orange-50', change: '0' },
  ]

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

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c, idx) => {
          const Icon = c.icon
          return (
            <div key={c.label} className="group relative overflow-hidden rounded-xl border border-border bg-white p-6 shadow-sm transition-all hover:border-primary/50 hover:shadow-xl hover:-translate-y-1" style={{ animationDelay: `${idx * 0.1}s` }}>
              <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-gradient-to-br from-primary/5 to-secondary/5 blur-xl transition-all group-hover:scale-150 group-hover:from-primary/10 group-hover:to-secondary/10" />
              <div className="relative z-10 mb-4 flex items-center justify-between">
                <div className={`rounded-xl p-3 ${c.color} shadow-inner`}>
                  <Icon size={22} />
                </div>
                <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700 shadow-sm border border-green-100">{c.change}</span>
              </div>
              <p className="relative z-10 text-3xl font-bold tracking-tight">{c.value}</p>
              <p className="relative z-10 mt-1 text-sm font-medium text-text-muted">{c.label}</p>
            </div>
          )
        })}
      </div>

      <div className="rounded-2xl border border-border bg-white p-6 md:p-8 shadow-sm">
        <h2 className="mb-4 font-semibold">{t('إجراءات سريعة', 'Quick Actions')}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link href="/admin/projects/new" className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm transition-all hover:border-primary/50 hover:bg-primary-50 hover:text-primary">
            <FolderKanban size={18} />
            {t('مشروع جديد', 'New Project')}
          </Link>
          <Link href="/admin/blog/new" className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm transition-all hover:border-primary/50 hover:bg-primary-50 hover:text-primary">
            <FileEdit size={18} />
            {t('مقال جديد', 'New Blog Post')}
          </Link>
          <Link href="/admin/messages" className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm transition-all hover:border-primary/50 hover:bg-primary-50 hover:text-primary">
            <Mail size={18} />
            {t('عرض الرسائل', 'View Messages')}
          </Link>
          <Link href="/admin/skills" className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm transition-all hover:border-primary/50 hover:bg-primary-50 hover:text-primary">
            <BarChart3 size={18} />
            {t('إدارة المهارات', 'Manage Skills')}
          </Link>
        </div>
      </div>
    </div>
  )
}
