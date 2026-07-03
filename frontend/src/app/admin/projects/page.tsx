'use client'

import { useEffect, useState } from 'react'
import { projects as api } from '@/lib/api'
import type { Project } from '@/lib/types'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { Plus, Pencil, Trash2, ExternalLink, ArrowUp, ArrowDown } from 'lucide-react'

export default function AdminProjectsPage() {
  const { locale, t } = useLocale()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  const load = () => api.list({ limit: '50' }).then((r) => setProjects(r.data)).catch(console.error).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const handleDelete = async (id: string) => {
    if (!confirm(t('حذف هذا المشروع؟', 'Delete this project?'))) return
    await api.remove(id)
    load()
  }

  const handleMove = async (idx: number, direction: 'up' | 'down') => {
    const arr = [...projects]
    const target = direction === 'up' ? idx - 1 : idx + 1
    if (target < 0 || target >= arr.length) return
    const temp = arr[target].display_order
    arr[target] = { ...arr[target], display_order: arr[idx].display_order }
    arr[idx] = { ...arr[idx], display_order: temp }
    const orders = arr.map((p) => ({ id: p.id, display_order: p.display_order }))
    try {
      await api.reorder(orders)
      load()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="animate-fade-in-up">
      {/* ===== HEADER ===== */}
      <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-primary-dark via-primary to-accent p-8 text-white shadow-xl md:p-10">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 bg-center" />
        <div className="absolute -left-16 -top-16 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold">{t('إدارة المشاريع', 'Manage Projects')}</h1>
            <p className="mt-2 text-white/80">{t('أضف وعدل مشاريعك بكل سهولة', 'Add and edit your projects easily')}</p>
          </div>
          <Link href="/admin/projects/new" className="group flex w-max items-center gap-2 rounded-xl bg-white/20 px-5 py-3 text-sm font-bold text-white backdrop-blur-md transition-all hover:bg-white hover:text-primary hover:shadow-lg">
            <Plus size={18} className="transition-transform group-hover:rotate-90" /> {t('مشروع جديد', 'New Project')}
          </Link>
        </div>
      </section>

      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
        </div>
      ) : (
        <div className="glass-card overflow-x-auto rounded-2xl border border-border shadow-sm">
          <table className="w-full min-w-[800px] text-sm">
            <thead className="bg-surface-alt/50 backdrop-blur-sm">
              <tr>
                <th className="px-6 py-4 text-start font-semibold text-text-muted">{t('المشروع', 'Project')}</th>
                <th className="px-6 py-4 text-start font-semibold text-text-muted">{t('التصنيف', 'Category')}</th>
                <th className="px-6 py-4 text-start font-semibold text-text-muted">{t('الحالة', 'Status')}</th>
                <th className="px-6 py-4 text-start font-semibold text-text-muted">{t('الترتيب', 'Order')}</th>
                <th className="px-6 py-4 text-start font-semibold text-text-muted">{t('إجراءات', 'Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {projects.sort((a, b) => a.display_order - b.display_order).map((p, idx) => (
                <tr key={p.id} className="group transition-colors hover:bg-primary-50/50">
                  <td className="px-6 py-4">
                    <div className="font-bold text-text">{locale === 'ar' && p.title_ar ? p.title_ar : p.title_en}</div>
                    <div className="mt-1 flex items-center gap-2 text-xs font-medium text-text-muted">
                      <span className="rounded bg-black/5 px-1.5 py-0.5">{p.slug}</span>
                      {locale === 'ar' && p.title_en && <span>{p.title_en}</span>}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium text-text-muted">{p.category}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${p.status === 'published' ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-yellow-100 text-yellow-700 border border-yellow-200'}`}>
                      <div className={`h-1.5 w-1.5 rounded-full ${p.status === 'published' ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`} />
                      {p.status === 'published' ? t('منشور', 'Published') : t('مسودة', 'Draft')}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-surface-alt font-bold text-text-muted shadow-inner">{p.display_order}</span>
                      <div className="flex flex-col gap-0.5">
                        <button onClick={() => handleMove(idx, 'up')} disabled={idx === 0}
                          className="rounded text-text-muted transition-colors hover:text-primary disabled:opacity-30 disabled:cursor-not-allowed"><ArrowUp size={14} /></button>
                        <button onClick={() => handleMove(idx, 'down')} disabled={idx === projects.length - 1}
                          className="rounded text-text-muted transition-colors hover:text-primary disabled:opacity-30 disabled:cursor-not-allowed"><ArrowDown size={14} /></button>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2 opacity-70 transition-opacity group-hover:opacity-100">
                      <Link href={`/admin/projects/${p.slug}`} className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition-colors hover:bg-blue-600 hover:text-white" title={t('تعديل', 'Edit')}><Pencil size={14} /></Link>
                      <Link href={`/projects/${p.slug}`} target="_blank" className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition-colors hover:bg-gray-600 hover:text-white" title={t('عرض', 'View')}><ExternalLink size={14} /></Link>
                      <button onClick={() => handleDelete(p.id)} className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 transition-colors hover:bg-red-600 hover:text-white" title={t('حذف', 'Delete')}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {projects.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-text-muted">
                    {t('لا توجد مشاريع حتى الآن', 'No projects yet')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
