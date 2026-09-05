'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import { skills as api, resolveImage } from '@/lib/api'
import type { Skill } from '@/lib/types'
import { useLocale } from '@/context/LocaleContext'
import { Plus, Pencil, Trash2, Search, X } from 'lucide-react'
import { ConfirmModal, EmptyState } from '@/components/ui'

export default function AdminSkillsPage() {
  const { t } = useLocale()
  const [skills, setSkills] = useState<Skill[]>([])
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [edit, setEdit] = useState<Skill | null>(null)
  const [query, setQuery] = useState('')
  const [form, setForm] = useState({ name: '', name_ar: '', category: '', proficiency: 3, icon: '', display_order: 0 })

  // Existing categories for the datalist: prevents typo-stray groups on the site.
  const usedCategories = useMemo(
    () => Array.from(new Set(skills.map((s) => s.category).filter(Boolean))).sort(),
    [skills]
  )
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return skills
    return skills.filter((s) =>
      [s.name, s.name_ar, s.category].some((f) => (f || '').toLowerCase().includes(q))
    )
  }, [skills, query])

  const load = useCallback(() => {
    setError('')
    return api.list()
      .then((s) => setSkills(Array.isArray(s) ? s : []))
      .catch((err: any) => setError(err.message || t('تعذر تحميل المهارات', 'Could not load skills')))
      .finally(() => setLoading(false))
  }, [t])
  useEffect(() => { load() }, [load])

  const resetForm = () => { setForm({ name: '', name_ar: '', category: '', proficiency: 3, icon: '', display_order: 0 }); setEdit(null); setShowForm(false) }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const proficiency = Math.min(5, Math.max(1, Math.round(+form.proficiency) || 3))
    const payload = { name: form.name.trim(), name_ar: form.name_ar.trim(), category: form.category.trim(), proficiency, icon: form.icon.trim(), display_order: +form.display_order || 0 }
    if (!payload.name || !payload.category) {
      setError(t('الاسم والتصنيف مطلوبان', 'Name and category are required'))
      return
    }
    // The DB enforces a unique skill name: catch duplicates before the 500.
    const nameTaken = skills.some(
      (s) => (!edit || s.id !== edit.id) && s.name.trim().toLowerCase() === payload.name.toLowerCase()
    )
    if (nameTaken) {
      setError(t('يوجد مهارة بهذا الاسم بالفعل', 'A skill with this name already exists'))
      return
    }
    setSaving(true)
    setError('')
    try {
      if (edit) {
        await api.update(edit.id, payload)
      } else {
        await api.create(payload)
      }
      resetForm()
      await load()
    } catch (err: any) {
      setError(err.message || t('تعذر الحفظ', 'Could not save'))
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (s: Skill) => {
    setError('')
    setEdit(s)
    setForm({ name: s.name, name_ar: s.name_ar || '', category: s.category, proficiency: s.proficiency, icon: s.icon || '', display_order: s.display_order || 0 })
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    setPendingId(id)
    setError('')
    try {
      await api.remove(id)
      setConfirmId(null)
      await load()
    } catch (err: any) {
      setConfirmId(null)
      setError(err.message || t('تعذر الحذف', 'Could not delete'))
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div className="animate-fade-in-up">
      {/* ===== HEADER ===== */}
      <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-green-700 via-primary-dark to-primary p-8 text-white shadow-xl md:p-10">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 bg-center" />
        <div className="absolute -left-16 -top-16 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold">{t('إدارة المهارات', 'Manage Skills')}</h1>
            <p className="mt-2 text-white/80">{t('أضف وعدل مهاراتك التقنية', 'Add and edit your technical skills')}{!loading && ` · ${skills.length}`}</p>
          </div>
          <button onClick={() => { setError(''); resetForm(); setShowForm(true) }} className="group flex w-max items-center gap-2 rounded-xl bg-white/20 px-5 py-3 text-sm font-bold text-white backdrop-blur-md transition-all hover:bg-surface hover:text-primary hover:shadow-lg">
            <Plus size={18} className="transition-transform group-hover:rotate-90" /> {t('إضافة مهارة', 'Add Skill')}
          </button>
        </div>
      </section>

      {error && (
        <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}
      {showForm && (
        <form onSubmit={handleSubmit} className="glass-card mb-8 animate-scale-in rounded-3xl border border-border p-6 shadow-xl motion-reduce:animate-none lg:p-8">
          <div className="mb-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="skill-name" className="mb-1.5 block text-sm font-semibold">{t('الاسم (إنجليزي)', 'Name (English)')}</label>
              <input id="skill-name" autoFocus required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-border bg-white/50 px-4 py-3 text-sm font-medium outline-none transition-all focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary/10" />
            </div>
            <div>
              <label htmlFor="skill-name-ar" className="mb-1.5 block text-sm font-semibold">{t('الاسم (عربي)', 'Name (Arabic)')}</label>
              <input id="skill-name-ar" maxLength={100} value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })}
                className="w-full rounded-xl border border-border bg-white/50 px-4 py-3 text-sm font-medium outline-none transition-all focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary/10" />
            </div>
            <div>
              <label htmlFor="skill-category" className="mb-1.5 block text-sm font-semibold">{t('التصنيف', 'Category')}</label>
              <input id="skill-category" required maxLength={50} list="skill-category-list" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder={t('اختر موجوداً أو اكتب جديداً', 'Pick existing or type new')}
                className="w-full rounded-xl border border-border bg-white/50 px-4 py-3 text-sm font-medium outline-none transition-all focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/10" />
              <datalist id="skill-category-list">
                {usedCategories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            <div>
              <label htmlFor="skill-prof" className="mb-1.5 block text-sm font-semibold">{t('المستوى (1-5)', 'Proficiency (1-5)')}</label>
              <input id="skill-prof" type="number" min={1} max={5} value={form.proficiency} onChange={(e) => setForm({ ...form, proficiency: +e.target.value })}
                className="w-full rounded-xl border border-border bg-white/50 px-4 py-3 text-sm font-medium outline-none transition-all focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary/10" />
            </div>
            <div>
              <label htmlFor="skill-icon" className="mb-1.5 block text-sm font-semibold">{t('الأيقونة (رابط صورة)', 'Icon (image URL)')}</label>
              <input id="skill-icon" dir="ltr" maxLength={500} value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })}
                placeholder="https://..."
                className="w-full rounded-xl border border-border bg-white/50 px-4 py-3 text-sm font-medium outline-none transition-all focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary/10" />
            </div>
            <div>
              <label htmlFor="skill-order" className="mb-1.5 block text-sm font-semibold">{t('ترتيب العرض', 'Display Order')}</label>
              <input id="skill-order" type="number" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: +e.target.value })}
                className="w-full rounded-xl border border-border bg-white/50 px-4 py-3 text-sm font-medium outline-none transition-all focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary/10" />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="rounded-xl bg-gradient-to-r from-primary to-secondary px-6 py-3 text-sm font-bold text-white shadow-lg shadow-primary/30 transition-all hover:scale-105 hover:shadow-xl hover:shadow-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100 motion-reduce:transition-none">
              {saving ? t('جاري الحفظ...', 'Saving...') : edit ? t('تحديث المهارة', 'Update Skill') : t('حفظ المهارة', 'Save Skill')}
            </button>
            <button type="button" onClick={resetForm} className="rounded-xl border-2 border-border bg-transparent px-6 py-3 text-sm font-bold text-text-muted transition-all hover:border-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-primary">
              {t('إلغاء', 'Cancel')}
            </button>
          </div>
        </form>
      )}

      <ConfirmModal
        open={confirmId !== null}
        title={t('حذف هذه المهارة؟', 'Delete this skill?')}
        description={t('سيتم حذف المهارة نهائياً ولا يمكن التراجع.', 'The skill will be permanently deleted and cannot be recovered.')}
        confirmLabel={t('حذف', 'Delete')}
        cancelLabel={t('إلغاء', 'Cancel')}
        busy={pendingId !== null}
        onConfirm={() => confirmId && handleDelete(confirmId)}
        onClose={() => setConfirmId(null)}
      />
      <div className="relative mb-4 max-w-md">
        <Search size={16} aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-text-muted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('بحث بالاسم أو التصنيف...', 'Search name or category...')}
          aria-label={t('بحث في المهارات', 'Search skills')}
          className="w-full rounded-xl border border-border bg-white py-2.5 pe-9 ps-9 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        {query && (
          <button onClick={() => setQuery('')} aria-label={t('مسح البحث', 'Clear search')}
            className="absolute end-2 top-1/2 -translate-y-1/2 rounded p-1 text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-primary">
            <X size={14} aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="glass-card overflow-x-auto rounded-3xl border border-border shadow-sm">
        <table className="w-full min-w-[500px] text-sm">
          <thead className="bg-surface-alt/50 backdrop-blur-sm">
              <tr>
                <th scope="col" className="px-6 py-4 text-start font-semibold text-text-muted">{t('الاسم', 'Name')}</th>
                <th scope="col" className="px-6 py-4 text-start font-semibold text-text-muted">{t('التصنيف', 'Category')}</th>
                <th scope="col" className="px-6 py-4 text-start font-semibold text-text-muted">{t('المستوى', 'Proficiency')}</th>
                <th scope="col" className="px-6 py-4 text-start font-semibold text-text-muted">{t('الترتيب', 'Order')}</th>
                <th scope="col" className="px-6 py-4 text-start font-semibold text-text-muted">{t('إجراءات', 'Actions')}</th>
              </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading && (
              <tr>
                <td colSpan={5} className="py-8">
                  <div className="h-8 animate-pulse rounded-lg bg-surface-alt motion-reduce:animate-none" aria-hidden="true" />
                  <p className="sr-only">{t('جاري التحميل', 'Loading')}</p>
                </td>
              </tr>
            )}
            {!loading && filtered.map((s) => {
              const iconSrc = resolveImage(s.icon)
              return (
              <tr key={s.id} className="group transition-colors hover:bg-primary-50/50">
                <td className="px-6 py-4 font-bold text-text">
                  <span className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-surface-alt text-xs font-bold text-primary" aria-hidden="true">
                      {iconSrc ? (
                        <Image unoptimized src={iconSrc} alt="" width={32} height={32} className="h-full w-full object-contain p-1"
                          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
                      ) : (
                        s.name.charAt(0).toUpperCase()
                      )}
                    </span>
                    <span>{s.name} <span className="ms-1 text-xs font-normal text-text-muted opacity-50">{s.name_ar}</span></span>
                  </span>
                </td>
                <td className="px-6 py-4 font-medium text-text-muted">{s.category}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-2.5 w-24 overflow-hidden rounded-full bg-black/5 shadow-inner">
                      <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-1000" style={{ width: `${(s.proficiency / 5) * 100}%` }} />
                    </div>
                    <span className="rounded bg-black/5 px-2 py-0.5 text-xs font-bold text-text-muted">{s.proficiency}/5</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-surface-alt font-bold text-text-muted shadow-inner">{s.display_order}</span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2 opacity-70 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                    <button onClick={() => handleEdit(s)} aria-label={t('تعديل', 'Edit')} className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition-colors hover:bg-blue-600 hover:text-white focus-visible:outline-2 focus-visible:outline-primary"><Pencil size={14} aria-hidden="true" /></button>
                    <button onClick={() => setConfirmId(s.id)} disabled={pendingId !== null} aria-label={t('حذف', 'Delete')} className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 transition-colors hover:bg-red-600 hover:text-white focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"><Trash2 size={14} aria-hidden="true" /></button>
                  </div>
                </td>
              </tr>
              )
            })}
            {!loading && filtered.length === 0 && query.trim() !== '' && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-text-muted">
                  <EmptyState
                    icon={<Search size={20} className="text-primary" />}
                    title={t('لا توجد نتائج مطابقة', 'No matching results')}
                  />
                </td>
              </tr>
            )}
            {!loading && skills.length === 0 && (
              <tr>
                <td colSpan={5} className="py-12 text-center text-text-muted">
                  {t('لا توجد مهارات حتى الآن', 'No skills yet')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
