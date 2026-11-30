'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import { projects as api, resolveImage, categoryLabel } from '@/lib/api'
import type { Project } from '@/lib/types'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { Plus, Pencil, Trash2, ExternalLink, ArrowUp, ArrowDown, Search, X, Star, Sparkles } from 'lucide-react'
import { ConfirmModal, EmptyState } from '@/components/ui'

type StatusFilter = 'all' | 'published' | 'draft'

export default function AdminProjectsPage() {
  const { locale, t } = useLocale()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [query, setQuery] = useState('')
  const [total, setTotal] = useState(0)

  // Single sorted copy: render AND move operate on the same order.
  const sorted = [...projects].sort((a, b) => a.display_order - b.display_order)

  const load = useCallback((status: StatusFilter = statusFilter) => {
    setLoading(true)
    setError('')
    const params: Record<string, string> = { limit: '100' }
    if (status !== 'all') params.status = status
    return api.list(params)
      .then((r) => {
        setProjects(Array.isArray(r?.data) ? r.data : [])
        setTotal(r?.meta?.total ?? 0)
      })
      .catch((err: any) => setError(err.message || t('تعذر تحميل المشاريع', 'Could not load projects')))
      .finally(() => setLoading(false))
  }, [t, statusFilter])
  useEffect(() => { load() }, [load])

  const changeFilter = (f: StatusFilter) => {
    setStatusFilter(f)
    setQuery('')
  }

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return sorted
    return sorted.filter((p) =>
      [p.title_en, p.title_ar, p.slug, ...(p.tech_stack || [])].some((f) => (f || '').toLowerCase().includes(q))
    )
  }, [sorted, query])

  // Reordering swaps global display_order, so it is only meaningful on the
  // unfiltered, unsearched full list.
  const reorderLocked = statusFilter !== 'all' || query.trim() !== ''

  const handleToggleFeatured = async (p: Project) => {
    setPendingId(p.id)
    setError('')
    const next = !p.featured
    // Optimistic update for instant feedback.
    setProjects((prev) => prev.map((x) => (x.id === p.id ? { ...x, featured: next } : x)))
    try {
      await api.update(p.id, { featured: next })
    } catch (err: any) {
      setProjects((prev) => prev.map((x) => (x.id === p.id ? { ...x, featured: p.featured } : x)))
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

  const handleMove = async (id: string, direction: 'up' | 'down') => {
    // Resolve by id (not render index) so filtering can never move the wrong row.
    const arr = [...sorted]
    const idx = arr.findIndex((x) => x.id === id)
    if (idx === -1) return
    const target = direction === 'up' ? idx - 1 : idx + 1
    if (target < 0 || target >= arr.length) return
    const temp = arr[target].display_order
    arr[target] = { ...arr[target], display_order: arr[idx].display_order }
    arr[idx] = { ...arr[idx], display_order: temp }
    const movedId = arr[idx].id
    setPendingId(movedId)
    setError('')
    const orders = arr.map((p) => ({ id: p.id, display_order: p.display_order }))
    try {
      await api.reorder(orders)
      await load()
    } catch (err: any) {
      setError(err.message || t('تعذر إعادة الترتيب', 'Could not reorder'))
    } finally {
      setPendingId(null)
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
            <p className="mt-2 text-white/80">{t('أضف وعدل مشاريعك بكل سهولة', 'Add and edit your projects easily')}{!loading && ` · ${total}`}</p>
          </div>
          <Link href="/admin/projects/new" className="group flex w-max items-center gap-2 rounded-xl bg-white/20 px-5 py-3 text-sm font-bold text-white backdrop-blur-md transition-all hover:bg-surface hover:text-primary hover:shadow-lg">
            <Plus size={18} className="transition-transform group-hover:rotate-90" /> {t('مشروع جديد', 'New Project')}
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
                  : 'border border-border bg-surface text-text-muted hover:border-primary/50 hover:text-primary'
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
            placeholder={t('بحث بالعنوان أو الرابط...', 'Search title or slug...')}
            aria-label={t('بحث في المشاريع', 'Search projects')}
            className="w-full rounded-lg border border-border bg-surface py-2 pe-8 ps-9 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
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
                <th scope="col" className="px-6 py-4 text-start font-semibold text-text-muted">{t('المشروع', 'Project')}</th>
                <th scope="col" className="px-6 py-4 text-start font-semibold text-text-muted">{t('التصنيف', 'Category')}</th>
                <th scope="col" className="px-6 py-4 text-start font-semibold text-text-muted">{t('الحالة', 'Status')}</th>
                <th scope="col" className="px-6 py-4 text-start font-semibold text-text-muted">{t('الترتيب', 'Order')}</th>
                <th scope="col" className="px-6 py-4 text-start font-semibold text-text-muted">{t('إجراءات', 'Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visible.map((p) => {
                const cover = resolveImage(p.cover_image)
                return (
                <tr key={p.id} className="group transition-colors hover:bg-primary-50/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-alt" aria-hidden="true">
                        {cover ? (
                          <Image unoptimized src={cover} alt="" width={128} height={96} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <Sparkles size={16} className="text-primary/30" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate font-bold text-text">{locale === 'ar' && p.title_ar ? p.title_ar : p.title_en}</div>
                        <div className="mt-1 flex items-center gap-2 text-xs font-medium text-text-muted">
                          <span className="rounded bg-black/5 px-1.5 py-0.5" dir="ltr">{p.slug}</span>
                          {locale === 'ar' && p.title_en && <span className="truncate">{p.title_en}</span>}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium text-text-muted">{categoryLabel(p.category, locale)}</td>
                  <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${p.status === 'published' ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-yellow-100 text-yellow-700 border border-yellow-200'}`}>
                        <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${p.status === 'published' ? 'bg-green-500' : 'bg-yellow-500 animate-pulse motion-reduce:animate-none'}`} />
                      {p.status === 'published' ? t('منشور', 'Published') : t('مسودة', 'Draft')}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-surface-alt font-bold text-text-muted shadow-inner">{p.display_order}</span>
                      <div className="flex flex-col gap-0.5">
                        <button onClick={() => handleMove(p.id, 'up')} disabled={reorderLocked || pendingId !== null}
                          aria-label={t('نقل لأعلى', 'Move up')}
                          title={reorderLocked ? t('الترتيب متاح في عرض الكل فقط', 'Reordering is only available in the unfiltered view') : undefined}
                          className="rounded p-0.5 text-text-muted transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-30"><ArrowUp size={14} aria-hidden="true" /></button>
                        <button onClick={() => handleMove(p.id, 'down')} disabled={reorderLocked || pendingId !== null}
                          aria-label={t('نقل لأسفل', 'Move down')}
                          title={reorderLocked ? t('الترتيب متاح في عرض الكل فقط', 'Reordering is only available in the unfiltered view') : undefined}
                          className="rounded p-0.5 text-text-muted transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-30"><ArrowDown size={14} aria-hidden="true" /></button>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2 opacity-70 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                      <button onClick={() => handleToggleFeatured(p)} disabled={pendingId === p.id}
                        aria-pressed={!!p.featured} aria-label={p.featured ? t('إزالة من المميزة', 'Remove from featured') : t('إضافة للمميزة', 'Mark as featured')}
                        title={p.featured ? t('مميز — انقر للإزالة', 'Featured — click to remove') : t('إضافة للمميزة', 'Mark as featured')}
                        className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50 ${p.featured ? 'bg-amber-100 text-amber-600 hover:bg-amber-500 hover:text-white' : 'bg-surface-alt text-text-muted hover:bg-amber-100 hover:text-amber-600'}`}>
                        <Star size={14} aria-hidden="true" fill={p.featured ? 'currentColor' : 'none'} />
                      </button>
                      <Link href={`/admin/projects/${p.slug}`} aria-label={t('تعديل', 'Edit')} className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition-colors hover:bg-blue-600 hover:text-white focus-visible:outline-2 focus-visible:outline-primary"><Pencil size={14} aria-hidden="true" /></Link>
                      <Link href={`/projects/${p.slug}`} target="_blank" rel="noopener noreferrer" aria-label={t('عرض', 'View')} className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-alt text-text-muted transition-colors hover:bg-gray-600 hover:text-white focus-visible:outline-2 focus-visible:outline-primary"><ExternalLink size={14} aria-hidden="true" /></Link>
                      <button onClick={() => setConfirmId(p.id)} aria-label={t('حذف', 'Delete')} className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 transition-colors hover:bg-red-600 hover:text-white focus-visible:outline-2 focus-visible:outline-primary"><Trash2 size={14} aria-hidden="true" /></button>
                    </div>
                  </td>
                </tr>
                )
              })}
              {visible.length === 0 && (statusFilter !== 'all' || query.trim() !== '') && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-text-muted">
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
                    <p className="mb-4">{t('لا توجد مشاريع حتى الآن', 'No projects yet')}</p>
                    <Link href="/admin/projects/new" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                      <Plus size={16} aria-hidden="true" /> {t('إنشاء أول مشروع', 'Create your first project')}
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
        title={t('حذف هذا المشروع؟', 'Delete this project?')}
        description={t('سيتم حذف المشروع نهائياً ولا يمكن التراجع.', 'The project will be permanently deleted and cannot be recovered.')}
        confirmLabel={t('حذف', 'Delete')}
        cancelLabel={t('إلغاء', 'Cancel')}
        busy={pendingId !== null}
        onConfirm={() => confirmId && handleDelete(confirmId)}
        onClose={() => setConfirmId(null)}
      />
    </div>
  )
}