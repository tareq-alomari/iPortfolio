'use client'

import { useEffect, useState } from 'react'
import { messages as api } from '@/lib/api'
import type { Message } from '@/lib/types'
import { MailOpen, Trash2, Mail, RefreshCw, Download } from 'lucide-react'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

export default function AdminMessagesPage() {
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
    if (!confirm('Delete this message?')) return
    await api.remove(id)
    if (selected?.id === id) setSelected(null)
    load()
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Messages</h1>
        <div className="flex items-center gap-2">
          <button onClick={handleExportCsv} className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm">
            <Download size={14} /> Export CSV
          </button>
          <button onClick={load} className="flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm">
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* List */}
        <div className="space-y-2">
          {messages.map((m) => (
            <div
              key={m.id}
              onClick={() => { setSelected(m); if (!m.is_read) handleMarkRead(m.id) }}
              className={`cursor-pointer rounded-lg border p-4 transition-colors hover:border-primary ${!m.is_read ? 'border-l-4 border-l-primary bg-primary-light/20' : 'border-border'}`}
            >
              <div className="mb-1 flex items-center justify-between">
                <span className="font-medium">{m.name}</span>
                <span className="text-xs text-text-muted">{new Date(m.created_at).toLocaleDateString()}</span>
              </div>
              <p className="text-sm text-text-muted">{m.subject || '(no subject)'}</p>
              <p className="mt-1 line-clamp-2 text-sm">{m.message}</p>
              <div className="mt-2 flex gap-2 text-xs text-text-muted">
                {!m.is_read && <span className="flex items-center gap-1"><Mail size={12} /> Unread</span>}
              </div>
            </div>
          ))}
          {messages.length === 0 && !loading && (
            <p className="py-8 text-center text-text-muted">No messages yet</p>
          )}
        </div>

        {/* Detail */}
        {selected && (
          <div className="rounded-xl border border-border p-6">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold">{selected.name}</h2>
                <p className="text-sm text-text-muted">{selected.email}</p>
              </div>
              <button onClick={() => handleDelete(selected.id)} className="rounded p-1.5 text-text-muted hover:text-red-500">
                <Trash2 size={16} />
              </button>
            </div>
            {selected.subject && (
              <p className="mb-2 text-sm font-medium">{selected.subject}</p>
            )}
            <p className="mb-4 whitespace-pre-wrap text-sm leading-relaxed">{selected.message}</p>
            <p className="text-xs text-text-muted">
              {new Date(selected.created_at).toLocaleString()}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
