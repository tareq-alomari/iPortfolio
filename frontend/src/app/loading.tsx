'use client'

import { useLocale } from '@/context/LocaleContext'

export default function Loading() {
  const { t } = useLocale()
  
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center">
      <div className="relative flex h-24 w-24 items-center justify-center">
        <div className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
        <div className="absolute inset-2 animate-spin rounded-full border-4 border-transparent border-t-primary border-r-primary-light border-opacity-70" />
        <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-primary to-secondary shadow-lg shadow-primary/40 animate-pulse" />
      </div>
      <p className="mt-6 animate-pulse text-sm font-semibold tracking-wider text-text-muted">
        {t('جاري التحميل...', 'Loading...')}
      </p>
    </div>
  )
}
