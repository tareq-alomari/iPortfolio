'use client'

import { useEffect, useState } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { Download, X, Share } from 'lucide-react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const SNOOZE_KEY = 'pwa-install-snooze'
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000

const isStandalone = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(display-mode: standalone)')?.matches ||
    (navigator as any).standalone === true)

const isIOS = () =>
  typeof navigator !== 'undefined' &&
  (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))

const snoozed = () => {
  try {
    const until = Number(localStorage.getItem(SNOOZE_KEY) || 0)
    return Date.now() < until
  } catch {
    return false
  }
}

/**
 * App-install banner: native prompt on Chromium/Android, step-by-step
 * guide on iOS (no install event there), 8s delayed debut, 7-day snooze,
 * hidden forever once installed. Never shown in standalone mode.
 */
export function InstallPrompt() {
  const { t } = useLocale()
  const [visible, setVisible] = useState(false)
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [showIOSGuide, setShowIOSGuide] = useState(false)
  const ios = isIOS()

  useEffect(() => {
    if (isStandalone() || snoozed()) return
    const timer = window.setTimeout(() => setVisible(true), 8000)

    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
      setVisible(true)
    }
    const onInstalled = () => {
      try {
        localStorage.setItem(SNOOZE_KEY, String(Date.now() + 365 * 24 * 3600 * 1000))
      } catch { /* private mode */ }
      setVisible(false)
      setDeferred(null)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  if (!visible) return null

  const dismiss = (snooze = true) => {
    if (snooze) {
      try {
        localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_MS))
      } catch { /* private mode */ }
    }
    setVisible(false)
  }

  const handleInstall = async () => {
    if (ios) {
      setShowIOSGuide((v) => !v)
      return
    }
    if (deferred) {
      await deferred.prompt()
      const { outcome } = await deferred.userChoice
      if (outcome === 'accepted') {
        dismiss(false)
        setDeferred(null)
      } else {
        dismiss(true)
      }
      return
    }
    // Engine supports no prompt (e.g. Firefox desktop): fall back to guidance.
    setShowIOSGuide((v) => !v)
  }

  return (
    <div
      role="dialog"
      aria-label={t('تثبيت التطبيق', 'Install the app')}
      className="animate-fade-in-up motion-reduce:animate-none fixed bottom-24 inset-x-4 z-40 mx-auto max-w-sm overflow-hidden rounded-2xl border border-border bg-surface/95 shadow-2xl backdrop-blur-md"
    >
      <div className="flex items-center gap-3 p-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-primary-dark via-primary to-secondary text-xl font-extrabold text-white" aria-hidden="true">
          ط
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{t('ثبّت موقع طارق كتطبيق', 'Install Tareq\u2019s site as an app')}</p>
          <p className="truncate text-xs text-text-muted">{t('وصول سريع من شاشتك الرئيسية', 'Quick access from your home screen')}</p>
        </div>
        <button
          type="button"
          onClick={() => dismiss(true)}
          aria-label={t('إغلاق', 'Dismiss')}
          className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-surface-alt hover:text-text focus-visible:outline-2 focus-visible:outline-primary"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="flex gap-2 px-4 pb-4">
        <button
          type="button"
          onClick={handleInstall}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-primary/25 transition-all hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.98] motion-reduce:transition-none"
        >
          <Download size={15} aria-hidden="true" />
          {t('تثبيت', 'Install')}
        </button>
        <button
          type="button"
          onClick={() => dismiss(true)}
          className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-text-muted transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
        >
          {t('لاحقاً', 'Later')}
        </button>
      </div>
      {showIOSGuide && (
        <div className="border-t border-border bg-surface-alt/60 px-4 py-3 text-xs leading-relaxed text-text-muted">
          <p className="mb-1 flex items-center gap-1.5 font-bold text-text">
            <Share size={13} aria-hidden="true" />
            {ios
              ? t('على آيفون: زر المشاركة ← إضافة إلى الشاشة الرئيسية', 'On iPhone: Share button ← Add to Home Screen')
              : t('من قائمة المتصفح اختر: تثبيت التطبيق / إضافة للشاشة الرئيسية', 'From the browser menu choose: Install app / Add to Home Screen')}
          </p>
        </div>
      )}
    </div>
  )
}
