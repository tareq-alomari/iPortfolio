'use client'

import { usePathname } from 'next/navigation'
import { LocaleProvider } from '@/context/LocaleContext'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { useEffect, useState, type ReactNode } from 'react'

import dynamic from 'next/dynamic'
import { InstallPrompt } from '@/components/InstallPrompt'

// Chat is render-blocking weight most visitors never open: load client-side only.
const ChatWidget = dynamic(() => import('@/components/ChatWidget'), { ssr: false })
import { ScrollProgress } from '@/components/motion/ScrollProgress'
import { analytics } from '@/lib/api'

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

  // Register the service worker in production only (never in dev/HMR).
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return
    if (!('serviceWorker' in navigator)) return
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  }, [])

  // First-party pageview tracking: public pages only, skipped for DNT users.
  // Fire-and-forget (sendBeacon); never blocks rendering or fails visibly.
  useEffect(() => {
    if (isAdmin) return
    try {
      if (typeof navigator !== 'undefined' && (navigator as any).doNotTrack === '1') return
      analytics.track({
        path: pathname.split('?')[0] || '/',
        referrer: typeof document !== 'undefined' ? document.referrer || '' : '',
        lang: typeof document !== 'undefined' ? document.documentElement.lang || '' : '',
      })
    } catch { /* analytics must never break the page */ }
  }, [pathname, isAdmin])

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
        {!isAdmin && <InstallPrompt />}
      </LocaleProvider>
    </ErrorBoundary>
  )
}
