'use client'

import { useEffect, useState } from 'react'
import { messages as api } from '@/lib/api'
import type { Message } from '@/lib/types'
import { useLocale } from '@/context/LocaleContext'
import { Trash2, Mail, RefreshCw, Download, Inbox, MailOpen } from 'lucide-react'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

export default function AdminMessagesPage() {
  const { t } = useLocale()
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Message | null>(null)

  const handleExportCsv = async () => {
    const token = localStorage.getItem('token')
    try {
      const res = await fetch(`${API}/messages/export/csv`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('Export failed')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `messages-${Date.now()}.csv`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error(err)
    }
  }

  const load = () => {
    setLoading(true)
    api.list().then(setMessages).catch(console.error).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const handleMarkRead = async (id: string) => {
    await api.markAsRead(id)
    load()
  }

  const handleDelete = async (id: string) => {
    if (!confirm(t('حذف هذه الرسالة؟', 'Delete this message?'))) return
    await api.remove(id)
    if (selected?.id === id) setSelected(null)
    load()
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
        <div className="flex items-center gap-2">
          <button onClick={handleExportCsv}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:border-primary hover:text-primary">
            <Download size={14} /> {t('تصدير CSV', 'Export CSV')}
          </button>
          <button onClick={load}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:border-primary hover:text-primary">
            <RefreshCw size={14} /> {t('تحديث', 'Refresh')}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* List */}
        <div className="space-y-2">
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 animate-pulse rounded-lg bg-gray-200" />
              ))}
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary-50">
                <Inbox size={20} className="text-primary" />
              </div>
              <p className="text-sm text-text-muted">{t('لا توجد رسائل', 'No messages yet')}</p>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                onClick={() => { setSelected(m); if (!m.is_read) handleMarkRead(m.id) }}
                className={`cursor-pointer rounded-lg border p-4 transition-all hover:border-primary/50 ${
                  !m.is_read
                    ? 'border-l-4 border-l-primary bg-primary-50/30'
                    : 'border-border bg-white'
                } ${selected?.id === m.id ? 'border-primary shadow-md' : ''}`}
              >
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-sm font-medium">{m.name}</span>
                  <span className="text-xs text-text-muted">{new Date(m.created_at).toLocaleDateString()}</span>
                </div>
                <p className="text-sm text-text-muted">{m.subject || `(${t('بدون موضوع', 'no subject')})`}</p>
                <p className="mt-1 line-clamp-2 text-sm text-text-muted">{m.message}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
                  {!m.is_read && (
                    <span className="flex items-center gap-1 font-medium text-primary">
                      <Mail size={12} /> {t('غير مقروءة', 'Unread')}
                    </span>
                  )}
                  <span className="truncate">{m.email}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Detail */}
        {selected ? (
          <div className="rounded-xl border border-border bg-white p-6">
            <div className="mb-4 flex items-start justify-between">
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-50 text-sm font-bold text-primary">
                    {selected.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold truncate">{selected.name}</h2>
                    <p className="text-sm text-text-muted truncate">{selected.email}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a 
                  href={`mailto:${selected.email}?subject=Re: ${selected.subject || 'رسالة من الموقع'}`}
                  className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm text-text transition-colors hover:border-primary hover:text-primary"
                >
                  <Mail size={14} />
                  {t('رد عبر الإيميل', 'Reply')}
                </a>
                <button onClick={() => handleDelete(selected.id)}
                  className="shrink-0 rounded-lg p-2 text-text-muted transition-colors hover:bg-red-50 hover:text-red-500">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            {selected.subject && (
              <p className="mb-2 text-sm font-semibold">{selected.subject}</p>
            )}
            <div className="mb-4 rounded-lg bg-surface-alt p-4">
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{selected.message}</p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
              <span>{t('تاريخ الاستلام:', 'Received:')} {new Date(selected.created_at).toLocaleString()}</span>
              <span className={`flex items-center gap-1 ${selected.is_read ? 'text-green-600' : 'text-primary'}`}>
                <MailOpen size={12} />
                {selected.is_read ? t('مقروءة', 'Read') : t('غير مقروءة', 'Unread')}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center rounded-xl border border-dashed border-border bg-surface-alt p-12">
            <div className="text-center">
              <Inbox size={32} className="mx-auto mb-3 text-text-muted" />
              <p className="text-sm text-text-muted">{t('اختر رسالة للعرض', 'Select a message to view')}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
