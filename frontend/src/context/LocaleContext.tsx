'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

type Locale = 'ar' | 'en'

interface LocaleContextType {
  locale: Locale
  setLocale: (l: Locale) => void
  t: (ar: string, en: string) => string
  dir: 'rtl' | 'ltr'
}

const LocaleContext = createContext<LocaleContextType>({
  locale: 'ar',
  setLocale: () => {},
  t: (ar) => ar,
  dir: 'rtl',
})

export function LocaleProvider({ children, initialLocale }: { children: ReactNode; initialLocale?: Locale }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale ?? 'ar')

  const setLocale = (l: Locale) => {
    setLocaleState(l)
    try { localStorage.setItem('locale', l) } catch { /* private mode */ }
  }

  useEffect(() => {
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = locale
  }, [locale])

  const t = (ar: string, en: string) => locale === 'ar' ? ar : en
  const dir = locale === 'ar' ? 'rtl' : 'ltr'

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t, dir }}>
      {children}
    </LocaleContext.Provider>
  )
}

export const useLocale = () => useContext(LocaleContext)
