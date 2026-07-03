'use client'

import { useEffect, useState } from 'react'
import { blog as api } from '@/lib/api'
import type { BlogPost } from '@/lib/types'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { Plus, Pencil, Trash2, ExternalLink } from 'lucide-react'

export default function AdminBlogPage() {
  const { locale, t } = useLocale()
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)

  const load = () => api.list({ limit: '50' }).then((r) => setPosts(r.data)).catch(console.error).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const handleDelete = async (id: string) => {
    if (!confirm(t('حذف هذه المقالة؟', 'Delete this post?'))) return
    await api.remove(id)
    load()
  }

  return (
    <div className="animate-fade-in-up">
      {/* ===== HEADER ===== */}
      <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-purple-800 via-primary-dark to-primary p-8 text-white shadow-xl md:p-10">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 bg-center" />
        <div className="absolute -left-16 -top-16 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold">{t('إدارة المدونة', 'Manage Blog')}</h1>
            <p className="mt-2 text-white/80">{t('اكتب وشارك أفكارك مع العالم', 'Write and share your thoughts with the world')}</p>
          </div>
          <Link href="/admin/blog/new" className="group flex w-max items-center gap-2 rounded-xl bg-white/20 px-5 py-3 text-sm font-bold text-white backdrop-blur-md transition-all hover:bg-white hover:text-primary hover:shadow-lg">
            <Plus size={18} className="transition-transform group-hover:rotate-90" /> {t('مقال جديد', 'New Post')}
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
                <th className="px-6 py-4 text-start font-semibold text-text-muted">{t('العنوان', 'Title')}</th>
                <th className="px-6 py-4 text-start font-semibold text-text-muted">{t('الوسوم', 'Tags')}</th>
                <th className="px-6 py-4 text-start font-semibold text-text-muted">{t('الحالة', 'Status')}</th>
                <th className="px-6 py-4 text-start font-semibold text-text-muted">{t('التاريخ', 'Date')}</th>
                <th className="px-6 py-4 text-start font-semibold text-text-muted">{t('إجراءات', 'Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {posts.map((p) => (
                <tr key={p.id} className="group transition-colors hover:bg-primary-50/50">
                  <td className="px-6 py-4">
                    <div className="font-bold text-text">{locale === 'ar' && p.title_ar ? p.title_ar : p.title_en}</div>
                    <div className="mt-1 flex items-center gap-2 text-xs font-medium text-text-muted">
                      <span className="rounded bg-black/5 px-1.5 py-0.5">{p.slug}</span>
                      {locale === 'ar' && p.title_en && <span>{p.title_en}</span>}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {p.tags?.slice(0, 3).map((t) => (
                        <span key={t} className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary-dark">{t}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${p.published ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-yellow-100 text-yellow-700 border border-yellow-200'}`}>
                      <div className={`h-1.5 w-1.5 rounded-full ${p.published ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`} />
                      {p.published ? t('منشور', 'Published') : t('مسودة', 'Draft')}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-text-muted">
                    {p.published_at ? new Date(p.published_at).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2 opacity-70 transition-opacity group-hover:opacity-100">
                      <Link href={`/admin/blog/${p.slug}`} className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition-colors hover:bg-blue-600 hover:text-white" title={t('تعديل', 'Edit')}><Pencil size={14} /></Link>
                      <Link href={`/blog/${p.slug}`} target="_blank" className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition-colors hover:bg-gray-600 hover:text-white" title={t('عرض', 'View')}><ExternalLink size={14} /></Link>
                      <button onClick={() => handleDelete(p.id)} className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 transition-colors hover:bg-red-600 hover:text-white" title={t('حذف', 'Delete')}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {posts.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-text-muted">
                    {t('لا توجد مقالات حتى الآن', 'No posts yet')}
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
