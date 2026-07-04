'use client'

import { useEffect, useState } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { categories as api } from '@/lib/api'
import type { Category } from '@/lib/types'
import { FolderKanban, Plus, Trash2, Edit2, Check, X } from 'lucide-react'

export default function AdminCategories() {
  const { t, locale } = useLocale()
  const [items, setItems] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState<Partial<Category>>({ type: 'project' })
  
  const loadData = () => {
    setLoading(true)
    api.list().then(res => setItems(res.data)).catch(console.error).finally(() => setLoading(false))
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (formData.id) {
        await api.update(formData.id, formData)
      } else {
        await api.create(formData)
      }
      setShowForm(false)
      setFormData({ type: 'project' })
      loadData()
    } catch (err) {
      console.error(err)
    }
  }

  const handleEdit = (item: Category) => {
    setFormData(item)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm(locale === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Are you sure?')) return
    try {
      await api.remove(id)
      setItems(items.filter(i => i.id !== id))
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t('إدارة التصنيفات', 'Manage Categories')}</h1>
          <p className="mt-1 text-sm text-text-muted">{t('أضف وعدل تصنيفات المشاريع والمدونة', 'Add and edit categories for projects and blog')}</p>
        </div>
        <button onClick={() => { setShowForm(true); setFormData({ type: 'project' }) }} className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-primary-dark">
          <Plus size={16} />
          {t('إضافة جديد', 'Add New')}
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold">{formData.id ? t('تعديل التصنيف', 'Edit Category') : t('تصنيف جديد', 'New Category')}</h2>
            <button onClick={() => setShowForm(false)} className="text-text-muted hover:text-danger">
              <X size={20} />
            </button>
          </div>
          
          <form onSubmit={handleSave} className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">{t('الاسم (عربي)', 'Name (Arabic)')}</label>
              <input required value={formData.name_ar || ''} onChange={e => setFormData({ ...formData, name_ar: e.target.value })} className="w-full rounded-lg border border-border bg-surface px-4 py-2" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">{t('الاسم (انجليزي)', 'Name (English)')}</label>
              <input required value={formData.name_en || ''} onChange={e => setFormData({ ...formData, name_en: e.target.value })} className="w-full rounded-lg border border-border bg-surface px-4 py-2" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">{t('النوع', 'Type')}</label>
              <select required value={formData.type || 'project'} onChange={e => setFormData({ ...formData, type: e.target.value })} className="w-full rounded-lg border border-border bg-surface px-4 py-2">
                <option value="project">{t('مشروع', 'Project')}</option>
                <option value="blog">{t('مدونة', 'Blog')}</option>
              </select>
            </div>
            
            <div className="col-span-full mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="rounded-xl border border-border px-4 py-2 font-medium hover:bg-surface-alt">
                {t('إلغاء', 'Cancel')}
              </button>
              <button type="submit" className="rounded-xl bg-primary px-6 py-2 font-medium text-white hover:bg-primary-dark">
                {t('حفظ', 'Save')}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="rounded-2xl border border-border bg-white shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-surface-alt text-sm font-medium text-text-muted">
            <tr>
              <th className="px-6 py-4">{t('الاسم', 'Name')}</th>
              <th className="px-6 py-4">{t('النوع', 'Type')}</th>
              <th className="px-6 py-4 text-right">{t('إجراءات', 'Actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              <tr><td colSpan={3} className="px-6 py-8 text-center text-text-muted">{t('جاري التحميل...', 'Loading...')}</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={3} className="px-6 py-8 text-center text-text-muted">{t('لا توجد بيانات', 'No data')}</td></tr>
            ) : items.map((item) => (
              <tr key={item.id} className="transition-colors hover:bg-surface/50">
                <td className="px-6 py-4">
                  <div className="font-semibold text-text">{locale === 'ar' ? item.name_ar : item.name_en}</div>
                  <div className="text-xs text-text-muted">{locale === 'ar' ? item.name_en : item.name_ar}</div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${item.type === 'project' ? 'bg-primary/10 text-primary-dark' : 'bg-purple-100 text-purple-700'}`}>
                    {item.type === 'project' ? t('مشروع', 'Project') : t('مدونة', 'Blog')}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => handleEdit(item)} className="rounded p-2 text-text-muted hover:bg-surface hover:text-primary transition-colors">
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="rounded p-2 text-text-muted hover:bg-danger/10 hover:text-danger transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
