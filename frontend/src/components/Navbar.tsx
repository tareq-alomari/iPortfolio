'use client'

import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { usePathname } from 'next/navigation'
import { Menu, X, Globe, Sun, Moon, ChevronDown } from 'lucide-react'
import { useState, useEffect } from 'react'

const links = [
  { href: '/', label: { ar: 'الرئيسية', en: 'Home' } },
  { href: '/projects', label: { ar: 'المشاريع', en: 'Projects' } },
  { href: '/blog', label: { ar: 'المدونة', en: 'Blog' } },
  { href: '/about', label: { ar: 'عني', en: 'About' } },
  { href: '/contact', label: { ar: 'اتصل بي', en: 'Contact' } },
]

export function Navbar() {
  const { locale, setLocale, t } = useLocale()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const isDark = localStorage.getItem('theme') !== 'light'
    setDark(isDark)
    document.documentElement.classList.toggle('dark', isDark)
  }, [])

  const toggleDark = () => {
    const next = !dark
    setDark(next)
    localStorage.setItem('theme', next ? 'dark' : 'light')
    document.documentElement.classList.toggle('dark', next)
  }

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname.startsWith(href)
  }

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${
      scrolled
        ? 'glass border-b border-border/50 shadow-sm'
        : 'bg-transparent'
    }`}>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link
          href="/"
          className="group text-xl font-bold"
        >
          <span className="gradient-text">{t('طارق العمري', 'Tareq Al-Omari')}</span>
          <span className="ml-1 inline-block h-1 w-1 rounded-full bg-primary transition-all duration-300 group-hover:w-4" />
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`relative rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive(l.href)
                  ? 'text-primary'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              {t(l.label.ar, l.label.en)}
              {isActive(l.href) && (
                <span className="absolute bottom-0 left-1/2 h-0.5 w-4 -translate-x-1/2 rounded-full bg-primary" />
              )}
            </Link>
          ))}
          <div className="mx-2 h-5 w-px bg-border" />
          <button
            onClick={toggleDark}
            className="rounded-lg p-2 text-text-muted transition-colors hover:bg-surface-alt hover:text-text"
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
            className="flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-text-muted transition-colors hover:bg-surface-alt hover:text-text"
          >
            <Globe size={14} />
            {locale === 'ar' ? 'EN' : 'AR'}
          </button>
        </div>

        {/* Mobile */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={toggleDark}
            className="rounded-lg p-2 text-text-muted transition-colors hover:bg-surface-alt"
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            onClick={() => setOpen(!open)}
            className="rounded-lg p-2 text-text-muted transition-colors hover:bg-surface-alt"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="animate-fade-in border-t border-border bg-white px-4 py-4 shadow-lg md:hidden">
          <div className="flex flex-col gap-2">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive(l.href)
                    ? 'bg-primary-light text-primary'
                    : 'text-text-muted hover:bg-surface-alt hover:text-text'
                }`}
              >
                {t(l.label.ar, l.label.en)}
              </Link>
            ))}
            <div className="my-2 border-t border-border" />
            <button
              onClick={() => { setLocale(locale === 'ar' ? 'en' : 'ar'); setOpen(false) }}
              className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-text-muted transition-colors hover:bg-surface-alt"
            >
              <Globe size={16} />
              {locale === 'ar' ? 'English' : 'العربية'}
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}
