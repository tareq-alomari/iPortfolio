'use client'

import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { Menu, X, Globe } from 'lucide-react'
import { useState } from 'react'

export function Navbar() {
  const { locale, setLocale, t } = useLocale()
  const [open, setOpen] = useState(false)

  const links = [
    { href: '/', label: { ar: 'الرئيسية', en: 'Home' } },
    { href: '/projects', label: { ar: 'المشاريع', en: 'Projects' } },
    { href: '/blog', label: { ar: 'المدونة', en: 'Blog' } },
    { href: '/about', label: { ar: 'عني', en: 'About' } },
    { href: '/contact', label: { ar: 'اتصل بي', en: 'Contact' } },
  ]

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-bold text-primary">
          {t('طارق العمري', 'Tareq Al-Omari')}
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-text-muted transition-colors hover:text-primary"
            >
              {t(l.label.ar, l.label.en)}
            </Link>
          ))}
          <button
            onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
            className="flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-sm text-text-muted transition-colors hover:bg-surface-alt"
          >
            <Globe size={14} />
            {locale === 'ar' ? 'EN' : 'AR'}
          </button>
        </div>

        {/* Mobile */}
        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="text-sm font-medium text-text-muted transition-colors hover:text-primary"
              >
                {t(l.label.ar, l.label.en)}
              </Link>
            ))}
            <button
              onClick={() => { setLocale(locale === 'ar' ? 'en' : 'ar'); setOpen(false) }}
              className="flex items-center gap-1 text-sm text-text-muted"
            >
              <Globe size={14} />
              {locale === 'ar' ? 'English' : 'العربية'}
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}
