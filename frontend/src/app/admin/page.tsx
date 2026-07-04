'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLocale } from '@/context/LocaleContext'
import { auth as authApi } from '@/lib/api'
import { Lock, Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const { t } = useLocale()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const [dark, setDark] = useState(false)
  
  // Theme initialization
  useState(() => {
    if (typeof window !== 'undefined') {
      const isDark = localStorage.getItem('theme') !== 'light'
      setDark(isDark)
    }
  })

  const toggleDark = () => {
    const next = !dark
    setDark(next)
    localStorage.setItem('theme', next ? 'dark' : 'light')
    document.documentElement.classList.toggle('dark', next)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await authApi.login(email, password)
      localStorage.setItem('token', res.token)
      router.push('/admin/dashboard')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-surface-dim dark:bg-surface px-4">
      
      {/* Top Navigation */}
      <div className="absolute top-6 left-6 right-6 z-50 flex items-center justify-between">
        <button
          onClick={() => router.push('/')}
          className="flex items-center gap-2 rounded-xl bg-white/50 dark:bg-black/50 px-4 py-2 text-sm font-semibold text-text backdrop-blur-md transition-colors hover:bg-white/80 dark:hover:bg-black/80 border border-white/20 dark:border-white/10 shadow-sm"
        >
          {t('العودة للموقع', 'Back to Website')}
        </button>
        <button
          onClick={toggleDark}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/50 dark:bg-black/50 text-text backdrop-blur-md transition-colors hover:bg-white/80 dark:hover:bg-black/80 border border-white/20 dark:border-white/10 shadow-sm"
          aria-label="Toggle Theme"
        >
          {dark ? <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg> : <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>}
        </button>
      </div>

      {/* Background decorations */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-30 dark:opacity-10 bg-center" />
      <div className="absolute -left-32 -top-32 h-[500px] w-[500px] rounded-full bg-primary/20 dark:bg-primary/10 blur-[120px] animate-pulse" />
      <div className="absolute -bottom-32 -right-32 h-[500px] w-[500px] rounded-full bg-secondary/20 dark:bg-secondary/10 blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />

      <div className="relative z-10 w-full max-w-md">
        <div className="glass-card dark:bg-surface-alt/50 animate-scale-in rounded-3xl p-8 shadow-2xl md:p-10 border border-white/50 dark:border-white/10">
          <div className="mb-10 text-center">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-primary-dark to-accent shadow-xl shadow-primary/30">
              <Lock size={32} className="text-white" />
            </div>
            <h1 className="text-3xl font-extrabold">{t('تسجيل دخول المشرف', 'Admin Login')}</h1>
            <p className="mt-2 text-sm font-medium text-text-muted">{t('مرحباً بعودتك إلى لوحة التحكم', 'Welcome back to Admin Panel')}</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-semibold text-text">{t('البريد الإلكتروني', 'Email')}</label>
              <input
                required type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border-2 border-transparent bg-white/60 px-5 py-4 text-sm font-medium outline-none backdrop-blur-md transition-all focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10 shadow-inner"
                placeholder={t('admin@example.com', 'admin@example.com')}
                autoFocus
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-text">{t('كلمة المرور', 'Password')}</label>
              <div className="relative">
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-2xl border-2 border-transparent bg-white/60 px-5 py-4 pr-12 text-sm font-medium outline-none backdrop-blur-md transition-all focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10 shadow-inner"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-text-muted transition-colors hover:bg-black/5 hover:text-text"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="animate-fade-in flex items-center gap-2 rounded-xl border border-red-200 bg-red-50/80 px-4 py-3 text-sm font-medium text-red-600 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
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
                  <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  {t('جاري التسجيل...', 'Signing in...')}
                </span>
              ) : t('تسجيل الدخول', 'Sign In')}
            </button>
          </form>

          <div className="mt-8 flex items-center justify-center gap-2 text-xs font-medium text-text-muted">
            <Lock size={12} className="text-green-500" />
            {t('نظام مشفر ومحمي بتقنية JWT', 'System encrypted and secured with JWT')}
          </div>
        </div>
      </div>
    </div>
  )
}
