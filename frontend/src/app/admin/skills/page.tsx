'use client'

import { useEffect, useState } from 'react'
import { skills as api } from '@/lib/api'
import type { Skill } from '@/lib/types'
import { useLocale } from '@/context/LocaleContext'
import { Plus, Pencil, Trash2 } from 'lucide-react'

export default function AdminSkillsPage() {
  const { t } = useLocale()
  const [skills, setSkills] = useState<Skill[]>([])
  const [showForm, setShowForm] = useState(false)
  const [edit, setEdit] = useState<Skill | null>(null)
  const [form, setForm] = useState({ name: '', name_ar: '', category: '', proficiency: 3, icon: '', display_order: 0 })

  const load = () => api.list().then(setSkills).catch(console.error)
  useEffect(() => { load() }, [])

  const resetForm = () => { setForm({ name: '', name_ar: '', category: '', proficiency: 3, icon: '', display_order: 0 }); setEdit(null); setShowForm(false) }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = { name: form.name, name_ar: form.name_ar, category: form.category, proficiency: form.proficiency, icon: form.icon, display_order: +form.display_order }
    if (edit) {
      await api.update(edit.id, payload)
    } else {
      await api.create(payload)
    }
    resetForm()
    load()
  }

  const handleEdit = (s: Skill) => {
    setEdit(s)
    setForm({ name: s.name, name_ar: s.name_ar || '', category: s.category, proficiency: s.proficiency, icon: s.icon || '', display_order: s.display_order || 0 })
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm(t('حذف هذه المهارة؟', 'Delete this skill?'))) return
    await api.remove(id)
    load()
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
            <p className="mt-2 text-white/80">{t('أضف وعدل مهاراتك التقنية', 'Add and edit your technical skills')}</p>
          </div>
          <button onClick={() => { resetForm(); setShowForm(true) }} className="group flex w-max items-center gap-2 rounded-xl bg-white/20 px-5 py-3 text-sm font-bold text-white backdrop-blur-md transition-all hover:bg-white hover:text-primary hover:shadow-lg">
            <Plus size={18} className="transition-transform group-hover:rotate-90" /> {t('إضافة مهارة', 'Add Skill')}
          </button>
        </div>
      </section>

      {showForm && (
        <form onSubmit={handleSubmit} className="glass-card mb-8 animate-scale-in rounded-3xl border border-border p-6 shadow-xl lg:p-8">
          <div className="mb-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-sm font-semibold">{t('الاسم (إنجليزي)', 'Name (English)')}</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-border bg-white/50 px-4 py-3 text-sm font-medium outline-none transition-all focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/10" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold">{t('الاسم (عربي)', 'Name (Arabic)')}</label>
              <input value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })}
                className="w-full rounded-xl border border-border bg-white/50 px-4 py-3 text-sm font-medium outline-none transition-all focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/10" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold">{t('التصنيف', 'Category')}</label>
              <input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-border bg-white/50 px-4 py-3 text-sm font-medium outline-none transition-all focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/10" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold">{t('المستوى (1-5)', 'Proficiency (1-5)')}</label>
              <input type="number" min={1} max={5} value={form.proficiency} onChange={(e) => setForm({ ...form, proficiency: +e.target.value })}
                className="w-full rounded-xl border border-border bg-white/50 px-4 py-3 text-sm font-medium outline-none transition-all focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/10" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold">{t('ترتيب العرض', 'Display Order')}</label>
              <input type="number" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: +e.target.value })}
                className="w-full rounded-xl border border-border bg-white/50 px-4 py-3 text-sm font-medium outline-none transition-all focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/10" />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="rounded-xl bg-gradient-to-r from-primary to-secondary px-6 py-3 text-sm font-bold text-white shadow-lg shadow-primary/30 transition-all hover:scale-105 hover:shadow-xl hover:shadow-primary/40">
              {edit ? t('تحديث المهارة', 'Update Skill') : t('حفظ المهارة', 'Save Skill')}
            </button>
            <button type="button" onClick={resetForm} className="rounded-xl border-2 border-border bg-transparent px-6 py-3 text-sm font-bold text-text-muted transition-all hover:border-text-muted hover:text-text">
              {t('إلغاء', 'Cancel')}
            </button>
          </div>
        </form>
      )}

      <div className="glass-card overflow-x-auto rounded-3xl border border-border shadow-sm">
        <table className="w-full min-w-[500px] text-sm">
          <thead className="bg-surface-alt/50 backdrop-blur-sm">
            <tr>
              <th className="px-6 py-4 text-start font-semibold text-text-muted">{t('الاسم', 'Name')}</th>
              <th className="px-6 py-4 text-start font-semibold text-text-muted">{t('التصنيف', 'Category')}</th>
              <th className="px-6 py-4 text-start font-semibold text-text-muted">{t('المستوى', 'Proficiency')}</th>
              <th className="px-6 py-4 text-start font-semibold text-text-muted">{t('الترتيب', 'Order')}</th>
              <th className="px-6 py-4 text-start font-semibold text-text-muted">{t('إجراءات', 'Actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {skills.map((s) => (
              <tr key={s.id} className="group transition-colors hover:bg-primary-50/50">
                <td className="px-6 py-4 font-bold text-text">{s.name} <span className="ml-1 text-xs text-text-muted opacity-50">{s.name_ar}</span></td>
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
                  <div className="flex gap-2 opacity-70 transition-opacity group-hover:opacity-100">
                    <button onClick={() => handleEdit(s)} className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition-colors hover:bg-blue-600 hover:text-white" title={t('تعديل', 'Edit')}><Pencil size={14} /></button>
                    <button onClick={() => handleDelete(s.id)} className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 transition-colors hover:bg-red-600 hover:text-white" title={t('حذف', 'Delete')}><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {skills.length === 0 && (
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
