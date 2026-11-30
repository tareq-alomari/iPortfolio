'use client'

import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { usePathname } from 'next/navigation'
import { Menu, X, Globe, Sun, Moon } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'

const links = [
  { href: '/', label: { ar: 'الرئيسية', en: 'Home' } },
  { href: '/projects', label: { ar: 'المشاريع', en: 'Projects' } },
  { href: '/blog', label: { ar: 'المدونة', en: 'Blog' } },
  { href: '/about', label: { ar: 'عني', en: 'About' } },
  { href: '/contact', label: { ar: 'اتصل بي', en: 'Contact' } },
]

export function Navbar() {
  const { locale, setLocale, t, dir } = useLocale()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [dark, setDark] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close mobile menu on route change / Escape, return focus to the toggle
  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menuButtonRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open])

  useEffect(() => {
    let isDark = true
    try { isDark = localStorage.getItem('theme') !== 'light' } catch { /* storage blocked */ }
    setDark(isDark)
    document.documentElement.classList.toggle('dark', isDark)
  }, [])

  const toggleDark = () => {
    const next = !dark
    setDark(next)
    try { localStorage.setItem('theme', next ? 'dark' : 'light') } catch { /* storage blocked */ }
    document.documentElement.classList.toggle('dark', next)
  }

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname === href || pathname.startsWith(href + '/')
  }

  return (
    <header>
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
    >
      {t('تخطَّ إلى المحتوى', 'Skip to content')}
    </a>
    {/* Explicit dir: link order must be Home-first-from-right in Arabic even if
        the document dir hasn't applied yet (hydration, cached HTML). */}
    <nav dir={dir} aria-label={t('التنقل الرئيسي', 'Primary')} className={`site-nav sticky top-0 z-50 transition-all duration-300 motion-reduce:transition-none ${
      scrolled
        ? 'glass border-b border-border/50 shadow-sm'
        : 'bg-transparent'
    }`}>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link
          href="/"
          aria-label={t('طارق العمري — الرئيسية', 'Tareq Al-Omari — Home')}
          className="group rounded-lg text-xl font-bold focus-visible:outline-2 focus-visible:outline-primary"
        >
          <span className="gradient-text">{t('طارق العمري', 'Tareq Al-Omari')}</span>
          <span className="ms-1 inline-block h-1 w-1 rounded-full bg-primary transition-all duration-300 group-hover:w-4 motion-reduce:transition-none" aria-hidden="true" />
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? 'page' : undefined}
              className={`relative rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
                isActive(l.href)
                  ? 'text-primary'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              {t(l.label.ar, l.label.en)}
              {isActive(l.href) && (
                <span className="absolute bottom-0 left-1/2 h-0.5 w-4 -translate-x-1/2 rounded-full bg-primary" aria-hidden="true" />
              )}
            </Link>
          ))}
          <div className="mx-2 h-5 w-px bg-border" />
          <button
            onClick={toggleDark}
            className="rounded-lg p-2 text-text-muted transition-colors hover:bg-surface-alt hover:text-text focus-visible:outline-2 focus-visible:outline-primary"
            aria-label={dark ? t('التبديل للوضع الفاتح', 'Switch to light mode') : t('التبديل للوضع الداكن', 'Switch to dark mode')}
          >
            {dark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
          </button>
          <button
            onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
            aria-label={t('تبديل اللغة', 'Switch language')}
            className="flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-text-muted transition-colors hover:bg-surface-alt hover:text-text focus-visible:outline-2 focus-visible:outline-primary"
          >
            <Globe size={14} aria-hidden="true" />
            {locale === 'ar' ? 'EN' : 'AR'}
          </button>
        </div>

        {/* Mobile */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={toggleDark}
            className="rounded-lg p-2 text-text-muted transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-primary"
            aria-label={dark ? t('التبديل للوضع الفاتح', 'Switch to light mode') : t('التبديل للوضع الداكن', 'Switch to dark mode')}
          >
            {dark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
          </button>
          <button
            ref={menuButtonRef}
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="rounded-lg p-2 text-text-muted transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-primary"
            aria-label={open ? t('إغلاق القائمة', 'Close menu') : t('فتح القائمة', 'Open menu')}
          >
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div id="mobile-menu" className="animate-fade-in border-t border-border bg-surface px-4 py-4 shadow-lg motion-reduce:animate-none dark:bg-surface md:hidden">
          <div className="flex flex-col gap-2">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(l.href) ? 'page' : undefined}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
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
            onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
            aria-label={t('تبديل اللغة', 'Switch language')}
            className="flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-text-muted transition-colors hover:bg-surface-alt hover:text-text focus-visible:outline-2 focus-visible:outline-primary"
          >
              <Globe size={16} />
              {locale === 'ar' ? 'English' : 'العربية'}
            </button>
          </div>
        </div>
      )}
    </nav>
    </header>
  )
}
