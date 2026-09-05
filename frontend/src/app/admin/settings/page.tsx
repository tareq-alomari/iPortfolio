'use client'

import { useEffect, useMemo, useState } from 'react'
import { settings as api, auth as authApi } from '@/lib/api'
import type { Settings } from '@/lib/types'
import { useLocale } from '@/context/LocaleContext'
import { Save, Plus, Lock, Eye, EyeOff, Search, X, Trash2 } from 'lucide-react'
import { ConfirmModal, EmptyState } from '@/components/ui'

// Friendly display names for known keys; unknown keys fall back to raw mono text.
const KNOWN_LABELS: Record<string, { ar: string; en: string }> = {
  site_title: { ar: 'عنوان الموقع', en: 'Site title' },
  site_description: { ar: 'وصف الموقع', en: 'Site description' },
  email: { ar: 'البريد الإلكتروني', en: 'Email address' },
  phone: { ar: 'الهاتف', en: 'Phone' },
  location: { ar: 'الموقع', en: 'Location' },
  about_text_ar: { ar: 'نبذة تعريفية (عربي)', en: 'About text (Arabic)' },
  about_text_en: { ar: 'نبذة تعريفية (إنجليزي)', en: 'About text (English)' },
  resume_url: { ar: 'رابط السيرة الذاتية', en: 'Resume URL' },
  social_github: { ar: 'حساب GitHub', en: 'GitHub profile' },
  social_linkedin: { ar: 'حساب LinkedIn', en: 'LinkedIn profile' },
  social_whatsapp: { ar: 'واتساب', en: 'WhatsApp' },
  contact_email: { ar: 'بريد التواصل', en: 'Contact email' },
  contact_phone: { ar: 'هاتف التواصل', en: 'Contact phone' },
}

export default function AdminSettingsPage() {
  const { t } = useLocale()
  const [settings, setSettings] = useState<Settings>({})
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [query, setQuery] = useState('')
  const [confirmKey, setConfirmKey] = useState<string | null>(null)
  const [deletingKey, setDeletingKey] = useState<string | null>(null)
  const [key, setKey] = useState('')
  const [value, setValue] = useState('')
  const [addSaving, setAddSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [msgError, setMsgError] = useState('')
  const [showForm, setShowForm] = useState(false)
  // Local drafts: typing never hits the network; commit on blur / Enter.
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [savingKey, setSavingKey] = useState<string | null>(null)

  // Feedback messages persist until dismissed so screen readers don't miss them.
  const showOk = (m: string) => { setMsg(m); setMsgError('') }
  const showErr = (m: string) => { setMsgError(m); setMsg('') }

  // Password change
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [pwCurrent, setPwCurrent] = useState('')
  const [pwNew, setPwNew] = useState('')
  const [pwConfirm, setPwConfirm] = useState('')
  const [pwSaving, setPwSaving] = useState(false)
  const [pwMsg, setPwMsg] = useState('')
  const [pwError, setPwError] = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setPwMsg('')
    setPwError('')
    if (pwNew !== pwConfirm) {
      setPwError(t('كلمتا المرور الجديدتان غير متطابقتين', 'New passwords do not match'))
      return
    }
    setPwSaving(true)
    try {
      await authApi.updatePassword(pwCurrent, pwNew)
      setPwMsg(t('تم تغيير كلمة المرور بنجاح', 'Password changed successfully'))
      setPwCurrent('')
      setPwNew('')
      setPwConfirm('')
    } catch (err: any) {
      setPwError(err.message || t('حدث خطأ', 'Something went wrong'))
    } finally {
      setPwSaving(false)
    }
  }

  useEffect(() => {
    api.get()
      .then((s) => {
        const clean = s || {}
        setSettings(clean)
        setDrafts(Object.fromEntries(Object.entries(clean).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])))
      })
      .catch((err: any) => setLoadError(err.message || t('تعذر التحميل', 'Failed to load')))
      .finally(() => setLoading(false))
  }, [t])

  const visibleKeys = useMemo(() => {
    const q = query.trim().toLowerCase()
    const keys = Object.keys(settings)
    if (!q) return keys
    return keys.filter((k) =>
      k.toLowerCase().includes(q) ||
      (KNOWN_LABELS[k] ? (`${KNOWN_LABELS[k].ar} ${KNOWN_LABELS[k].en}`).toLowerCase().includes(q) : false) ||
      String(drafts[k] ?? settings[k] ?? '').toLowerCase().includes(q)
    )
  }, [settings, drafts, query])

  const handleDelete = async (k: string) => {
    setDeletingKey(k)
    try {
      await api.remove(k)
      setConfirmKey(null)
      setSettings((prev) => {
        const next = { ...prev }
        delete next[k]
        return next
      })
      setDrafts((prev) => {
        const next = { ...prev }
        delete next[k]
        return next
      })
      showOk(t('تم حذف الإعداد:', 'Setting deleted:') + ` ${k}`)
    } catch (err: any) {
      setConfirmKey(null)
      showErr(t('تعذر الحذف', 'Could not delete') + `: ${err.message || ''}`)
    } finally {
      setDeletingKey(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanKey = key.trim()
    if (!cleanKey) {
      showErr(t('المفتاح مطلوب', 'Key is required'))
      return
    }
    setAddSaving(true)
    try {
      await api.update(cleanKey, value)
      showOk(t('تم التحديث:', 'Updated:') + ` ${cleanKey}`)
      setKey('')
      setValue('')
      setShowForm(false)
      const updated = await api.get()
      setSettings(updated)
      setDrafts(Object.fromEntries(Object.entries(updated).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])))
    } catch (err: any) {
      showErr(t('خطأ:', 'Error:') + ` ${err.message || ''}`)
    } finally {
      setAddSaving(false)
    }
  }

  const commitDraft = async (k: string) => {
    const v = drafts[k] ?? ''
    const current = settings[k]
    const currentStr = typeof current === 'string' ? current : JSON.stringify(current)
    if (v === currentStr) return
    setSavingKey(k)
    try {
      let parsed: any = v
      try { parsed = JSON.parse(v) } catch { /* keep as string */ }
      await api.update(k, parsed)
      const updated = await api.get()
      setSettings(updated)
      // Preserve other dirty drafts; only sync the committed key.
      const updatedStr = typeof updated[k] === 'string' ? updated[k] as string : JSON.stringify(updated[k])
      setDrafts((d) => ({ ...d, [k]: updatedStr }))
      showOk(t('تم التحديث:', 'Updated:') + ` ${k}`, )
    } catch (err: any) {
      showErr(t('تعذر حفظ', 'Could not save') + ` ${k}: ${err.message || ''}`)
      // revert draft so the field shows the server value again
      setDrafts((d) => ({ ...d, [k]: currentStr }))
    } finally {
      setSavingKey(null)
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('الإعدادات', 'Settings')}</h1>
          <p className="text-sm text-text-muted">{loading ? '—' : `${Object.keys(settings).length}`} {t('إعداد', 'settings')}</p>
        </div>
        <button
          onClick={() => { setShowForm(!showForm); setKey(''); setValue('') }}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm text-white"
        >
          <Plus size={16} /> {t('إضافة إعداد', 'Add Setting')}
        </button>
      </div>

      {msg && (
        <div role="status" className="mb-4 flex animate-fade-in items-center justify-between gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-2 text-sm text-green-700">
          <span>{msg}</span>
          <button type="button" onClick={() => setMsg('')} aria-label={t('إغلاق', 'Dismiss')} className="rounded p-1 hover:bg-green-100 focus-visible:outline-2 focus-visible:outline-green-700">✕</button>
        </div>
      )}
      {msgError && (
        <div role="alert" className="mb-4 flex animate-fade-in items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-600">
          <span>{msgError}</span>
          <button type="button" onClick={() => setMsgError('')} aria-label={t('إغلاق', 'Dismiss')} className="rounded p-1 hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-red-600">✕</button>
        </div>
      )}
      {loading ? (
        <div className="flex h-40 items-center justify-center" role="status" aria-label={t('جاري التحميل', 'Loading')}>
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/20 border-t-primary motion-reduce:animate-none" />
        </div>
      ) : loadError ? (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {t('تعذر تحميل الإعدادات:', 'Could not load settings:')} {loadError}
          <button onClick={() => window.location.reload()} className="ms-3 font-medium underline hover:text-red-800">
            {t('إعادة المحاولة', 'Retry')}
          </button>
        </div>
      ) : null}

      {/* Change Password */}
      <div className="mb-6 rounded-xl border border-border bg-surface p-4 lg:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary-50 p-2.5 text-primary">
              <Lock size={18} />
            </div>
            <div>
              <h2 className="font-semibold">{t('كلمة المرور', 'Password')}</h2>
              <p className="text-xs text-text-muted">{t('تغيير كلمة مرور المشرف', 'Change admin password')}</p>
            </div>
          </div>
          <button onClick={() => setShowPasswordForm(!showPasswordForm)}
            className="rounded-lg border border-border px-4 py-2 text-sm transition-colors hover:border-primary hover:text-primary">
            {showPasswordForm ? t('إلغاء', 'Cancel') : t('تغيير', 'Change')}
          </button>
        </div>

        {showPasswordForm && (
          <form onSubmit={handlePasswordChange} className="mt-4 border-t border-border pt-4">
            <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="pw-current" className="mb-1 block text-sm font-medium">{t('كلمة المرور الحالية', 'Current Password')}</label>
                <div className="relative">
                  <input id="pw-current" required autoComplete="current-password" type={showCurrent ? 'text' : 'password'} value={pwCurrent}
                    onChange={(e) => setPwCurrent(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2 ps-3 pe-10 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                  <button type="button" onClick={() => setShowCurrent(!showCurrent)}
                    aria-label={showCurrent ? t('إخفاء كلمة المرور', 'Hide password') : t('إظهار كلمة المرور', 'Show password')}
                    className="absolute end-2 top-1/2 -translate-y-1/2 rounded p-1 text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-primary">
                    {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="pw-new" className="mb-1 block text-sm font-medium">{t('كلمة المرور الجديدة', 'New Password')}</label>
                <div className="relative">
                  <input id="pw-new" required autoComplete="new-password" type={showNew ? 'text' : 'password'} value={pwNew}
                    onChange={(e) => setPwNew(e.target.value)} minLength={10}
                    className="w-full rounded-lg border border-border px-3 py-2 pe-10 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                  <button type="button" onClick={() => setShowNew(!showNew)}
                    aria-label={showNew ? t('إخفاء كلمة المرور', 'Hide password') : t('إظهار كلمة المرور', 'Show password')}
                    className="absolute end-2 top-1/2 -translate-y-1/2 rounded p-1 text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-primary">
                    {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="pw-confirm" className="mb-1 block text-sm font-medium">{t('تأكيد كلمة المرور', 'Confirm Password')}</label>
                <div className="relative">
                  <input id="pw-confirm" required autoComplete="new-password" type={showConfirm ? 'text' : 'password'} value={pwConfirm}
                    onChange={(e) => setPwConfirm(e.target.value)} minLength={10}
                    className="w-full rounded-lg border border-border px-3 py-2 pe-10 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                    aria-label={showConfirm ? t('إخفاء كلمة المرور', 'Hide password') : t('إظهار كلمة المرور', 'Show password')}
                    className="absolute end-2 top-1/2 -translate-y-1/2 rounded p-1 text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-primary">
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div className="flex items-end">
                <button type="submit" disabled={pwSaving}
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50">
                  {pwSaving ? t('جاري...', 'Saving...') : t('حفظ', 'Save')}
                </button>
              </div>
            </div>
            {pwMsg && <p role="status" className="text-sm text-green-600">{pwMsg}</p>}
            {pwError && <p role="alert" className="text-sm text-red-600">{pwError}</p>}
          </form>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 rounded-xl border border-border bg-surface p-4 lg:p-6">
          <h2 className="mb-4 font-semibold">{t('إضافة / تحديث إعداد', 'Add / Update Setting')}</h2>
          <div className="mb-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="setting-key" className="mb-1.5 block text-sm font-medium">{t('المفتاح', 'Key')}</label>
              <input id="setting-key" required dir="ltr" value={key} onChange={(e) => setKey(e.target.value)}
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
            </div>
            <div>
              <label htmlFor="setting-value" className="mb-1.5 block text-sm font-medium">{t('القيمة', 'Value')}</label>
              <input id="setting-value" required value={value} onChange={(e) => setValue(e.target.value)}
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={addSaving} className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm text-white transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50">
              <Save size={16} aria-hidden="true" /> {addSaving ? t('جاري الحفظ...', 'Saving...') : t('حفظ', 'Save')}
            </button>
            <button type="button" onClick={() => setShowForm(false)}
              className="rounded-lg border border-border px-4 py-2 text-sm transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-primary">
              {t('إلغاء', 'Cancel')}
            </button>
          </div>
        </form>
      )}

      {!loading && !loadError && (
        <div className="relative mb-4 max-w-md">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('بحث في الإعدادات...', 'Search settings...')}
            aria-label={t('بحث في الإعدادات', 'Search settings')}
            className="w-full rounded-lg border border-border bg-white py-2 pe-9 ps-9 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          {query && (
            <button onClick={() => setQuery('')} aria-label={t('مسح البحث', 'Clear search')}
              className="absolute end-2 top-1/2 -translate-y-1/2 rounded p-1 text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-primary">
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
      {!loading && !loadError && Object.keys(settings).length === 0 && (
        <div className="rounded-xl border border-dashed border-border bg-surface-alt px-4 py-10 text-center text-sm text-text-muted">
          {t('لا توجد إعدادات بعد. أضف أول إعداد من الزر أعلاه.', 'No settings yet. Add your first setting above.')}
        </div>
      )}
      {!loading && !loadError && visibleKeys.length === 0 && Object.keys(settings).length > 0 && (
        <EmptyState
          icon={<Search size={20} className="text-primary" />}
          title={t('لا توجد نتائج مطابقة', 'No matching results')}
        />
      )}
      {!loading && !loadError && visibleKeys.length > 0 && (
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-surface-alt text-start">
            <tr>
              <th scope="col" className="px-4 py-3 text-start font-medium">{t('الإعداد', 'Setting')}</th>
              <th scope="col" className="px-4 py-3 text-start font-medium">{t('القيمة (احفظ عند مغادرة الحقل)', 'Value (saves on blur)')}</th>
              <th scope="col" className="w-14 px-4 py-3"><span className="sr-only">{t('إجراءات', 'Actions')}</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {visibleKeys.map((k) => {
              const label = KNOWN_LABELS[k]
              const draft = drafts[k] ?? ''
              const long = draft.length > 120
              return (
              <tr key={k} className="group hover:bg-surface-alt">
                <td className="px-4 py-3 align-top">
                  {label ? (
                    <>
                      <div className="text-sm font-medium">{t(label.ar, label.en)}</div>
                      <div className="font-mono text-[11px] text-text-muted" dir="ltr">{k}</div>
                    </>
                  ) : (
                    <div className="font-mono text-xs font-medium" dir="ltr">{k}</div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-start gap-2">
                    {long ? (
                      <textarea
                        aria-label={label ? t(label.ar, label.en) : k}
                        rows={3}
                        value={draft}
                        onChange={(e) => setDrafts((d) => ({ ...d, [k]: e.target.value }))}
                        onBlur={() => commitDraft(k)}
                        disabled={savingKey === k}
                        className="w-full resize-y rounded border border-transparent bg-transparent px-2 py-1 text-sm outline-none transition-colors hover:border-border focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
                      />
                    ) : (
                      <input
                        aria-label={label ? t(label.ar, label.en) : k}
                        value={draft}
                        onChange={(e) => setDrafts((d) => ({ ...d, [k]: e.target.value }))}
                        onBlur={() => commitDraft(k)}
                        onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur() }}
                        disabled={savingKey === k}
                        className="w-full rounded border border-transparent bg-transparent px-2 py-1 outline-none transition-colors hover:border-border focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
                      />
                    )}
                    {savingKey === k && (
                      <span className="mt-1 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-primary/20 border-t-primary motion-reduce:animate-none" aria-hidden="true" />
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 align-top">
                  <button
                    onClick={() => setConfirmKey(k)}
                    disabled={deletingKey !== null}
                    aria-label={t(`حذف الإعداد ${k}`, `Delete setting ${k}`)}
                    title={t('حذف الإعداد', 'Delete setting')}
                    className="rounded-lg p-2 text-text-muted opacity-0 transition-all hover:bg-red-50 hover:text-red-500 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-primary group-hover:opacity-100 disabled:opacity-50"
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </td>
              </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      )}
      <ConfirmModal
        open={confirmKey !== null}
        title={t('حذف هذا الإعداد؟', 'Delete this setting?')}
        description={t('سيعود الموقع للقيمة الافتراضية لهذا الإعداد إن وجدت. لا يمكن التراجع.', 'The site will fall back to this setting\u2019s default if any. This cannot be undone.')}
        confirmLabel={t('حذف', 'Delete')}
        cancelLabel={t('إلغاء', 'Cancel')}
        busy={deletingKey !== null}
        onConfirm={() => confirmKey && handleDelete(confirmKey)}
        onClose={() => setConfirmKey(null)}
      />
    </div>
  )
}
