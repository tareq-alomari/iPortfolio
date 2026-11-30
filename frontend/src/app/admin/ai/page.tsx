'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { chat as api, paginate } from '@/lib/api'
import { Bot, User, MessageCircle, RefreshCw, Mail, Phone, Search, X, ChevronLeft, ChevronRight, Copy, Check } from 'lucide-react'
import { EmptyState } from '@/components/ui'

const PER_PAGE = 8
const POLL_MS = 20000

type StatusFilter = 'all' | 'active' | 'lead' | 'closed'

const parseWhen = (value: string | undefined): Date | null => {
  if (!value) return null
  const normalized = value.includes('T') ? value : value.replace(' ', 'T')
  const d = new Date(normalized)
  return Number.isNaN(d.getTime()) ? null : d
}

const formatWhen = (value: string | undefined, locale: 'ar' | 'en') => {
  const d = parseWhen(value)
  if (!d) return value || ''
  const loc = locale === 'ar' ? 'ar-SA' : 'en-US'
  return `${d.toLocaleDateString(loc, { month: 'short', day: 'numeric' })} ${d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' })}`
}

const formatTime = (value: string | undefined, locale: 'ar' | 'en') => {
  const d = parseWhen(value)
  if (!d) return ''
  return d.toLocaleTimeString(locale === 'ar' ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit' })
}

export default function AdminAIPage() {
  const { t, locale } = useLocale()
  const [sessions, setSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [sessionData, setSessionData] = useState<any>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [stale, setStale] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const requestId = useRef(0)
  const copyTimer = useRef<number | null>(null)

  useEffect(() => () => { if (copyTimer.current) window.clearTimeout(copyTimer.current) }, [])

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Clipboard API unavailable (permissions/insecure context): select-free fallback
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
    setCopied(text)
    if (copyTimer.current) window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopied(null), 2000)
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return sessions
    return sessions.filter((s) =>
      [s.lead_email, s.lead_phone, s.status, s.id].some((f) => String(f || '').toLowerCase().includes(q))
    )
  }, [sessions, query])
  const { visible, totalPages, safePage } = paginate(filtered, page, PER_PAGE)

  useEffect(() => { setPage(1) }, [query])
  // Clamp: filtering can shrink the list below the current page
  useEffect(() => { if (page > totalPages) setPage(totalPages) }, [page, totalPages])
  // Selection can go stale when the list is filtered/searched.
  useEffect(() => {
    if (selectedId && !sessions.some((s) => s.id === selectedId)) setSelectedId(null)
  }, [sessions, selectedId])

  // Silent refresh updates data without skeleton flashes; failures only mark stale.
  const loadSessions = useCallback((silent = false) => {
    if (!silent) {
      setLoading(true)
      setError('')
    }
    const params = statusFilter === 'all' ? undefined : { status: statusFilter }
    api.getAdminSessions(params)
      .then(r => {
        setSessions(Array.isArray(r?.data) ? r.data : [])
        setStale(false)
      })
      .catch((err: any) => {
        if (silent) setStale(true)
        else setError(err.message || t('تعذر تحميل المحادثات', 'Could not load chats'))
      })
      .finally(() => { if (!silent) setLoading(false) })
  }, [t, statusFilter])

  useEffect(() => {
    setPage(1)
    loadSessions()
  }, [loadSessions])

  // Gentle polling for new chats: visible tab only, never touches the open detail.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') loadSessions(true)
    }, POLL_MS)
    return () => window.clearInterval(id)
  }, [loadSessions])

  useEffect(() => {
    if (!selectedId) {
      setSessionData(null)
      setDetailLoading(false)
      return
    }
    const id = ++requestId.current
    setDetailLoading(true)
    setSessionData(null)
    api.getAdminSessionMessages(selectedId)
      .then(r => { if (requestId.current === id) setSessionData(r.data) })
      .catch((err: any) => { if (requestId.current === id) setError(err.message || t('تعذر تحميل الرسائل', 'Could not load messages')) })
      .finally(() => { if (requestId.current === id) setDetailLoading(false) })
  }, [selectedId, t])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t('المساعد الذكي (AI)', 'AI Assistant')}</h1>
          <p className="mt-1 text-sm text-text-muted">{t('مراقبة محادثات الزوار وعملاء المشاريع المحتملين', 'Monitor visitor chats and potential project leads')}</p>
        </div>
        <button onClick={() => loadSessions()} disabled={loading} className="flex items-center gap-2 rounded-xl bg-surface-alt px-4 py-2 text-sm font-semibold transition-all hover:bg-surface focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50">
          <RefreshCw size={16} aria-hidden="true" className={loading ? 'animate-spin motion-reduce:animate-none' : ''} />
          {t('تحديث', 'Refresh')}
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Sessions List */}
        <div className="rounded-2xl border border-border bg-surface shadow-sm flex flex-col h-[60vh] min-h-[400px] lg:h-[600px]">
          <div className="border-b border-border p-4 bg-surface-alt font-bold text-text">
            <div className="mb-3 flex items-center justify-between">
              <span>{t('المحادثات الأخيرة', 'Recent Chats')} <span className="text-sm font-normal text-text-muted">({filtered.length})</span></span>
              {stale && (
                <span className="text-[11px] font-normal text-amber-600" role="status">
                  {t('قد تكون البيانات قديمة', 'Data may be stale')}
                </span>
              )}
            </div>
            <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label={t('تصفية حسب الحالة', 'Filter by status')}>
              {(['all', 'active', 'lead', 'closed'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setStatusFilter(f)}
                  aria-pressed={statusFilter === f}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
                    statusFilter === f
                      ? 'bg-primary text-white'
                      : 'border border-border bg-surface text-text-muted hover:border-primary/50 hover:text-primary'
                  }`}
                >
                  {f === 'all' ? t('الكل', 'All') : f === 'active' ? t('نشطة', 'Active') : f === 'lead' ? t('عملاء', 'Leads') : t('مغلقة', 'Closed')}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search size={14} aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('بحث بالبريد أو الهاتف...', 'Search by email or phone...')}
                aria-label={t('بحث في المحادثات', 'Search chats')}
                className="w-full rounded-lg border border-border bg-surface py-1.5 pe-8 ps-8 text-xs outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              {query && (
                <button onClick={() => setQuery('')} aria-label={t('مسح البحث', 'Clear search')}
                  className="absolute end-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-text-muted hover:text-text focus-visible:outline-2 focus-visible:outline-primary">
                  <X size={12} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {loading ? (
              <div className="space-y-2 p-1" aria-hidden="true">
                {[1, 2, 3].map((i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-surface-alt motion-reduce:animate-none" />)}
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={<MessageCircle size={20} className="text-primary" />}
                title={query ? t('لا توجد نتائج مطابقة', 'No matching results') : t('لا توجد محادثات', 'No chats')}
              />
            ) : (
            visible.map((s, i) => (
              <button
                key={s.id}
                onClick={() => setSelectedId(s.id)}
                aria-current={selectedId === s.id ? 'true' : undefined}
                className={`w-full text-start flex flex-col p-3 rounded-xl mb-1 transition-colors focus-visible:outline-2 focus-visible:outline-primary ${selectedId === s.id ? 'bg-primary/10 border border-primary/20' : 'border border-transparent hover:bg-surface'}`}
              >
                <div className="flex justify-between items-center w-full mb-1">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${s.status === 'lead' ? 'bg-success/20 text-success' : 'bg-surface-dim text-text-muted'}`}>
                    {s.status === 'lead' ? t('عميل محتمل', 'Lead') : s.status === 'closed' ? t('مغلقة', 'Closed') : t('محادثة', 'Chat')}
                  </span>
                  <span className="text-[10px] text-text-muted">
                    {formatWhen(s.updated_at, locale)}
                  </span>
                </div>
                <div className="text-xs text-text-muted" dir="ltr">
                  {t('محادثة', 'Chat')} #{(safePage - 1) * PER_PAGE + i + 1}
                </div>
                {s.lead_email && (
                  <div className="mt-1 text-xs font-semibold text-primary" dir="ltr">
                    {s.lead_email}
                  </div>
                )}
              </button>
            ))
            )}
            {totalPages > 1 && (
              <nav aria-label={t('ترقيم الصفحات', 'Pagination')} className="flex items-center justify-center gap-2 p-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  aria-label={t('الصفحة السابقة', 'Previous page')}
                  className="rounded-lg border border-border bg-surface p-1 transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {locale === 'ar' ? <ChevronRight size={14} aria-hidden="true" /> : <ChevronLeft size={14} aria-hidden="true" />}
                </button>
                <span className="text-[11px] font-medium text-text-muted" aria-live="polite">
                  {locale === 'ar' ? `${page}/${totalPages}` : `${page}/${totalPages}`}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  aria-label={t('الصفحة التالية', 'Next page')}
                  className="rounded-lg border border-border bg-surface p-1 transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {locale === 'ar' ? <ChevronLeft size={14} aria-hidden="true" /> : <ChevronRight size={14} aria-hidden="true" />}
                </button>
              </nav>
            )}
          </div>
        </div>

        {/* Chat Viewer */}
        <div className="lg:col-span-2 rounded-2xl border border-border bg-surface shadow-sm flex flex-col h-[60vh] min-h-[400px] lg:h-[600px] overflow-hidden">
          {detailLoading ? (
            <div className="flex flex-1 flex-col justify-center gap-3 p-6" aria-hidden="true">
              {[1, 2, 3].map((i) => <div key={i} className="h-14 animate-pulse rounded-2xl bg-surface-alt motion-reduce:animate-none" />)}
              <p className="sr-only">{t('جاري التحميل', 'Loading')}</p>
            </div>
          ) : sessionData ? (
            <>
              <div className="border-b border-border p-4 bg-surface-alt flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-bold">{t('تفاصيل المحادثة', 'Chat Details')}</h2>
                  <p className="text-xs text-text-muted">{formatWhen(sessionData.session.updated_at, locale)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {sessionData.session.lead_email && (
                    <span className="flex items-center gap-1 bg-success/10 text-success font-bold text-xs ps-3 py-1.5 pe-1.5 rounded-full border border-success/20" dir="ltr">
                      <Mail size={14} aria-hidden="true" /> {sessionData.session.lead_email}
                      <a
                        href={`mailto:${sessionData.session.lead_email}`}
                        aria-label={t('مراسلة العميل', 'Email the lead')}
                        className="rounded-full p-1 transition-colors hover:bg-success/20 focus-visible:outline-2 focus-visible:outline-success"
                      >
                        <Mail size={12} aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => copyText(sessionData.session.lead_email)}
                        aria-label={t('نسخ البريد', 'Copy email')}
                        className="rounded-full p-1 transition-colors hover:bg-success/20 focus-visible:outline-2 focus-visible:outline-success"
                      >
                        {copied === sessionData.session.lead_email
                          ? <Check size={12} aria-hidden="true" />
                          : <Copy size={12} aria-hidden="true" />}
                      </button>
                    </span>
                  )}
                  {sessionData.session.lead_phone && (
                    <span className="flex items-center gap-1 bg-primary/10 text-primary font-bold text-xs ps-3 py-1.5 pe-1.5 rounded-full border border-primary/20" dir="ltr">
                      <Phone size={14} aria-hidden="true" /> {sessionData.session.lead_phone}
                      <a
                        href={`tel:${sessionData.session.lead_phone}`}
                        aria-label={t('الاتصال بالعميل', 'Call the lead')}
                        className="rounded-full p-1 transition-colors hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-primary"
                      >
                        <Phone size={12} aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => copyText(sessionData.session.lead_phone)}
                        aria-label={t('نسخ الرقم', 'Copy number')}
                        className="rounded-full p-1 transition-colors hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-primary"
                      >
                        {copied === sessionData.session.lead_phone
                          ? <Check size={12} aria-hidden="true" />
                          : <Copy size={12} aria-hidden="true" />}
                      </button>
                    </span>
                  )}
                </div>
                <span className="sr-only" role="status">
                  {copied ? t('تم النسخ', 'Copied') : ''}
                </span>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-surface-alt/30">
                {sessionData.messages.map((m: any) => (
                  <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                      m.role === 'user'
                        ? `bg-primary text-white ${locale === 'ar' ? 'rounded-bl-none' : 'rounded-br-none'}`
                        : `bg-surface border border-border text-text ${locale === 'ar' ? 'rounded-br-none' : 'rounded-bl-none'}`
                    }`}>
                      <div className="flex items-center gap-1.5 mb-1 opacity-70 text-[10px] font-bold">
                        {m.role === 'user' ? <User size={12} aria-hidden="true" /> : <Bot size={12} aria-hidden="true" />}
                        {m.role === 'user' ? t('المستخدم', 'User') : t('المساعد', 'Assistant')}
                        {m.created_at && (
                          <span className="font-normal" title={formatWhen(m.created_at, locale)}>
                            · {formatTime(m.created_at, locale)}
                          </span>
                        )}
                      </div>
                      <div className="whitespace-pre-wrap leading-relaxed">{m.content}</div>
                    </div>
                  </div>
                ))}
                {sessionData.messages.length === 0 && (
                  <p className="py-8 text-center text-sm text-text-muted">{t('لا توجد رسائل في هذه المحادثة', 'No messages in this chat')}</p>
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center text-text-muted">
              <MessageCircle size={48} className="mb-4 opacity-20" />
              <p>{t('اختر محادثة لعرض التفاصيل', 'Select a chat to view details')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
