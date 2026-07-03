'use client'

import { useEffect, useState } from 'react'
import { settings as api, auth as authApi } from '@/lib/api'
import type { Settings } from '@/lib/types'
import { useLocale } from '@/context/LocaleContext'
import { Save, Plus, Lock, Eye, EyeOff } from 'lucide-react'

export default function AdminSettingsPage() {
  const { t } = useLocale()
  const [settings, setSettings] = useState<Settings>({})
  const [key, setKey] = useState('')
  const [value, setValue] = useState('')
  const [msg, setMsg] = useState('')
  const [showForm, setShowForm] = useState(false)

  // Password change
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [pwCurrent, setPwCurrent] = useState('')
  const [pwNew, setPwNew] = useState('')
  const [pwSaving, setPwSaving] = useState(false)
  const [pwMsg, setPwMsg] = useState('')
  const [pwError, setPwError] = useState('')
  const [showPw, setShowPw] = useState(false)

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setPwSaving(true)
    setPwMsg('')
    setPwError('')
    try {
      await authApi.updatePassword(pwCurrent, pwNew)
      setPwMsg(t('تم تغيير كلمة المرور بنجاح', 'Password changed successfully'))
      setPwCurrent('')
      setPwNew('')
      setShowPasswordForm(false)
    } catch (err: any) {
      setPwError(err.message)
    } finally {
      setPwSaving(false)
    }
    setTimeout(() => { setPwMsg(''); setPwError('') }, 3000)
  }

  useEffect(() => { api.get().then(setSettings).catch(console.error) }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.update(key, value)
      setMsg(t('تم التحديث:', 'Updated:') + ` ${key}`)
      setKey('')
      setValue('')
      setShowForm(false)
      const updated = await api.get()
      setSettings(updated)
    } catch (err: any) {
      setMsg(t('خطأ:', 'Error:') + ` ${err.message}`)
    }
    setTimeout(() => setMsg(''), 3000)
  }

  const handleInlineUpdate = async (k: string, v: string) => {
    let parsed: any = v
    try { parsed = JSON.parse(v) } catch { /* keep as string */ }
    await api.update(k, parsed)
    const updated = await api.get()
    setSettings(updated)
    setMsg(t('تم التحديث:', 'Updated:') + ` ${k}`)
    setTimeout(() => setMsg(''), 2000)
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('الإعدادات', 'Settings')}</h1>
          <p className="text-sm text-text-muted">{Object.keys(settings).length} {t('إعداد', 'settings')}</p>
        </div>
        <button
          onClick={() => { setShowForm(!showForm); setKey(''); setValue('') }}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm text-white"
        >
          <Plus size={16} /> {t('إضافة إعداد', 'Add Setting')}
        </button>
      </div>

      {msg && (
        <div className="mb-4 animate-fade-in rounded-lg border border-green-200 bg-green-50 px-4 py-2 text-sm text-green-700">
          {msg}
        </div>
      )}

      {/* Change Password */}
      <div className="mb-6 rounded-xl border border-border bg-white p-4 lg:p-6">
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
            <div className="mb-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-sm font-medium">{t('كلمة المرور الحالية', 'Current Password')}</label>
                <input required type={showPw ? 'text' : 'password'} value={pwCurrent}
                  onChange={(e) => setPwCurrent(e.target.value)}
                  className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">{t('كلمة المرور الجديدة', 'New Password')}</label>
                <div className="relative">
                  <input required type={showPw ? 'text' : 'password'} value={pwNew}
                    onChange={(e) => setPwNew(e.target.value)} minLength={6}
                    className="w-full rounded-lg border border-border px-3 py-2 pr-9 text-sm outline-none focus:border-primary" />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute left-2 top-1/2 -translate-y-1/2 text-text-muted">
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div className="flex items-end">
                <button type="submit" disabled={pwSaving}
                  className="rounded-lg bg-primary px-4 py-2 text-sm text-white disabled:opacity-50">
                  {pwSaving ? t('جاري...', 'Saving...') : t('حفظ', 'Save')}
                </button>
              </div>
            </div>
            {pwMsg && <p className="text-sm text-green-600">{pwMsg}</p>}
            {pwError && <p className="text-sm text-red-600">{pwError}</p>}
          </form>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 rounded-xl border border-border bg-white p-4 lg:p-6">
          <h2 className="mb-4 font-semibold">{t('إضافة / تحديث إعداد', 'Add / Update Setting')}</h2>
          <div className="mb-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">{t('المفتاح', 'Key')}</label>
              <input required value={key} onChange={(e) => setKey(e.target.value)}
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none focus:border-primary" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">{t('القيمة', 'Value')}</label>
              <input required value={value} onChange={(e) => setValue(e.target.value)}
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none focus:border-primary" />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm text-white">
              <Save size={16} /> {t('حفظ', 'Save')}
            </button>
            <button type="button" onClick={() => setShowForm(false)}
              className="rounded-lg border border-border px-4 py-2 text-sm">
              {t('إلغاء', 'Cancel')}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[500px] text-sm">
          <thead className="bg-surface-alt text-left">
            <tr>
              <th className="px-4 py-3 font-medium">{t('المفتاح', 'Key')}</th>
              <th className="px-4 py-3 font-medium">{t('القيمة', 'Value')}</th>
              <th className="px-4 py-3 font-medium">{t('الحالة', 'Status')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {Object.entries(settings).map(([k, v]) => (
              <tr key={k} className="hover:bg-surface-alt">
                <td className="px-4 py-3 font-medium font-mono text-xs">{k}</td>
                <td className="px-4 py-3">
                  <input
                    value={typeof v === 'string' ? v : JSON.stringify(v)}
                    onChange={(e) => handleInlineUpdate(k, e.target.value)}
                    className="w-full rounded border border-transparent bg-transparent px-2 py-1 outline-none transition-colors hover:border-border focus:border-primary"
                  />
                </td>
                <td className="px-4 py-3 text-xs text-text-muted">
                  <span className="rounded bg-green-50 px-1.5 py-0.5 text-green-700">{t('نشط', 'live')}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
