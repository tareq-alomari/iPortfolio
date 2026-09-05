'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import { blog as api, resolveImage } from '@/lib/api'
import { formatDate } from '@/lib/format'
import type { BlogPost } from '@/lib/types'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { Plus, Pencil, Trash2, ExternalLink, Search, X, BookOpen, Eye, EyeOff } from 'lucide-react'
import { ConfirmModal, EmptyState } from '@/components/ui'

type StatusFilter = 'all' | 'published' | 'draft'

export default function AdminBlogPage() {
  const { locale, t } = useLocale()
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [query, setQuery] = useState('')
  const [total, setTotal] = useState(0)

  const load = useCallback(() => {
    setError('')
    return api.list({ limit: '100' })
      .then((r) => {
        setPosts(Array.isArray(r?.data) ? r.data : [])
        setTotal(r?.meta?.total ?? 0)
      })
      .catch((err: any) => setError(err.message || t('تعذر تحميل المقالات', 'Could not load posts')))
      .finally(() => setLoading(false))
  }, [t])
  useEffect(() => { load() }, [load])

  // NOTE: the API only supports ?published=true, so status filtering is
  // client-side over the full fetch. Honest and instant at this scale.
  const changeFilter = (f: StatusFilter) => {
    setStatusFilter(f)
    setQuery('')
  }

  const visible = useMemo(() => {
    const base = statusFilter === 'all' ? posts : posts.filter((p) => statusFilter === 'published' ? p.published : !p.published)
    const q = query.trim().toLowerCase()
    if (!q) return base
    return base.filter((p) =>
      [p.title_en, p.title_ar, p.slug, ...(p.tags || [])].some((f) => (f || '').toLowerCase().includes(q))
    )
  }, [posts, statusFilter, query])

  const handleTogglePublished = async (p: BlogPost) => {
    setPendingId(p.id)
    setError('')
    const next = !p.published
    setPosts((prev) => prev.map((x) => (x.id === p.id ? { ...x, published: next } : x)))
    try {
      await api.update(p.id, { published: next })
      await load()
    } catch (err: any) {
      setPosts((prev) => prev.map((x) => (x.id === p.id ? { ...x, published: p.published } : x)))
      setError(err.message || t('تعذر التحديث', 'Could not update'))
    } finally {
      setPendingId(null)
    }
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
      <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-purple-800 via-primary-dark to-primary p-8 text-white shadow-xl md:p-10">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 bg-center" />
        <div className="absolute -left-16 -top-16 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold">{t('إدارة المدونة', 'Manage Blog')}</h1>
            <p className="mt-2 text-white/80">{t('اكتب وشارك أفكارك مع العالم', 'Write and share your thoughts with the world')}{!loading && ` · ${total}`}</p>
          </div>
          <Link href="/admin/blog/new" className="group flex w-max items-center gap-2 rounded-xl bg-white/20 px-5 py-3 text-sm font-bold text-white backdrop-blur-md transition-all hover:bg-surface hover:text-primary hover:shadow-lg">
            <Plus size={18} className="transition-transform group-hover:rotate-90" /> {t('مقال جديد', 'New Post')}
          </Link>
        </div>
      </section>

      {error && (
        <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex gap-1.5" role="group" aria-label={t('تصفية حسب الحالة', 'Filter by status')}>
          {(['all', 'published', 'draft'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => changeFilter(f)}
              aria-pressed={statusFilter === f}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-primary ${
                statusFilter === f
                  ? 'bg-primary text-white shadow-md shadow-primary/20'
                  : 'border border-border bg-white text-text-muted hover:border-primary/50 hover:text-primary'
              }`}
            >
              {f === 'all' ? t('الكل', 'All') : f === 'published' ? t('منشور', 'Published') : t('مسودة', 'Draft')}
            </button>
          ))}
        </div>
        <div className="relative ms-auto w-full sm:w-64">
          <Search size={15} aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('بحث بالعنوان أو الوسوم...', 'Search title or tags...')}
            aria-label={t('بحث في المقالات', 'Search posts')}
            className="w-full rounded-lg border border-border bg-white py-2 pe-8 ps-9 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          {query && (
            <button onClick={() => setQuery('')} aria-label={t('مسح البحث', 'Clear search')}
              className="absolute end-2 top-1/2 -translate-y-1/2 rounded p-1 text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-primary">
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
      {loading ? (
        <div className="flex h-40 items-center justify-center" role="status" aria-label={t('جاري التحميل', 'Loading')}>
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/20 border-t-primary motion-reduce:animate-none" />
        </div>
      ) : (
        <div className="glass-card overflow-x-auto rounded-2xl border border-border shadow-sm">
          <table className="w-full min-w-[800px] text-sm">
            <thead className="bg-surface-alt/50 backdrop-blur-sm">
              <tr>
                <th scope="col" className="px-6 py-4 text-start font-semibold text-text-muted">{t('العنوان', 'Title')}</th>
                <th scope="col" className="px-6 py-4 text-start font-semibold text-text-muted">{t('الوسوم', 'Tags')}</th>
                <th scope="col" className="px-6 py-4 text-start font-semibold text-text-muted">{t('الحالة', 'Status')}</th>
                <th scope="col" className="px-6 py-4 text-start font-semibold text-text-muted">{t('التاريخ', 'Date')}</th>
                <th scope="col" className="px-6 py-4 text-start font-semibold text-text-muted">{t('إجراءات', 'Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visible.map((p) => {
                const cover = resolveImage(p.cover_image)
                const excerpt = locale === 'ar' ? (p.excerpt_ar || p.excerpt_en) : (p.excerpt_en || p.excerpt_ar)
                return (
                <tr key={p.id} className="group transition-colors hover:bg-primary-50/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-alt" aria-hidden="true">
                        {cover ? (
                          <Image unoptimized src={cover} alt="" width={128} height={96} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <BookOpen size={16} className="text-primary/30" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate font-bold text-text">{locale === 'ar' && p.title_ar ? p.title_ar : p.title_en}</div>
                        <div className="mt-1 flex items-center gap-2 text-xs font-medium text-text-muted">
                          <span className="rounded bg-black/5 px-1.5 py-0.5" dir="ltr">{p.slug}</span>
                          {locale === 'ar' && p.title_en && <span className="truncate">{p.title_en}</span>}
                        </div>
                        {excerpt && <p className="mt-1 truncate text-xs text-text-muted">{excerpt}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {p.tags?.slice(0, 3).map((tag, i) => (
                        <span key={`${tag}-${i}`} className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary-dark">{tag}</span>
                      ))}
                      {(p.tags?.length || 0) > 3 && (
                        <span className="rounded-full bg-surface-alt px-2.5 py-0.5 text-xs font-medium text-text-muted">+{p.tags!.length - 3}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${p.published ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-yellow-100 text-yellow-700 border border-yellow-200'}`}>
                      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${p.published ? 'bg-green-500' : 'bg-yellow-500 animate-pulse motion-reduce:animate-none'}`} />
                      {p.published ? t('منشور', 'Published') : t('مسودة', 'Draft')}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-text-muted">
                    {formatDate(p.published_at, locale) || '-'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2 opacity-70 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                      <button onClick={() => handleTogglePublished(p)} disabled={pendingId === p.id}
                        aria-pressed={!!p.published} aria-label={p.published ? t('إلغاء النشر', 'Unpublish') : t('نشر', 'Publish')}
                        title={p.published ? t('منشور — انقر لإلغاء النشر', 'Published — click to unpublish') : t('مسودة — انقر للنشر', 'Draft — click to publish')}
                        className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50 ${p.published ? 'bg-green-100 text-green-700 hover:bg-green-600 hover:text-white' : 'bg-surface-alt text-text-muted hover:bg-green-100 hover:text-green-700'}`}>
                        {p.published
                          ? <Eye size={14} aria-hidden="true" />
                          : <EyeOff size={14} aria-hidden="true" />}
                      </button>
                      <Link href={`/admin/blog/${p.slug}`} aria-label={t('تعديل', 'Edit')} className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition-colors hover:bg-blue-600 hover:text-white focus-visible:outline-2 focus-visible:outline-primary"><Pencil size={14} aria-hidden="true" /></Link>
                      <Link href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" aria-label={t('عرض', 'View')} className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-alt text-text-muted transition-colors hover:bg-gray-600 hover:text-white focus-visible:outline-2 focus-visible:outline-primary"><ExternalLink size={14} aria-hidden="true" /></Link>
                      <button onClick={() => setConfirmId(p.id)} aria-label={t('حذف', 'Delete')} className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 transition-colors hover:bg-red-600 hover:text-white focus-visible:outline-2 focus-visible:outline-primary"><Trash2 size={14} aria-hidden="true" /></button>
                    </div>
                  </td>
                </tr>
                )
              })}
              {visible.length === 0 && (statusFilter !== 'all' || query.trim() !== '') && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-text-muted">
                    <EmptyState
                      icon={<Search size={20} className="text-primary" />}
                      title={t('لا توجد نتائج مطابقة', 'No matching results')}
                      description={t('جرّب فلتراً أو بحثاً مختلفاً', 'Try a different filter or search')}
                      action={
                        <button onClick={() => { setStatusFilter('all'); setQuery('') }} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-dark">
                          {t('عرض الكل', 'View all')}
                        </button>
                      }
                    />
                  </td>
                </tr>
              )}
              {visible.length === 0 && statusFilter === 'all' && query.trim() === '' && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-text-muted">
                    <p className="mb-4">{t('لا توجد مقالات حتى الآن', 'No posts yet')}</p>
                    <Link href="/admin/blog/new" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-dark">
                      <Plus size={16} /> {t('إنشاء أول مقال', 'Create your first post')}
                    </Link>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmModal
        open={confirmId !== null}
        title={t('حذف هذه المقالة؟', 'Delete this post?')}
        description={t('سيتم حذف المقال نهائياً ولا يمكن التراجع.', 'The post will be permanently deleted and cannot be recovered.')}
        confirmLabel={t('حذف', 'Delete')}
        cancelLabel={t('إلغاء', 'Cancel')}
        busy={pendingId !== null}
        onConfirm={() => confirmId && handleDelete(confirmId)}
        onClose={() => setConfirmId(null)}
      />
    </div>
  )
}
