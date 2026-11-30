'use client'

import { Suspense, useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { auth as authApi } from '@/lib/api'
import { Lock, Eye, EyeOff, Sun, Moon, ShieldCheck } from 'lucide-react'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { t } = useLocale()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [capsOn, setCapsOn] = useState(false)
  const [apiUp, setApiUp] = useState<boolean | null>(null)

  // Deep-link target validated against open-redirects; expired flag from the layout bounce.
  const rawNext = searchParams.get('next')
  const safeNext = rawNext && rawNext.startsWith('/admin/') ? rawNext : '/admin/dashboard'
  const expired = searchParams.get('expired') === '1'

  const [dark, setDark] = useState(false)

  // Already logged in? Skip the form. Theme init applies the class immediately.
  useEffect(() => {
    const isDark = localStorage.getItem('theme') !== 'light'
    setDark(isDark)
    document.documentElement.classList.toggle('dark', isDark)
    let token: string | null = null
    try { token = localStorage.getItem('token') } catch { token = null }
    if (token) {
      authApi.me().then(() => router.replace(safeNext)).catch(() => {
        try { localStorage.removeItem('token') } catch { /* private mode */ }
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router])

  // Live backend reachability for the status pill (informational only).
  useEffect(() => {
    const base = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/api$/, '')
    let cancelled = false
    const ctrl = new AbortController()
    const timer = window.setTimeout(() => ctrl.abort(), 5000)
    fetch(`${base}/api/health`, { signal: ctrl.signal })
      .then((r) => { if (!cancelled) setApiUp(r.ok) })
      .catch(() => { if (!cancelled) setApiUp(false) })
      .finally(() => window.clearTimeout(timer))
    return () => { cancelled = true; ctrl.abort(); window.clearTimeout(timer) }
  }, [])

  const toggleDark = () => {
    const next = !dark
    setDark(next)
    localStorage.setItem('theme', next ? 'dark' : 'light')
    document.documentElement.classList.toggle('dark', next)
  }

  const mapLoginError = (err: any) => {
    if (err?.status === 401) return t('بيانات الدخول غير صحيحة. تحقق من البريد وكلمة المرور.', 'Invalid credentials. Check your email and password.')
    if (err?.status === 429) return t('محاولات دخول كثيرة. انتظر 15 دقيقة ثم حاول مجدداً.', 'Too many login attempts. Wait 15 minutes and try again.')
    if (err?.status === 408) return t('انتهت مهلة الاتصال. تحقق من الشبكة وحاول مجدداً.', 'Connection timed out. Check your network and retry.')
    return t('تعذر الاتصال بالخادم. تحقق من الشبكة وحاول مجدداً.', 'Could not reach the server. Check your network and retry.')
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await authApi.login(email.trim(), password)
      try { localStorage.setItem('token', res.token) } catch { /* private mode */ }
      router.replace(safeNext)
    } catch (err: any) {
      setError(mapLoginError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-surface-dim dark:bg-surface px-4">
      
      {/* Top Navigation */}
      <div className="absolute top-6 left-6 right-6 z-50 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-xl bg-white/50 dark:bg-black/50 px-4 py-2 text-sm font-semibold text-text backdrop-blur-md transition-colors hover:bg-white/80 dark:hover:bg-black/80 border border-white/20 dark:border-white/10 shadow-sm"
        >
          {t('العودة للموقع', 'Back to Website')}
        </Link>
        <button
          onClick={toggleDark}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/50 dark:bg-black/50 text-text backdrop-blur-md transition-colors hover:bg-white/80 dark:hover:bg-black/80 border border-white/20 dark:border-white/10 shadow-sm"
          aria-label={dark ? t('التبديل للوضع الفاتح', 'Switch to light mode') : t('التبديل للوضع الداكن', 'Switch to dark mode')}
        >
          {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
        </button>
      </div>

      {/* Background decorations */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-30 dark:opacity-10 bg-center" aria-hidden="true" />
      <div className="absolute -start-32 -top-32 h-[300px] w-[300px] md:h-[500px] md:w-[500px] rounded-full bg-primary/20 dark:bg-primary/10 blur-[120px] animate-pulse motion-reduce:animate-none" aria-hidden="true" />
      <div className="absolute -bottom-32 -end-32 h-[300px] w-[300px] md:h-[500px] md:w-[500px] rounded-full bg-secondary/20 dark:bg-secondary/10 blur-[120px] animate-pulse motion-reduce:animate-none" aria-hidden="true" style={{ animationDelay: '2s' }} />

      <div className="relative z-10 w-full max-w-md">
        <div className="glass-card dark:bg-surface-alt/50 animate-scale-in motion-reduce:animate-none relative overflow-hidden rounded-3xl p-8 shadow-2xl md:p-10 border border-white/50 dark:border-white/10">
          <div className="gradient-bg absolute inset-x-10 top-0 h-1 rounded-b-full" aria-hidden="true" />
          <div className="mb-8 text-center">
            <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-border bg-white/60 px-3 py-1 text-[11px] font-bold tracking-widest text-text-muted backdrop-blur-sm">
              <ShieldCheck size={12} aria-hidden="true" className="text-primary" />
              {t('لوحة التحكم · ADMIN', 'ADMIN · Control Panel')}
            </div>
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-primary-dark to-accent shadow-xl shadow-primary/30">
              <Lock size={32} className="text-white" aria-hidden="true" />
            </div>
            <h1 className="text-3xl font-extrabold">{t('تسجيل دخول المشرف', 'Admin Login')}</h1>
            <p className="mt-2 text-sm font-medium text-text-muted">{t('مرحباً بعودتك إلى لوحة التحكم', 'Welcome back to Admin Panel')}</p>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-white/60 px-3 py-1 text-[11px] font-medium text-text-muted backdrop-blur-sm" role="status">
              <span className={`h-1.5 w-1.5 rounded-full ${apiUp ? 'bg-green-500' : apiUp === false ? 'bg-red-500' : 'bg-gray-400 animate-pulse motion-reduce:animate-none'}`} aria-hidden="true" />
              {apiUp ? t('الخادم متصل', 'Server online') : apiUp === false ? t('الخادم غير متصل — تحقق قبل الدخول', 'Server offline — check before signing in') : t('فحص الاتصال...', 'Checking connection...')}
            </div>
          </div>

          {expired && (
            <div role="alert" className="mb-4 animate-fade-in rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700 motion-reduce:animate-none">
              {t('انتهت جلستك. سجل الدخول مجدداً للمتابعة.', 'Your session expired. Sign in again to continue.')}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label htmlFor="admin-email" className="mb-2 block text-sm font-semibold text-text">{t('البريد الإلكتروني', 'Email')}</label>
              <input
                id="admin-email"
                required type="email" autoComplete="username" dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border-2 border-transparent bg-white/60 px-5 py-4 text-sm font-medium outline-none backdrop-blur-md transition-all focus:border-primary focus:bg-surface focus:ring-4 focus:ring-primary/10 shadow-inner"
                placeholder="admin@example.com"
              />
            </div>
            <div>
              <label htmlFor="admin-password" className="mb-2 block text-sm font-semibold text-text">{t('كلمة المرور', 'Password')}</label>
              <div className="relative">
                <input
                  id="admin-password"
                  required autoComplete="current-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyUp={(e) => setCapsOn(e.getModifierState ? e.getModifierState('CapsLock') : false)}
                  onBlur={() => setCapsOn(false)}
                  className="w-full rounded-2xl border-2 border-transparent bg-white/60 px-5 py-4 pe-12 text-sm font-medium outline-none backdrop-blur-md transition-all focus:border-primary focus:bg-surface focus:ring-4 focus:ring-primary/10 shadow-inner"
                  placeholder="••••••••"
                />
                {capsOn && (
                  <p role="status" className="mt-1.5 text-xs font-medium text-amber-600">
                    {t('تنبيه: زر Caps Lock مفعّل', 'Heads up: Caps Lock is on')}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? t('إخفاء كلمة المرور', 'Hide password') : t('إظهار كلمة المرور', 'Show password')}
                  className="absolute end-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-text-muted transition-colors hover:bg-black/5 hover:text-text focus-visible:outline-2 focus-visible:outline-primary"
                >
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="animate-fade-in flex items-center gap-2 rounded-xl border border-red-200 bg-red-50/80 px-4 py-3 text-sm font-medium text-red-600 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-red-500" aria-hidden="true" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-primary to-secondary py-4 text-sm font-bold text-white shadow-xl shadow-primary/30 transition-all hover:scale-[1.02] hover:shadow-2xl hover:shadow-primary/40 disabled:scale-100 disabled:opacity-70"
            >
              <div className="absolute inset-0 bg-white/20 opacity-0 transition-opacity group-hover:opacity-100" />
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="h-5 w-5 animate-spin motion-reduce:animate-none" viewBox="0 0 24 24" aria-hidden="true">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  {t('جاري التسجيل...', 'Signing in...')}
                </span>
              ) : t('تسجيل الدخول', 'Sign In')}
            </button>
          </form>

          <div className="mt-8 flex items-center justify-center gap-2 text-xs font-medium text-text-muted">
            <Lock size={12} className="text-green-500" aria-hidden="true" />
            {t('نظام مشفر ومحمي بتقنية JWT', 'System encrypted and secured with JWT')}
          </div>
        </div>
      </div>
    </div>
  )
}

function LoginFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center" role="status" aria-label="Loading">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary motion-reduce:animate-none" />
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginForm />
    </Suspense>
  )
}
