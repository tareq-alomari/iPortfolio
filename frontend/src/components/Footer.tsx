'use client'

import { useLocale } from '@/context/LocaleContext'
import { Mail, ArrowUp } from 'lucide-react'
import Link from 'next/link'

export function Footer() {
  const { t, locale } = useLocale()

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  const links = [
    { href: '/', label: { ar: 'الرئيسية', en: 'Home' } },
    { href: '/projects', label: { ar: 'المشاريع', en: 'Projects' } },
    { href: '/blog', label: { ar: 'المدونة', en: 'Blog' } },
    { href: '/about', label: { ar: 'عني', en: 'About' } },
    { href: '/contact', label: { ar: 'اتصل بي', en: 'Contact' } },
  ]

  return (
    <footer className="relative border-t border-border bg-surface-alt">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Brand */}
          <div>
            <Link href="/" className="text-xl font-bold">
              <span className="gradient-text">{t('طارق العمري', 'Tareq Al-Omari')}</span>
            </Link>
            <p className="mt-2 text-sm leading-relaxed text-text-muted">
              {locale === 'ar'
                ? 'مهندس برمجيات متخصص في هندسة النظم وبناء الحلول البرمجية المتينة عالية الأداء. أهتم بالبنية النظيفة وتصميم الأنظمة الموزعة.'
                : 'Software Engineer specializing in systems engineering and building robust, high-performance solutions. Focused on Clean Architecture and distributed systems design.'}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-text-muted">
              {t('روابط سريعة', 'Quick Links')}
            </h3>
            <div className="flex flex-col gap-2">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="text-sm text-text-muted transition-colors hover:text-primary"
                >
                  {t(l.label.ar, l.label.en)}
                </Link>
              ))}
            </div>
          </div>

          {/* Social */}
          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-text-muted">
              {t('تواصل اجتماعي', 'Social')}
            </h3>
            <div className="flex gap-3">
              <a href="https://github.com/tareq-alomari" target="_blank" rel="noreferrer"
                className="rounded-lg border border-border p-2.5 text-text-muted transition-all hover:border-primary hover:text-primary hover:shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
              </a>
              <a href="https://linkedin.com/in/tareq-al-omari-29a6b325a/" target="_blank" rel="noreferrer"
                className="rounded-lg border border-border p-2.5 text-text-muted transition-all hover:border-primary hover:text-primary hover:shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
              </a>
              <a href="https://wa.me/967772420264" target="_blank" rel="noreferrer"
                className="rounded-lg border border-border p-2.5 text-text-muted transition-all hover:border-primary hover:text-primary hover:shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
              </a>
              <Link href="/contact" className="rounded-lg border border-border p-2.5 text-text-muted transition-all hover:border-primary hover:text-primary hover:shadow-sm">
                <Mail size={18} />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 md:flex-row">
          <p className="text-sm text-text-muted">
            &copy; {new Date().getFullYear()} {t('طارق العمري', 'Tareq Al-Omari')}. {t('جميع الحقوق محفوظة.', 'All rights reserved.')}
          </p>
          <button
            onClick={scrollToTop}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs text-text-muted transition-all hover:border-primary hover:text-primary"
          >
            {t('العودة للأعلى', 'Back to top')}
            <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  )
}
