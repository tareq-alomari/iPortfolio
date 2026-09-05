'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { contactLog as contactLogApi, paginate } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import { RefreshCw, Monitor, Search, X, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react'
import { ConfirmModal, EmptyState } from '@/components/ui'

const PER_PAGE = 10

/** Human-readable "Browser · OS" from a raw user-agent string (no deps). */
function prettyAgent(ua: string | null | undefined): string {
  if (!ua) return '-'
  const browser = /Edg\/[\d.]+/.test(ua) ? 'Edge'
    : /OPR\/|Opera/.test(ua) ? 'Opera'
    : /Chrome\/[\d.]+/.test(ua) ? 'Chrome'
    : /Firefox\/[\d.]+/.test(ua) ? 'Firefox'
    : /Version\/[\d.]+.*Safari/.test(ua) ? 'Safari'
    : /Mobile/.test(ua) ? 'Mobile browser'
    : 'Unknown browser'
  const os = /Windows/.test(ua) ? 'Windows'
    : /Android/.test(ua) ? 'Android'
    : /iPhone|iPad/.test(ua) ? 'iOS'
    : /Mac OS/.test(ua) ? 'macOS'
    : /Linux/.test(ua) ? 'Linux'
    : ''
  return os ? `${browser} · ${os}` : browser
}

export default function ContactLogPage() {
  const { locale, t } = useLocale()
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [confirmClear, setConfirmClear] = useState(false)
  const [clearing, setClearing] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return logs
    return logs.filter((l) =>
      [l.name, l.email, l.subject, l.ip_address].some((f) => String(f || '').toLowerCase().includes(q))
    )
  }, [logs, query])
  const { visible, totalPages, safePage } = paginate(filtered, page, PER_PAGE)

  useEffect(() => { setPage(1) }, [query])
  // Clamp: filtering can shrink the list below the current page
  useEffect(() => { if (page > totalPages) setPage(totalPages) }, [page, totalPages])

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await contactLogApi.list()
      setLogs(Array.isArray(data) ? data : [])
    } catch (err: any) {
      setError(err.message || t('تعذر تحميل السجل', 'Could not load the log'))
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => { load() }, [load])

  const handleClear = async () => {
    setClearing(true)
    setError('')
    setMsg('')
    try {
      const res = await contactLogApi.clear()
      setConfirmClear(false)
      setLogs([])
      setPage(1)
      setMsg(locale === 'ar'
        ? `تم مسح السجل (${res.deleted} سجلات).`
        : `Log cleared (${res.deleted} records).`)
    } catch (err: any) {
      setConfirmClear(false)
      setError(err.message || t('تعذر مسح السجل', 'Could not clear the log'))
    } finally {
      setClearing(false)
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('سجل النقرات', 'Contact Log')}</h1>
          <p className="text-sm text-text-muted">{t('سجل تفاعل الزوار مع قنوات التواصل', 'Visitor interaction with contact channels')}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} disabled={loading}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50">
            <RefreshCw size={14} aria-hidden="true" className={loading ? 'animate-spin motion-reduce:animate-none' : ''} /> {t('تحديث', 'Refresh')}
          </button>
          <button onClick={() => setConfirmClear(true)} disabled={loading || logs.length === 0}
            aria-label={t('مسح السجل بالكامل', 'Clear entire log')}
            className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-50">
            <Trash2 size={14} aria-hidden="true" /> {t('مسح', 'Clear')}
          </button>
        </div>
      </div>

      {msg && (
        <div role="status" className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {msg}
        </div>
      )}

      <div className="relative max-w-md">
        <Search size={16} aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-text-muted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('بحث بالاسم أو البريد أو IP...', 'Search by name, email, or IP...')}
          aria-label={t('بحث في السجل', 'Search the log')}
          className="w-full rounded-lg border border-border bg-surface py-2 pe-9 ps-9 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        {query && (
          <button onClick={() => setQuery('')} aria-label={t('مسح البحث', 'Clear search')}
            className="absolute end-2 top-1/2 -translate-y-1/2 rounded p-1 text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-primary">
            <X size={14} aria-hidden="true" />
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {t('تعذر تحميل السجل:', 'Could not load the log:')} {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[650px] text-sm">
          <thead className="bg-surface-alt text-start">
            <tr>
              <th scope="col" className="px-4 py-3 text-start font-medium">{t('التاريخ', 'Date')}</th>
              <th scope="col" className="px-4 py-3 text-start font-medium">{t('IP', 'IP')}</th>
              <th scope="col" className="px-4 py-3 text-start font-medium">{t('المتصفح', 'Browser')}</th>
              <th scope="col" className="px-4 py-3 text-start font-medium">{t('الاسم', 'Name')}</th>
              <th scope="col" className="px-4 py-3 text-start font-medium">{t('البريد', 'Email')}</th>
              <th scope="col" className="px-4 py-3 text-start font-medium">{t('الموضوع', 'Subject')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-12 text-center text-sm text-text-muted">{t('جاري التحميل...', 'Loading...')}</td></tr>
            ) : filtered.length === 0 && !error ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-sm text-text-muted">
                <EmptyState
                  icon={<Search size={20} className="text-primary" />}
                  title={query ? t('لا توجد نتائج مطابقة', 'No matching results') : t('لا يوجد سجل بعد', 'No logs yet')}
                />
              </td></tr>
            ) : (
              visible.map((log) => (
                <tr key={log.id} className="hover:bg-surface-alt">
                  <td className="px-4 py-3 text-xs whitespace-nowrap">{formatDateTime(log.created_at, locale) || '-'}</td>
                  <td className="px-4 py-3 font-mono text-xs" dir="ltr">{log.ip_address || '-'}</td>
                  <td className="px-4 py-3 text-xs max-w-[200px] truncate" title={log.user_agent || undefined}>{log.user_agent ? (
                    <span className="flex items-center gap-1"><Monitor size={12} aria-hidden="true" />{prettyAgent(log.user_agent)}</span>
                  ) : '-'}</td>
                  <td className="px-4 py-3">{log.name || '-'}</td>
                  <td className="px-4 py-3 text-xs" dir="ltr">{log.email || '-'}</td>
                  <td className="px-4 py-3 text-xs max-w-[150px] truncate">{log.subject || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-text-muted">
          {locale === 'ar'
            ? `عرض ${visible.length} من ${filtered.length}`
            : `Showing ${visible.length} of ${filtered.length}`}
        </p>
        {totalPages > 1 && (
          <nav aria-label={t('ترقيم الصفحات', 'Pagination')} className="flex items-center gap-3">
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
      <ConfirmModal
        open={confirmClear}
        title={t('مسح سجل النقرات بالكامل؟', 'Clear the entire contact log?')}
        description={t('سيتم حذف جميع السجلات نهائياً بما فيها عناوين IP. لا يمكن التراجع.', 'All records including IP addresses will be permanently deleted. This cannot be undone.')}
        confirmLabel={t('مسح الكل', 'Clear all')}
        cancelLabel={t('إلغاء', 'Cancel')}
        busy={clearing}
        onConfirm={handleClear}
        onClose={() => setConfirmClear(false)}
      />
    </div>
  )
}
