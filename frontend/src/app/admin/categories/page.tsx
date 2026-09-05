'use client'

import { useCallback, useEffect, useState } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { categories as api } from '@/lib/api'
import type { Category } from '@/lib/types'
import { Plus, Trash2, Pencil, X } from 'lucide-react'
import { ConfirmModal } from '@/components/ui'
import { projects as projectsApi, blog as blogApi } from '@/lib/api'

type TypeFilter = 'all' | 'project' | 'blog'
const usageKey = (type: string | undefined, name: string | undefined) => `${type || ''}:${(name || '').trim().toLowerCase()}`

export default function AdminCategories() {
  const { t, locale } = useLocale()
  const [items, setItems] = useState<Category[]>([])
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  // How many projects/blog posts reference each category slug.
  // Categories are matched by name string, so renaming/orphaning is visible here.
  const [usage, setUsage] = useState<Record<string, number>>({})

  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState<Partial<Category>>({ type: 'project' })

  const loadData = useCallback(() => {
    setLoading(true)
    setError('')
    api.list()
      .then(async (res) => {
        const list = Array.isArray(res?.data) ? res.data : []
        setItems(list)
        // Best-effort usage map; must never fail the page.
        try {
          const [p, b] = await Promise.all([
            projectsApi.list({ limit: '50' }).then((r) => (Array.isArray(r?.data) ? r.data : [])).catch(() => []),
            blogApi.list({ limit: '50' }).then((r) => (Array.isArray(r?.data) ? r.data : [])).catch(() => []),
          ])
          const counts: Record<string, number> = {}
          for (const pr of p) {
            const k = usageKey('project', pr.category)
            counts[k] = (counts[k] || 0) + 1
          }
          for (const po of b) {
            const k = usageKey('blog', po.category)
            counts[k] = (counts[k] || 0) + 1
          }
          setUsage(counts)
        } catch {
          setUsage({})
        }
      })
      .catch((err: any) => setError(err.message || t('تعذر تحميل التصنيفات', 'Could not load categories')))
      .finally(() => setLoading(false))
  }, [t])

  const filtered = typeFilter === 'all' ? items : items.filter((i) => i.type === typeFilter)
  const confirmItem = items.find((i) => i.id === confirmId)
  const confirmUsage = confirmItem ? (usage[usageKey(confirmItem.type, confirmItem.name_en)] || 0) : 0

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const nameEn = (formData.name_en || '').trim()
    const nameAr = (formData.name_ar || '').trim()
    if (!formData.id && items.some((i) => i.type === formData.type && i.name_en.trim().toLowerCase() === nameEn.toLowerCase())) {
      setError(t('يوجد تصنيف بنفس الاسم الإنجليزي لهذا النوع بالفعل', 'A category with this English name already exists for this type'))
      return
    }
    setSaving(true)
    setError('')
    try {
      const payload = { name_en: nameEn, name_ar: nameAr, type: formData.type || 'project' }
      if (formData.id) {
        await api.update(formData.id, payload)
      } else {
        await api.create(payload)
      }
      setShowForm(false)
      setFormData({ type: 'project' })
      loadData()
    } catch (err: any) {
      setError(err.message || t('تعذر الحفظ', 'Could not save'))
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (item: Category) => {
    setError('')
    setFormData({ ...item })
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    setError('')
    try {
      await api.remove(id)
      setConfirmId(null)
      setItems((prev) => prev.filter(i => i.id !== id))
    } catch (err: any) {
      setConfirmId(null)
      setError(err.message || t('تعذر الحذف', 'Could not delete'))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t('إدارة التصنيفات', 'Manage Categories')}</h1>
          <p className="mt-1 text-sm text-text-muted">{t('أضف وعدل تصنيفات المشاريع والمدونة', 'Add and edit categories for projects and blog')}</p>
        </div>
        <button onClick={() => { setError(''); setShowForm(true); setFormData({ type: 'project' }) }} className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-primary-dark">
          <Plus size={16} />
          {t('إضافة جديد', 'Add New')}
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}
      {showForm && (
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold">{formData.id ? t('تعديل التصنيف', 'Edit Category') : t('تصنيف جديد', 'New Category')}</h2>
            <button onClick={() => setShowForm(false)} aria-label={t('إغلاق', 'Close')} className="rounded p-1 text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-primary">
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSave} className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="cat-name-ar" className="mb-1 block text-sm font-medium">{t('الاسم (عربي)', 'Name (Arabic)')}</label>
              <input id="cat-name-ar" autoFocus required maxLength={100} value={formData.name_ar || ''} onChange={e => setFormData({ ...formData, name_ar: e.target.value })} className="w-full rounded-lg border border-border bg-surface px-4 py-2 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
            </div>
            <div>
              <label htmlFor="cat-name-en" className="mb-1 block text-sm font-medium">{t('الاسم (انجليزي)', 'Name (English)')}</label>
              <input id="cat-name-en" required maxLength={100} value={formData.name_en || ''} onChange={e => setFormData({ ...formData, name_en: e.target.value })} className="w-full rounded-lg border border-border bg-surface px-4 py-2 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
            </div>
            <div>
              <label htmlFor="cat-type" className="mb-1 block text-sm font-medium">{t('النوع', 'Type')}</label>
              <select id="cat-type" required value={formData.type || 'project'} onChange={e => setFormData({ ...formData, type: e.target.value })} className="w-full rounded-lg border border-border bg-surface px-4 py-2 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20">
                <option value="project">{t('مشروع', 'Project')}</option>
                <option value="blog">{t('مدونة', 'Blog')}</option>
              </select>
            </div>

            <div className="col-span-full mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="rounded-xl border border-border px-4 py-2 font-medium hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-primary">
                {t('إلغاء', 'Cancel')}
              </button>
              <button type="submit" disabled={saving} className="rounded-xl bg-primary px-6 py-2 font-medium text-white hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50">
                {saving ? t('جاري الحفظ...', 'Saving...') : t('حفظ', 'Save')}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="flex flex-wrap gap-2" role="group" aria-label={t('تصفية حسب النوع', 'Filter by type')}>
        {(['all', 'project', 'blog'] as const).map((f) => {
          const n = f === 'all' ? items.length : items.filter((i) => i.type === f).length
          return (
            <button
              key={f}
              type="button"
              onClick={() => setTypeFilter(f)}
              aria-pressed={typeFilter === f}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-primary ${
                typeFilter === f
                  ? 'bg-primary text-white shadow-md shadow-primary/20'
                  : 'border border-border bg-surface text-text-muted hover:border-primary/50 hover:text-primary'
              }`}
            >
              {f === 'all' ? t('الكل', 'All') : f === 'project' ? t('مشاريع', 'Projects') : t('مدونة', 'Blog')}
              {' '}<span className="opacity-70">({n})</span>
            </button>
          )
        })}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm">
        <table className="w-full min-w-[600px] text-start">
          <thead className="bg-surface-alt text-sm font-medium text-text-muted">
            <tr>
              <th scope="col" className="px-6 py-4 text-start">{t('الاسم', 'Name')}</th>
              <th scope="col" className="px-6 py-4 text-start">{t('النوع', 'Type')}</th>
              <th scope="col" className="px-6 py-4 text-end">{t('إجراءات', 'Actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              <tr><td colSpan={3} className="px-6 py-8 text-center text-text-muted">{t('جاري التحميل...', 'Loading...')}</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={3} className="px-6 py-8 text-center text-text-muted">
                {typeFilter === 'all' ? t('لا توجد بيانات', 'No data') : t('لا توجد تصنيفات بهذا النوع', 'No categories of this type')}
              </td></tr>
            ) : filtered.map((item) => {
              const count = usage[usageKey(item.type, item.name_en)] || 0
              return (
              <tr key={item.id} className="transition-colors hover:bg-surface/50">
                <td className="px-6 py-4">
                  <div className="font-semibold text-text" dir="auto">{locale === 'ar' ? item.name_ar : item.name_en}</div>
                  <div className="text-xs text-text-muted" dir="auto">{locale === 'ar' ? item.name_en : item.name_ar}</div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${item.type === 'project' ? 'bg-primary/10 text-primary-dark' : 'bg-purple-100 text-purple-700'}`}>
                    {item.type === 'project' ? t('مشروع', 'Project') : t('مدونة', 'Blog')}
                  </span>
                  <span
                    title={t('عدد العناصر المرتبطة بهذا التصنيف', 'Items linked to this category')}
                    className={`ms-2 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${count > 0 ? 'bg-green-100 text-green-700' : 'bg-surface-alt text-text-muted'}`}
                  >
                    {locale === 'ar' ? `مستخدم ×${count}` : `used ×${count}`}
                  </span>
                </td>
                <td className="px-6 py-4 text-end">
                  <div className="flex justify-end gap-2">
                      <button onClick={() => handleEdit(item)} aria-label={t('تعديل', 'Edit')} className="rounded p-2 text-text-muted hover:bg-surface hover:text-primary transition-colors focus-visible:outline-2 focus-visible:outline-primary">
                        <Pencil size={16} aria-hidden="true" />
                      </button>
                    <button onClick={() => setConfirmId(item.id)} disabled={deletingId !== null} aria-label={t('حذف', 'Delete')} className="rounded p-2 text-text-muted hover:bg-red-50 hover:text-red-500 transition-colors focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50">
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <ConfirmModal
        open={confirmId !== null}
        title={t('هل أنت متأكد من الحذف؟', 'Are you sure you want to delete?')}
        description={confirmUsage > 0
          ? (locale === 'ar'
            ? `تنبيه: هذا التصنيف مرتبط بـ ${confirmUsage} من العناصر. بعد الحذف ستبقى قيمتها القديمة ولن تظهر في الفلاتر.`
            : `Warning: this category is used by ${confirmUsage} items. After deletion they keep the old value and disappear from filters.`)
          : t('سيتم حذف التصنيف نهائياً ولا يمكن التراجع.', 'The category will be permanently deleted and cannot be recovered.')}
        confirmLabel={t('حذف', 'Delete')}
        cancelLabel={t('إلغاء', 'Cancel')}
        busy={deletingId !== null}
        onConfirm={() => confirmId && handleDelete(confirmId)}
        onClose={() => setConfirmId(null)}
      />
    </div>
  )
}
