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
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-surface-dim px-4">
      {/* Background decorations */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-30 bg-center" />
      <div className="absolute -left-32 -top-32 h-[500px] w-[500px] rounded-full bg-primary/20 blur-[120px] animate-pulse" />
      <div className="absolute -bottom-32 -right-32 h-[500px] w-[500px] rounded-full bg-secondary/20 blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />

      <div className="relative z-10 w-full max-w-md">
        <div className="glass-card animate-scale-in rounded-3xl p-8 shadow-2xl md:p-10 border border-white/50">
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
