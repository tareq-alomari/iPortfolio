'use client'

import { usePathname } from 'next/navigation'
import { LocaleProvider } from '@/context/LocaleContext'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { useEffect, useState, type ReactNode } from 'react'

import ChatWidget from '@/components/ChatWidget'
import { ScrollProgress } from '@/components/motion/ScrollProgress'

export function ClientLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/')
  // Init 'ar' for SSR/hydration parity; resolve stored locale after mount.
  const [initialLocale, setInitialLocale] = useState<'ar' | 'en'>('ar')

  useEffect(() => {
    try {
      const stored = localStorage.getItem('locale')
      if (stored === 'ar' || stored === 'en') { setInitialLocale(stored); return }
    } catch { /* storage blocked */ }
    try {
      if (navigator.language?.startsWith('en')) setInitialLocale('en')
    } catch { /* ignore */ }
  }, [])

  return (
    <ErrorBoundary locale={initialLocale}>
      <noscript>
        <style>{`.reveal{opacity:1 !important;transform:none !important}`}</style>
      </noscript>
      <LocaleProvider initialLocale={initialLocale}>
        {!isAdmin && <Navbar />}
        {!isAdmin && <ScrollProgress />}
        <main id="main-content" className="flex-1">{children}</main>
        {!isAdmin && <Footer />}
        {!isAdmin && <ChatWidget />}
      </LocaleProvider>
    </ErrorBoundary>
  )
}
