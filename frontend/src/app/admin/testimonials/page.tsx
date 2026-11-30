'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { testimonials as api } from '@/lib/api'
import { formatDate } from '@/lib/format'
import type { Testimonial } from '@/lib/types'
import { MessageSquare, Check, X, Trash2, Star, RefreshCw, ChevronDown, Pencil, Search, ExternalLink } from 'lucide-react'
import { ConfirmModal, EmptyState } from '@/components/ui'

type StatusFilter = 'all' | 'pending' | 'approved' | 'rejected'

const statusLabel = (s: string, t: (ar: string, en: string) => string) =>
  s === 'approved' ? t('معتمدة', 'Approved') : s === 'rejected' ? t('مرفوضة', 'Rejected') : t('قيد المراجعة', 'Pending')

export default function AdminTestimonials() {
  const { locale, t } = useLocale()
  const [items, setItems] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<StatusFilter>('all')
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [editing, setEditing] = useState<Testimonial | null>(null)
  const [editForm, setEditForm] = useState({ name: '', position: '', content: '', rating: 5 })
  const [editSaving, setEditSaving] = useState(false)
  const [editError, setEditError] = useState('')

  const loadData = useCallback(() => {
    setLoading(true)
    setError('')
    api.listAdmin()
      .then(res => setItems(Array.isArray(res?.data) ? res.data : []))
      .catch((err: any) => setError(err.message || t('تعذر تحميل التقييمات', 'Could not load testimonials')))
      .finally(() => setLoading(false))
  }, [t])

  useEffect(() => {
    loadData()
  }, [loadData])

  const updateStatus = async (id: string, status: 'pending' | 'approved' | 'rejected') => {
    setPendingId(id)
    setError('')
    try {
      const res = await api.updateStatus(id, status)
      setItems((prev) => prev.map((it) => it.id === id ? res.data : it))
    } catch (err: any) {
      setError(err.message || t('تعذر التحديث', 'Could not update'))
    } finally {
      setPendingId(null)
    }
  }

  const deleteItem = async (id: string) => {
    setPendingId(id)
    setError('')
    try {
      await api.remove(id)
      setConfirmId(null)
      setItems((prev) => prev.filter((it) => it.id !== id))
    } catch (err: any) {
      setConfirmId(null)
      setError(err.message || t('تعذر الحذف', 'Could not delete'))
    } finally {
      setPendingId(null)
    }
  }

  const counts = {
    all: items.length,
    pending: items.filter((i) => i.status === 'pending').length,
    approved: items.filter((i) => i.status === 'approved').length,
    rejected: items.filter((i) => i.status === 'rejected').length,
  }
  const visible = useMemo(() => {
    const scoped = filter === 'all' ? items : items.filter((i) => i.status === filter)
    const q = query.trim().toLowerCase()
    if (!q) return scoped
    return scoped.filter((i) =>
      [i.name, i.position, i.content].some((f) => (f || '').toLowerCase().includes(q))
    )
  }, [items, filter, query])

  useEffect(() => {
    if (!editing) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !editSaving) setEditing(null) }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [editing, editSaving])

  const openEdit = (item: Testimonial) => {
    setEditError('')
    setEditing(item)
    setEditForm({
      name: item.name || '',
      position: item.position || '',
      content: item.content || '',
      rating: Math.min(5, Math.max(1, item.rating || 5)),
    })
  }

  const handleEditSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    const name = editForm.name.trim()
    const content = editForm.content.trim()
    if (name.length < 2) {
      setEditError(t('الاسم قصير جداً (حرفان على الأقل)', 'Name is too short (at least 2 characters)'))
      return
    }
    if (content.length < 10) {
      setEditError(t('المحتوى قصير جداً (10 أحرف على الأقل)', 'Content is too short (at least 10 characters)'))
      return
    }
    setEditSaving(true)
    setEditError('')
    setError('')
    try {
      const res = await api.update(editing.id, {
        name,
        position: editForm.position.trim(),
        content,
        rating: editForm.rating,
      })
      setItems((prev) => prev.map((it) => (it.id === editing.id ? res.data : it)))
      setEditing(null)
    } catch (err: any) {
      setEditError(err.message || t('تعذر الحفظ', 'Could not save'))
    } finally {
      setEditSaving(false)
    }
  }
  const filters: { id: StatusFilter; label: string }[] = [
    { id: 'all', label: t('الكل', 'All') },
    { id: 'pending', label: t('قيد المراجعة', 'Pending') },
    { id: 'approved', label: t('معتمدة', 'Approved') },
    { id: 'rejected', label: t('مرفوضة', 'Rejected') },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t('إدارة التقييمات', 'Manage Testimonials')}</h1>
          <p className="mt-1 text-sm text-text-muted">{t('الموافقة والرفض على آراء العملاء', 'Approve and reject client reviews')}</p>
        </div>
        <div className="flex items-center gap-2">
          <a href="/#testimonials" target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-semibold text-text-muted transition-all hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">
            <ExternalLink size={16} aria-hidden="true" />
            {t('معاينة بالموقع', 'View on site')}
          </a>
          <button onClick={loadData} className="flex items-center gap-2 rounded-xl bg-surface-alt px-4 py-2 text-sm font-semibold transition-all hover:bg-surface focus-visible:outline-2 focus-visible:outline-primary">
            <RefreshCw size={16} aria-hidden="true" className={loading ? 'animate-spin motion-reduce:animate-none' : ''} />
            {t('تحديث', 'Refresh')}
          </button>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search size={16} aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-text-muted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('بحث بالاسم أو المحتوى...', 'Search name or content...')}
          aria-label={t('بحث في التقييمات', 'Search testimonials')}
          className="w-full rounded-lg border border-border bg-white py-2 pe-9 ps-9 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        {query && (
          <button onClick={() => setQuery('')} aria-label={t('مسح البحث', 'Clear search')}
            className="absolute end-2 top-1/2 -translate-y-1/2 rounded p-1 text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-primary">
            <X size={14} aria-hidden="true" />
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2" role="group" aria-label={t('تصفية حسب الحالة', 'Filter by status')}>
        {filters.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            aria-pressed={filter === f.id}
            className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-primary ${
              filter === f.id
                ? 'bg-primary text-white shadow-md shadow-primary/20'
                : 'border border-border bg-surface text-text-muted hover:border-primary/50 hover:text-primary'
            }`}
          >
            {f.label} <span className="opacity-70">({counts[f.id]})</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
          {[1, 2, 3].map((i) => <div key={i} className="h-56 animate-pulse rounded-2xl bg-surface-alt motion-reduce:animate-none" />)}
        </div>
      ) : (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => {
          const isOpen = expanded === item.id
          const busy = pendingId === item.id
          return (
          <div key={item.id} className="relative overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-sm transition-all hover:shadow-md flex flex-col">
            <div className={`absolute start-0 top-0 h-1 w-full ${item.status === 'approved' ? 'bg-success' : item.status === 'rejected' ? 'bg-danger' : 'bg-warning'}`} aria-hidden="true" />

            <div className="mb-4 flex items-start justify-between">
              <div className="min-w-0">
                <h3 className="truncate font-bold text-text">{item.name}</h3>
                {item.position && <p className="truncate text-xs text-text-muted">{item.position}</p>}
                <p className="mt-1 text-[11px] text-text-muted">{formatDate(item.created_at, locale)}</p>
              </div>
              <div className="flex gap-1 text-warning" role="img" aria-label={t(`التقييم ${item.rating ?? 0} من 5`, `Rated ${item.rating ?? 0} out of 5`)}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={14} aria-hidden="true" fill={i < item.rating ? 'currentColor' : 'none'} className={i < item.rating ? '' : 'text-gray-300'} />
                ))}
              </div>
            </div>

            <div className="mb-4 flex-1">
              <p className={`text-sm italic text-text-muted ${isOpen ? '' : 'line-clamp-4'}`}>"{item.content || ''}"</p>
              {(item.content || '').length > 220 && (
                <button onClick={() => setExpanded(isOpen ? null : item.id)} className="mt-2 inline-flex items-center gap-1 rounded text-xs font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary">
                  {isOpen ? t('عرض أقل', 'Show less') : t('عرض المزيد', 'Show more')}
                  <ChevronDown size={12} aria-hidden="true" className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-border pt-4 mt-auto">
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                item.status === 'approved' ? 'bg-success/10 text-success' :
                item.status === 'rejected' ? 'bg-danger/10 text-danger' :
                'bg-warning/10 text-warning-dark'
              }`}>
                {statusLabel(item.status, t)}
              </span>

              <div className="flex gap-2">
                {item.status !== 'approved' && (
                  <button onClick={() => updateStatus(item.id, 'approved')} disabled={busy} aria-label={t('قبول', 'Approve')} className="rounded-lg p-2 text-success hover:bg-success/10 transition-colors focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50">
                    <Check size={16} aria-hidden="true" />
                  </button>
                )}
                {item.status !== 'rejected' && (
                  <button onClick={() => updateStatus(item.id, 'rejected')} disabled={busy} aria-label={t('رفض', 'Reject')} className="rounded-lg p-2 text-warning hover:bg-warning/10 transition-colors focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50">
                    <X size={16} aria-hidden="true" />
                  </button>
                )}
                <button onClick={() => openEdit(item)} disabled={busy} aria-label={t('تعديل', 'Edit')} className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 transition-colors focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50">
                  <Pencil size={16} aria-hidden="true" />
                </button>
                <button onClick={() => setConfirmId(item.id)} disabled={busy} aria-label={t('حذف', 'Delete')} className="rounded-lg p-2 text-danger hover:bg-danger/10 transition-colors focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50">
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
          )
        })}
        {visible.length === 0 && error && !query && filter === 'all' ? (
          <div className="col-span-full flex flex-col items-center justify-center gap-3 py-12 text-center">
            <p className="text-sm text-text-muted">{t('تعذر تحميل التقييمات. تحقق من الاتصال ثم أعد المحاولة.', 'Could not load testimonials. Check your connection and retry.')}</p>
            <button onClick={loadData} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-primary">
              {t('إعادة المحاولة', 'Retry')}
            </button>
          </div>
        ) : visible.length === 0 && (
          <div className="col-span-full py-6 text-center text-text-muted">
            <EmptyState
              icon={<MessageSquare size={20} className="text-primary" />}
              title={query ? t('لا توجد نتائج مطابقة', 'No matching results') : filter === 'all' ? t('لا توجد تقييمات حالياً', 'No testimonials yet') : t('لا توجد تقييمات بهذه الحالة', 'No testimonials with this status')}
            />
          </div>
        )}
      </div>
      )}
      {editing && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => { if (e.target === e.currentTarget && !editSaving) setEditing(null) }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t('تعديل التقييم', 'Edit testimonial')}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-white p-6 shadow-2xl animate-scale-in motion-reduce:animate-none"
          >
            <h2 className="mb-4 text-lg font-bold">{t('تعديل التقييم', 'Edit testimonial')}</h2>
            <form onSubmit={handleEditSave} className="space-y-4 text-start">
              <div>
                <label htmlFor="tm-edit-name" className="mb-1 block text-sm font-semibold">{t('الاسم', 'Name')}</label>
                <input
                  id="tm-edit-name"
                  required minLength={2} maxLength={100}
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full rounded-xl border border-border px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label htmlFor="tm-edit-position" className="mb-1 block text-sm font-semibold">{t('المنصب (اختياري)', 'Position (optional)')}</label>
                <input
                  id="tm-edit-position"
                  maxLength={150}
                  value={editForm.position}
                  onChange={(e) => setEditForm({ ...editForm, position: e.target.value })}
                  className="w-full rounded-xl border border-border px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label htmlFor="tm-edit-content" className="mb-1 block text-sm font-semibold">{t('المحتوى', 'Content')}</label>
                <textarea
                  id="tm-edit-content"
                  required rows={4} minLength={10} maxLength={1000}
                  value={editForm.content}
                  onChange={(e) => setEditForm({ ...editForm, content: e.target.value })}
                  className="w-full resize-none rounded-xl border border-border px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <span id="tm-edit-rating-label" className="mb-1 block text-sm font-semibold">{t('التقييم', 'Rating')}</span>
                <div className="flex gap-1" role="radiogroup" aria-labelledby="tm-edit-rating-label">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      role="radio"
                      aria-checked={editForm.rating === star}
                      aria-label={t(`تقييم ${star} من 5`, `Rate ${star} out of 5`)}
                      onClick={() => setEditForm({ ...editForm, rating: star })}
                      className="rounded p-1 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-primary motion-reduce:transition-none"
                    >
                      <Star
                        size={28}
                        aria-hidden="true"
                        className={star <= editForm.rating ? 'fill-amber-400 text-amber-400' : 'fill-transparent text-gray-300'}
                      />
                    </button>
                  ))}
                </div>
              </div>
              {editError && (
                <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600">
                  {editError}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  disabled={editSaving}
                  className="rounded-xl border border-border px-4 py-2 text-sm font-medium transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50"
                >
                  {t('إلغاء', 'Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={editSaving}
                  className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {editSaving ? t('جاري الحفظ...', 'Saving...') : t('حفظ', 'Save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmModal
        open={confirmId !== null}
        title={t('هل أنت متأكد من الحذف؟', 'Are you sure you want to delete?')}
        description={t('سيتم حذف التقييم نهائياً ولا يمكن التراجع.', 'The testimonial will be permanently deleted and cannot be recovered.')}
        confirmLabel={t('حذف', 'Delete')}
        cancelLabel={t('إلغاء', 'Cancel')}
        busy={pendingId !== null}
        onConfirm={() => confirmId && deleteItem(confirmId)}
        onClose={() => setConfirmId(null)}
      />
    </div>
  )
}
