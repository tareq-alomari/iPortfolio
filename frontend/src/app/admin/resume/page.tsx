'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { settings as settingsApi, resume as resumeApi, DEFAULT_RESUME_URL } from '@/lib/api'
import { useLocale } from '@/context/LocaleContext'
import { useDirtyGuard } from '@/hooks/useDirtyGuard'
import { ConfirmModal } from '@/components/ui'
import { Save, ExternalLink, Copy, Check, FileText, RotateCcw, Eye } from 'lucide-react'

export default function AdminResumePage() {
  const { t } = useLocale()
  const [url, setUrl] = useState('')
  const [savedUrl, setSavedUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [copied, setCopied] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const copyTimer = useRef<number | null>(null)

  useEffect(() => () => { if (copyTimer.current) window.clearTimeout(copyTimer.current) }, [])

  const load = useCallback(() => {
    setLoading(true)
    setError('')
    settingsApi.get()
      .then((s) => {
        const current = typeof s?.['resume_url'] === 'string' && s['resume_url'].trim()
          ? s['resume_url'].trim()
          : ''
        setUrl(current)
        setSavedUrl(current || null)
      })
      .catch((err: any) => setError(err.message || t('تعذر تحميل رابط السيرة', 'Could not load resume URL')))
      .finally(() => setLoading(false))
  }, [t])

  useEffect(() => { load() }, [load])

  const valid = (v: string) => {
    try {
      const u = new URL(v.trim())
      return u.protocol === 'http:' || u.protocol === 'https:'
    } catch { return false }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setOk('')
    const v = url.trim()
    if (!v) {
      setError(t('الرابط مطلوب', 'URL is required'))
      return
    }
    if (!valid(v)) {
      setError(t('أدخل رابطاً صحيحاً يبدأ بـ http(s)://', 'Enter a valid URL starting with http(s)://'))
      return
    }
    setSaving(true)
    try {
      await resumeApi.updateUrl(v)
      setSavedUrl(v)
      setOk(t('تم حفظ رابط السيرة الذاتية', 'Resume URL saved'))
    } catch (err: any) {
      setError(err.message || t('تعذر الحفظ', 'Could not save'))
    } finally {
      setSaving(false)
    }
  }

  const handleResetDefault = async () => {
    setError('')
    setOk('')
    setSaving(true)
    try {
      await resumeApi.updateUrl(DEFAULT_RESUME_URL)
      setUrl(DEFAULT_RESUME_URL)
      setSavedUrl(DEFAULT_RESUME_URL)
      setConfirmReset(false)
      setOk(t('تمت الاستعادة للرابط الافتراضي', 'Restored to the default URL'))
    } catch (err: any) {
      setConfirmReset(false)
      setError(err.message || t('تعذر الحفظ', 'Could not save'))
    } finally {
      setSaving(false)
    }
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(resumeApi.directUrl())
    } catch {
      // Fallback for non-secure contexts / denied permissions.
      try {
        const ta = document.createElement('textarea')
        ta.value = resumeApi.directUrl()
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        ta.remove()
      } catch {
        setError(t('تعذر النسخ — انسخ الرابط يدوياً', 'Could not copy — please copy the link manually'))
        return
      }
    }
    setCopied(true)
    if (copyTimer.current) window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopied(false), 2000)
  }

  const effectiveUrl = savedUrl || DEFAULT_RESUME_URL
  const effectiveValid = valid(effectiveUrl)
  // Warn before leaving with an unsaved URL in the field.
  useDirtyGuard(url.trim() !== (savedUrl ?? ''))

  return (
    <div className="animate-fade-in-up">
      <ConfirmModal
        open={confirmReset}
        title={t('استعادة الرابط الافتراضي؟', 'Restore the default URL?')}
        description={t('سيتم استبدال الرابط المخصص الحالي بالرابط الافتراضي.', 'Your current custom URL will be replaced with the default one.')}
        confirmLabel={t('استعادة', 'Restore')}
        cancelLabel={t('إلغاء', 'Cancel')}
        busy={saving}
        onConfirm={handleResetDefault}
        onClose={() => setConfirmReset(false)}
      />
      {/* ===== HEADER ===== */}
      <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-teal-700 via-primary-dark to-primary p-8 text-white shadow-xl md:p-10">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 bg-center" />
        <div className="absolute -left-16 -top-16 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/20 p-2.5 backdrop-blur-md">
              <FileText size={22} aria-hidden="true" />
            </div>
            <h1 className="text-3xl font-extrabold">{t('إدارة السيرة الذاتية', 'Manage Resume')}</h1>
          </div>
          <p className="text-white/80">{t('الرابط يُحفظ في الإعدادات ويُستخدم في الموقع وواجهة /api/resume', 'The link is stored in settings and used across the site and /api/resume')}</p>
        </div>
      </section>

      {error && (
        <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}
      {ok && (
        <div role="status" className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {ok}
        </div>
      )}
      {!loading && !effectiveValid && (
        <div role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          {t('الرابط المحفوظ غير صالح — صححه أعلاه أو استعد الافتراضي.', 'The saved URL is invalid — fix it above or restore the default.')}
        </div>
      )}

      {loading ? (
        <div className="flex h-40 items-center justify-center" role="status" aria-label={t('جاري التحميل', 'Loading')}>
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/20 border-t-primary motion-reduce:animate-none" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <form onSubmit={handleSave} className="glass-card rounded-3xl border border-border p-6 shadow-xl lg:col-span-2 lg:p-8">
            <label htmlFor="resume-url" className="mb-1.5 block text-sm font-semibold">
              {t('رابط السيرة الذاتية (PDF)', 'Resume URL (PDF)')}
            </label>
            <input
              id="resume-url"
              dir="ltr"
              type="url"
              required
              maxLength={2000}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder={DEFAULT_RESUME_URL}
              className="w-full rounded-xl border border-border bg-white/50 px-4 py-3 text-left text-sm font-medium outline-none transition-all focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary/10"
            />
            <p className="mt-2 text-xs text-text-muted">
              {t('مثال: رابط Google Docs بصيغة export?format=pdf أو ملف PDF مباشر. للعودة للرابط الأصلي استخدم زر الاستعادة.', 'Example: a Google Docs export?format=pdf link or a direct PDF file. To go back to the original link use Restore default.')}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-primary to-secondary px-6 py-3 text-sm font-bold text-white shadow-lg shadow-primary/30 transition-all hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100 motion-reduce:transition-none"
              >
                <Save size={16} aria-hidden="true" />
                {saving ? t('جاري الحفظ...', 'Saving...') : t('حفظ الرابط', 'Save URL')}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                disabled={saving}
                className="flex items-center gap-1.5 rounded-xl border-2 border-border px-6 py-3 text-sm font-bold text-text-muted transition-all hover:border-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RotateCcw size={16} aria-hidden="true" />
                {t('استعادة الافتراضي', 'Restore default')}
              </button>
            </div>
          </form>

          <div className="glass-card rounded-3xl border border-border p-6 shadow-xl">
            <h2 className="mb-3 font-semibold">{t('الرابط الحالي', 'Current link')}</h2>
            <p dir="ltr" className="mb-4 break-all rounded-xl bg-surface-alt p-3 text-left font-mono text-xs text-text-muted">
              {effectiveUrl}
            </p>
            <div className="flex flex-col gap-2">
              <a
                href={effectiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <ExternalLink size={16} aria-hidden="true" />
                {t('فتح السيرة', 'Open resume')}
              </a>
              <a
                href={resumeApi.directUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-xl border border-border px-4 py-2.5 text-sm font-medium transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
              >
                <ExternalLink size={16} aria-hidden="true" />
                {t('اختبار /api/resume', 'Test /api/resume')}
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-border px-4 py-2.5 text-sm font-medium transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
              >
                {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                {copied ? t('تم النسخ', 'Copied') : t('نسخ رابط الـ API', 'Copy API link')}
              </button>
            </div>
          </div>
        </div>
      )}
      {!loading && (
        <div className="mt-6 overflow-hidden rounded-3xl border border-border bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-alt/50 px-4 py-3">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <Eye size={16} aria-hidden="true" className="text-primary" />
              {t('معاينة السيرة', 'Resume preview')}
            </h2>
            <a
              href={effectiveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg text-xs font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
            >
              {t('فتح في تبويب جديد', 'Open in new tab')}
            </a>
          </div>
          {effectiveValid ? (
            <iframe
              src={effectiveUrl}
              title={t('معاينة السيرة الذاتية', 'Resume preview')}
              loading="lazy"
              className="h-[600px] w-full bg-surface-alt"
            />
          ) : (
            <p className="px-4 py-10 text-center text-sm text-text-muted">
              {t('لا يمكن عرض المعاينة لرابط غير صالح.', 'Cannot preview an invalid URL.')}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
