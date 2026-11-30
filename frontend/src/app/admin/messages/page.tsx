'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { messages as api, paginate } from '@/lib/api'
import { formatDate, formatDateTime } from '@/lib/format'
import type { Message } from '@/lib/types'
import { useLocale } from '@/context/LocaleContext'
import { Trash2, Mail, RefreshCw, Download, Inbox, MailOpen, MailCheck, CheckCheck, Search, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { ConfirmModal, EmptyState } from '@/components/ui'

const PER_PAGE = 8

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/api$/, '')

export default function AdminMessagesPage() {
  const { locale, t } = useLocale()
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [exporting, setExporting] = useState(false)
  const [selected, setSelected] = useState<Message | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [markingAll, setMarkingAll] = useState(false)
  const detailRef = useRef<HTMLDivElement>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return messages
    return messages.filter((m) =>
      [m.name, m.email, m.subject, m.message].some((f) => (f || '').toLowerCase().includes(q))
    )
  }, [messages, query])
  const { visible, totalPages, safePage } = paginate(filtered, page, PER_PAGE)

  useEffect(() => { setPage(1) }, [query])
  // Clamp: deleting/filtering can shrink the list below the current page
  useEffect(() => { if (page > totalPages) setPage(totalPages) }, [page, totalPages])
  // Selection can go stale when the list is filtered/searched.
  useEffect(() => {
    if (selected && !filtered.some((m) => m.id === selected.id)) setSelected(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, messages])

  // On small screens the detail pane sits below the list: bring it into view.
  const selectedId = selected?.id
  useEffect(() => {
    if (!selectedId) return
    if (window.innerWidth < 1024) {
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      detailRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    }
  }, [selectedId])

  const handleExportCsv = async () => {
    let token: string | null = null
    try { token = localStorage.getItem('token') } catch { token = null }
    setExporting(true)
    setError('')
    try {
      const res = await fetch(`${API}/api/messages/export/csv`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      if (!res.ok) throw new Error('Export failed')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `messages-${Date.now()}.csv`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (err: any) {
      setError(err.message || t('تعذر التصدير', 'Export failed'))
    } finally {
      setExporting(false)
    }
  }

  const load = useCallback(() => {
    setLoading(true)
    setError('')
    api.list()
      .then((m) => setMessages(Array.isArray(m) ? m : []))
      .catch((err: any) => setError(err.message || t('تعذر تحميل الرسائل', 'Could not load messages')))
      .finally(() => setLoading(false))
  }, [t])
  useEffect(() => { load() }, [load])

  const handleMarkRead = async (id: string) => {
    // Optimistic update: no full-list flash
    const prevList = messages
    const prevSelected = selected
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, is_read: true } : m)))
    setSelected((prev) => (prev?.id === id ? { ...prev, is_read: true } : prev))
    try {
      await api.markAsRead(id)
    } catch (err: any) {
      setError(err.message || t('تعذر التحديث', 'Could not update'))
      // Roll back both list and detail on failure.
      setMessages(prevList)
      setSelected(prevSelected)
    }
  }

  const handleToggleReplied = async (id: string, next: boolean) => {
    const prevList = messages
    const prevSelected = selected
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, replied: next } : m)))
    setSelected((prev) => (prev?.id === id ? { ...prev, replied: next } : prev))
    try {
      await api.markReplied(id, next)
    } catch (err: any) {
      setError(err.message || t('تعذر التحديث', 'Could not update'))
      setMessages(prevList)
      setSelected(prevSelected)
    }
  }

  const handleMarkAllRead = async () => {
    const ids = messages.filter((m) => !m.is_read).map((m) => m.id)
    if (ids.length === 0) return
    const prevList = messages
    const prevSelected = selected
    setMarkingAll(true)
    setError('')
    setMessages((prev) => prev.map((m) => ({ ...m, is_read: true })))
    setSelected((prev) => (prev ? { ...prev, is_read: true } : prev))
    try {
      await Promise.all(ids.map((id) => api.markAsRead(id)))
    } catch {
      setMessages(prevList)
      setSelected(prevSelected)
      setError(t('تعذر تعيين الكل كمقروء', 'Could not mark all as read'))
    } finally {
      setMarkingAll(false)
    }
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    setError('')
    try {
      await api.remove(id)
      setConfirmId(null)
      if (selected?.id === id) setSelected(null)
      setMessages((prev) => prev.filter((m) => m.id !== id))
    } catch (err: any) {
      setConfirmId(null)
      setError(err.message || t('تعذر الحذف', 'Could not delete'))
    } finally {
      setDeletingId(null)
    }
  }

  const unread = messages.filter((m) => !m.is_read).length

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('الرسائل', 'Messages')}</h1>
          <p className="text-sm text-text-muted">
            {unread > 0
              ? t(`${unread} رسالة غير مقروءة`, `${unread} unread message${unread !== 1 ? 's' : ''}`)
              : t('جميع الرسائل مقروءة', 'All messages read')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {unread > 0 && (
            <button onClick={handleMarkAllRead} disabled={markingAll || loading}
              className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50">
              <MailCheck size={14} aria-hidden="true" /> {markingAll ? t('جاري...', 'Working...') : t('تعيين الكل كمقروء', 'Mark all read')}
            </button>
          )}
          <button onClick={handleExportCsv} disabled={exporting}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50">
            <Download size={14} aria-hidden="true" /> {exporting ? t('جاري التصدير...', 'Exporting...') : t('تصدير CSV', 'Export CSV')}
          </button>
          <button onClick={load} disabled={loading}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50">
            <RefreshCw size={14} aria-hidden="true" className={loading ? 'animate-spin motion-reduce:animate-none' : ''} /> {t('تحديث', 'Refresh')}
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="mb-4">
        <div className="relative max-w-md">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('بحث في الرسائل...', 'Search messages...')}
            aria-label={t('بحث في الرسائل', 'Search messages')}
            className="w-full rounded-lg border border-border bg-surface py-2 pe-9 ps-9 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          {query && (
            <button onClick={() => setQuery('')} aria-label={t('مسح البحث', 'Clear search')}
              className="absolute end-2 top-1/2 -translate-y-1/2 rounded p-1 text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-primary">
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* List */}
        <div className="space-y-2">
          {loading ? (
            <div className="space-y-2" aria-hidden="true">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 animate-pulse rounded-lg bg-surface-alt dark:bg-white/10 motion-reduce:animate-none" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            error ? (
              <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
                <p className="text-sm text-text-muted">{t('تعذر تحميل الرسائل. تحقق من الاتصال ثم أعد المحاولة.', 'Could not load messages. Check your connection and retry.')}</p>
                <button onClick={load} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-primary">
                  {t('إعادة المحاولة', 'Retry')}
                </button>
              </div>
            ) : query ? (
              <EmptyState
                icon={<Search size={20} className="text-primary" />}
                title={t('لا توجد نتائج مطابقة', 'No matching results')}
                description={t('جرّب كلمات بحث مختلفة', 'Try different search terms')}
              />
            ) : (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary-50">
                  <Inbox size={20} className="text-primary" aria-hidden="true" />
                </div>
                <p className="text-sm text-text-muted">{t('لا توجد رسائل', 'No messages yet')}</p>
              </div>
            )
          ) : (
            <>
            {visible.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => { setSelected(m); if (!m.is_read) handleMarkRead(m.id) }}
                aria-current={selected?.id === m.id ? 'true' : undefined}
                className={`w-full rounded-lg border p-4 text-start transition-all hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-primary ${
                  !m.is_read
                    ? 'border-s-4 border-s-primary bg-primary-50/30'
                    : 'border-border bg-surface'
                } ${selected?.id === m.id ? 'border-primary shadow-md' : ''}`}
              >
                <span className="mb-1 flex items-center justify-between">
                  <span className="text-sm font-medium">{m.name}</span>
                  <span className="text-xs text-text-muted">{formatDate(m.created_at, locale) || '-'}</span>
                </span>
                <span className="block text-sm text-text-muted">{m.subject || `(${t('بدون موضوع', 'no subject')})`}</span>
                <span className="mt-1 line-clamp-2 block text-sm text-text-muted">{m.message}</span>
                <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
                  {!m.is_read && (
                    <span className="flex items-center gap-1 font-medium text-primary">
                      <Mail size={12} aria-hidden="true" /> {t('غير مقروءة', 'Unread')}
                    </span>
                  )}
                  {m.replied && (
                    <span className="flex items-center gap-1 font-medium text-green-600">
                      <CheckCheck size={12} aria-hidden="true" /> {t('تم الرد', 'Replied')}
                    </span>
                  )}
                  <span className="truncate" dir="ltr">{m.email}</span>
                </span>
              </button>
            ))}
            </>
          )}
          {totalPages > 1 && (
            <nav aria-label={t('ترقيم الصفحات', 'Pagination')} className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                aria-label={t('الصفحة السابقة', 'Previous page')}
                className="rounded-lg border border-border bg-surface p-1.5 transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {locale === 'ar' ? <ChevronRight size={16} aria-hidden="true" /> : <ChevronLeft size={16} aria-hidden="true" />}
              </button>
              <span className="text-xs font-medium text-text-muted" aria-live="polite">
                {locale === 'ar' ? `صفحة ${safePage} من ${totalPages}` : `Page ${safePage} of ${totalPages}`}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                aria-label={t('الصفحة التالية', 'Next page')}
                className="rounded-lg border border-border bg-surface p-1.5 transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {locale === 'ar' ? <ChevronLeft size={16} aria-hidden="true" /> : <ChevronRight size={16} aria-hidden="true" />}
              </button>
            </nav>
          )}
        </div>

        {/* Detail */}
        {selected ? (
          <div ref={detailRef} className="scroll-mt-20 rounded-xl border border-border bg-surface p-6">
            <div className="mb-4 flex items-start justify-between">
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-50 text-sm font-bold text-primary" aria-hidden="true">
                    {(selected.name || '?').charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold truncate">{selected.name}</h2>
                    <a href={`mailto:${selected.email}`} className="block truncate rounded text-sm text-text-muted transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary" dir="ltr">{selected.email}</a>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  onClick={() => handleToggleReplied(selected.id, !selected.replied)}
                  aria-pressed={!!selected.replied}
                  className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-primary ${selected.replied ? 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100' : 'border-border text-text hover:border-green-500 hover:text-green-600'}`}
                >
                  <CheckCheck size={14} aria-hidden="true" />
                  {selected.replied ? t('تم الرد', 'Replied') : t('تعيين كردود', 'Mark replied')}
                </button>
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject || 'رسالة من الموقع'}`)}`}
                  className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm text-text transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <Mail size={14} aria-hidden="true" />
                  {t('رد عبر الإيميل', 'Reply')}
                </a>
                <button onClick={() => setConfirmId(selected.id)} disabled={deletingId !== null} aria-label={t('حذف الرسالة', 'Delete message')}
                  className="shrink-0 rounded-lg p-2 text-text-muted transition-colors hover:bg-red-50 hover:text-red-500 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50">
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
            {selected.subject && (
              <p className="mb-2 text-sm font-semibold">{selected.subject}</p>
            )}
            <div className="mb-4 rounded-lg bg-surface-alt p-4">
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{selected.message}</p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
              <span>{t('تاريخ الاستلام:', 'Received:')} {formatDateTime(selected.created_at, locale) || '-'}</span>
              <span className="flex items-center gap-3">
                <span className={`flex items-center gap-1 ${selected.is_read ? 'text-green-600' : 'text-primary'}`}>
                  <MailOpen size={12} aria-hidden="true" />
                  {selected.is_read ? t('مقروءة', 'Read') : t('غير مقروءة', 'Unread')}
                </span>
                <span className={`flex items-center gap-1 ${selected.replied ? 'text-green-600' : 'text-amber-600'}`}>
                  <CheckCheck size={12} aria-hidden="true" />
                  {selected.replied ? t('تم الرد عليه', 'Replied') : t('بانتظار الرد', 'Awaiting reply')}
                </span>
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center rounded-xl border border-dashed border-border bg-surface-alt p-12">
            <div className="text-center">
              <Inbox size={32} className="mx-auto mb-3 text-text-muted" aria-hidden="true" />
              <p className="text-sm text-text-muted">{t('اختر رسالة للعرض', 'Select a message to view')}</p>
            </div>
          </div>
        )}
      </div>
      <ConfirmModal
        open={confirmId !== null}
        title={t('حذف هذه الرسالة؟', 'Delete this message?')}
        description={t('سيتم حذف الرسالة نهائياً ولا يمكن التراجع.', 'The message will be permanently deleted and cannot be recovered.')}
        confirmLabel={t('حذف', 'Delete')}
        cancelLabel={t('إلغاء', 'Cancel')}
        busy={deletingId !== null}
        onConfirm={() => confirmId && handleDelete(confirmId)}
        onClose={() => setConfirmId(null)}
      />
    </div>
  )
}
