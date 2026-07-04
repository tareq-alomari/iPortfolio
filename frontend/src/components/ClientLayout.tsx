'use client'

import { usePathname } from 'next/navigation'
import { LocaleProvider } from '@/context/LocaleContext'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { useState, type ReactNode } from 'react'

import ChatWidget from '@/components/ChatWidget'

export function ClientLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const isAdmin = pathname.startsWith('/admin')
  const [initialLocale] = useState(() => {
    if (typeof window === 'undefined') return 'ar'
    return (localStorage.getItem('locale') || navigator.language?.startsWith('ar') ? 'ar' : 'en') as 'ar' | 'en'
  })

  return (
    <ErrorBoundary locale={initialLocale}>
      <LocaleProvider>
        {!isAdmin && <Navbar />}
        <main className={isAdmin ? 'flex-1' : 'flex-1'}>{children}</main>
        {!isAdmin && <Footer />}
        {!isAdmin && <ChatWidget />}
      </LocaleProvider>
    </ErrorBoundary>
  )
}
