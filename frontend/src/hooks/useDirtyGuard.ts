'use client'

import { useEffect } from 'react'

/** Warn on tab close/reload while a form has unsaved changes. */
export function useDirtyGuard(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])
}

/** Confirm leaving via in-app Cancel/back navigation. Returns true when navigation may proceed. */
export function confirmDiscard(t: (ar: string, en: string) => string): boolean {
  return window.confirm(
    t(
      'لديك تغييرات غير محفوظة. تجاهلها والعودة؟',
      'You have unsaved changes. Discard them and go back?',
    ),
  )
}
