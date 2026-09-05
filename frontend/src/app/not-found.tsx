'use client'

import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'

export default function NotFound() {
  const { locale, t } = useLocale()

  return (
    <div className="relative flex min-h-[80vh] flex-col items-center justify-center overflow-hidden px-4 text-center">
      {/* Background Orbs */}
      <div className="absolute top-1/2 left-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-[100px] animate-pulse motion-reduce:animate-none" aria-hidden="true" />
      <div className="absolute top-1/3 left-1/3 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/20 blur-[80px] animate-pulse motion-reduce:animate-none" aria-hidden="true" style={{ animationDelay: '1s' }} />

      <div className="relative z-10 animate-fade-in-up motion-reduce:animate-none glass-card rounded-3xl p-10 md:p-16 border border-white/10 shadow-2xl">
        <div className="mb-6 relative">
          <span className="text-[8rem] md:text-[10rem] font-extrabold tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-primary via-primary-dark to-purple-800 drop-shadow-sm leading-none">
            404
          </span>
          <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 bg-center mix-blend-overlay pointer-events-none" />
        </div>
        
        <h1 className="mb-4 text-3xl md:text-4xl font-bold">{t('الصفحة غير موجودة', 'Page Not Found')}</h1>
        <p className="mb-10 max-w-md mx-auto text-lg text-text-muted">
          {locale === 'ar'
            ? 'يبدو أنك ضللت الطريق! الصفحة التي تبحث عنها غير موجودة، أو ربما تم نقلها إلى بُعد آخر.'
            : "Looks like you're lost! The page you're looking for doesn't exist, or has been moved to another dimension."}
        </p>
        
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link
            href="/"
            className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-primary to-secondary px-8 py-3.5 text-sm font-bold text-white shadow-xl shadow-primary/30 transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:translate-y-0 motion-reduce:transition-none"
          >
            <div className="absolute inset-0 bg-white/20 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true" />
            <span className="relative z-10">{t('العودة للرئيسية', 'Back to Home')}</span>
          </Link>
          <Link
            href="/projects"
            className="rounded-xl border-2 border-primary/20 bg-primary/5 px-8 py-3.5 text-sm font-bold text-primary backdrop-blur-sm transition-all hover:border-primary/50 hover:bg-primary/10 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:translate-y-0 motion-reduce:transition-none"
          >
            {t('عرض المشاريع', 'View Projects')}
          </Link>
        </div>
      </div>
    </div>
  )
}
