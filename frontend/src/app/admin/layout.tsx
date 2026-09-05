'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { auth as authApi } from '@/lib/api'
import { LayoutDashboard, FolderKanban, FileEdit, Mail, BarChart3, Settings, LogOut, Menu, X, Languages, MousePointerClick, Tags, Bot, Star, FileText, TrendingUp } from 'lucide-react'

const sidebarLinks = [
  { href: '/admin/dashboard', ar: 'لوحة التحكم', en: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/analytics', ar: 'التحليلات', en: 'Analytics', icon: TrendingUp },
  { href: '/admin/ai', ar: 'المساعد الذكي', en: 'AI Assistant', icon: Bot },
  { href: '/admin/categories', ar: 'التصنيفات', en: 'Categories', icon: Tags },
  { href: '/admin/projects', ar: 'المشاريع', en: 'Projects', icon: FolderKanban },
  { href: '/admin/blog', ar: 'المدونة', en: 'Blog', icon: FileEdit },
  { href: '/admin/testimonials', ar: 'التقييمات', en: 'Testimonials', icon: Star },
  { href: '/admin/messages', ar: 'الرسائل', en: 'Messages', icon: Mail },
  { href: '/admin/contact-log', ar: 'سجل النقرات', en: 'Contact Log', icon: MousePointerClick },
  { href: '/admin/skills', ar: 'المهارات', en: 'Skills', icon: BarChart3 },
  { href: '/admin/resume', ar: 'السيرة الذاتية', en: 'Resume', icon: FileText },
  { href: '/admin/settings', ar: 'الإعدادات', en: 'Settings', icon: Settings },
]

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { locale, setLocale, t } = useLocale()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [authed, setAuthed] = useState(false)
  const [checking, setChecking] = useState(true)
  const [authError, setAuthError] = useState('')
  const [user, setUser] = useState<any>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    // Preserve deep-link target (validated on the login page) and flag expired sessions.
    const nextParam = pathname !== '/admin' ? `?next=${encodeURIComponent(pathname)}` : ''
    let token: string | null = null
    try { token = localStorage.getItem('token') } catch { token = null }
    if (!token) { router.push(`/admin${nextParam}`); return }
    authApi.me()
      .then((u) => { setAuthed(true); setUser(u); setAuthError('') })
      .catch((err: any) => {
        // Only auth failures bounce to login; network/server errors keep the
        // shell blocked with a retry instead of rendering protected content.
        if (err?.status === 401 || err?.status === 403) {
          try { localStorage.removeItem('token') } catch { /* private mode */ }
          const sep = nextParam ? '&' : '?'
          router.push(`/admin${nextParam}${sep}expired=1`)
        } else {
          setAuthed(false)
          setAuthError(err?.message || t('تعذر التحقق من الجلسة', 'Could not verify session'))
        }
      })
      .finally(() => setChecking(false))
  }, [router, pathname, t])

  useEffect(() => { setSidebarOpen(false) }, [pathname])
  const firstRender = useRef(true)
  useEffect(() => {
    // Return focus to the menu opener when the sidebar closes (not on mount).
    if (firstRender.current) { firstRender.current = false; return }
    const btn = menuButtonRef.current
    if (!sidebarOpen && btn && btn.offsetParent !== null) btn.focus()
  }, [sidebarOpen])
  useEffect(() => {
    if (!sidebarOpen) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSidebarOpen(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [sidebarOpen])

  if (pathname === '/admin') return (
    <div className="min-h-screen">
      {children}
    </div>
  )
  if (checking || !authed) {
    if (authError) return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center" role="alert">
        <p className="max-w-md text-sm font-medium text-red-600">{authError}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {t('إعادة المحاولة', 'Retry')}
        </button>
      </div>
    )
    return (
      <div className="flex min-h-screen items-center justify-center" role="status" aria-label={t('جاري التحقق', 'Verifying')}>
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary motion-reduce:animate-none" />
      </div>
    )
  }

  const logout = () => {
    try { localStorage.removeItem('token') } catch { /* private mode */ }
    router.push('/admin')
  }

  return (
    <div className="flex min-h-screen">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          aria-label={t('إغلاق القائمة الجانبية', 'Close sidebar')}
          className="fixed inset-0 z-40 cursor-default bg-black/30 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed bottom-0 top-0 z-50 flex w-64 flex-col border-border bg-surface transition-transform lg:static lg:translate-x-0 ${
        locale === 'ar' 
          ? `right-0 border-l ${sidebarOpen ? 'translate-x-0' : 'translate-x-full'}` 
          : `left-0 border-r ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`
      }`}>
        <div className="flex items-center justify-between border-b border-border p-4">
          <Link href="/admin/dashboard" className="flex items-center gap-2 rounded focus-visible:outline-2 focus-visible:outline-primary">
            <div className="gradient-bg flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold text-white" aria-hidden="true">A</div>
            <span className="text-sm font-bold">{t('لوحة التحكم', 'Admin Panel')}</span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            aria-label={t('إغلاق القائمة الجانبية', 'Close sidebar')}
            className="rounded-lg p-1.5 text-text-muted hover:bg-surface-alt lg:hidden"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          {sidebarLinks.map((l) => {
            const Icon = l.icon
            const isActive = pathname === l.href || (l.href !== '/admin/dashboard' && pathname.startsWith(l.href))
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-primary ${
                  isActive
                    ? 'bg-primary text-white shadow-md shadow-primary/20'
                    : 'text-text-muted hover:bg-surface-alt hover:text-text'
                }`}
              >
                <Icon size={18} aria-hidden="true" />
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
        <header className="flex items-center justify-between border-b border-border bg-surface px-4 py-3 lg:px-6">
          <div className="flex items-center gap-2">
            <button
              ref={menuButtonRef}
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
