'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { auth as authApi } from '@/lib/api'
import { LayoutDashboard, FolderKanban, FileEdit, Mail, BarChart3, Settings, LogOut, Menu, X, Languages, MousePointerClick, MessageSquare } from 'lucide-react'

const sidebarLinks = [
  { href: '/admin/dashboard', ar: 'لوحة التحكم', en: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/ai', ar: 'المساعد الذكي', en: 'AI Assistant', icon: MessageSquare },
  { href: '/admin/categories', ar: 'التصنيفات', en: 'Categories', icon: FolderKanban },
  { href: '/admin/projects', ar: 'المشاريع', en: 'Projects', icon: FolderKanban },
  { href: '/admin/blog', ar: 'المدونة', en: 'Blog', icon: FileEdit },
  { href: '/admin/testimonials', ar: 'التقييمات', en: 'Testimonials', icon: MessageSquare },
  { href: '/admin/messages', ar: 'الرسائل', en: 'Messages', icon: Mail },
  { href: '/admin/contact-log', ar: 'سجل النقرات', en: 'Contact Log', icon: MousePointerClick },
  { href: '/admin/skills', ar: 'المهارات', en: 'Skills', icon: BarChart3 },
  { href: '/admin/settings', ar: 'الإعدادات', en: 'Settings', icon: Settings },
]

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { locale, setLocale, t } = useLocale()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [authed, setAuthed] = useState(false)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) { router.push('/admin'); return }
    authApi.me().then((u) => { setAuthed(true); setUser(u) }).catch(() => { localStorage.removeItem('token'); router.push('/admin') })
  }, [router])

  useEffect(() => { setSidebarOpen(false) }, [pathname])

  if (pathname === '/admin') return (
    <div className="min-h-screen">
      {children}
    </div>
  )
  if (!authed) return null

  const logout = () => { localStorage.removeItem('token'); router.push('/admin') }

  return (
    <div className="flex min-h-screen">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed bottom-0 top-0 z-50 flex w-64 flex-col border-border bg-white transition-transform lg:static lg:translate-x-0 ${
        locale === 'ar' 
          ? `right-0 border-l ${sidebarOpen ? 'translate-x-0' : 'translate-x-full'}` 
          : `left-0 border-r ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`
      }`}>
        <div className="border-b border-border p-4">
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <div className="gradient-bg flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold text-white">A</div>
            <span className="text-sm font-bold">{t('لوحة التحكم', 'Admin Panel')}</span>
          </Link>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          {sidebarLinks.map((l) => {
            const Icon = l.icon
            const isActive = pathname === l.href || (l.href !== '/admin/dashboard' && pathname.startsWith(l.href))
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-primary text-white shadow-md shadow-primary/20'
                    : 'text-text-muted hover:bg-surface-alt hover:text-text'
                }`}
              >
                <Icon size={18} />
                {t(l.ar, l.en)}
              </Link>
            )
          })}
        </nav>

        <div className="border-t border-border p-3">
          {user && (
            <div className="mb-2 flex items-center gap-3 rounded-lg px-3 py-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-50 text-sm font-bold text-primary">
                {user.name?.charAt(0) || 'A'}
              </div>
              <div className="min-w-0 flex-1 text-sm">
                <p className="truncate font-medium leading-tight">{user.name}</p>
                <p className="truncate text-xs text-text-muted">{user.email}</p>
              </div>
            </div>
          )}
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-500 transition-colors hover:bg-red-50"
          >
            <LogOut size={18} /> {t('تسجيل خروج', 'Logout')}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="flex items-center justify-between border-b border-border bg-white px-4 py-3 lg:px-6">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-text-muted hover:bg-surface-alt lg:hidden"
              aria-label={t('فتح القائمة الجانبية', 'Open sidebar')}
            >
              <Menu size={20} />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
              className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-muted transition-colors hover:border-primary hover:text-primary"
            >
              <Languages size={14} />
              {t('EN', 'AR')}
            </button>
            <Link
              href="/"
              target="_blank"
              className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-muted transition-colors hover:border-primary hover:text-primary"
            >
              {t('الموقع', 'View Site')}
            </Link>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-4 lg:p-6">
          {children}
        </div>
      </div>
    </div>
  )
}
