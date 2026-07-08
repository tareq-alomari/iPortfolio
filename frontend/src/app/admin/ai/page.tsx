'use client'

import { useEffect, useState } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { chat as api } from '@/lib/api'
import { Bot, User, MessageCircle, RefreshCw, Mail, Phone } from 'lucide-react'

export default function AdminAIPage() {
  const { t, locale } = useLocale()
  const [sessions, setSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [sessionData, setSessionData] = useState<any>(null)

  const loadSessions = () => {
    setLoading(true)
    api.getAdminSessions().then(r => setSessions(r.data)).catch(console.error).finally(() => setLoading(false))
  }

  useEffect(() => {
    loadSessions()
  }, [])

  useEffect(() => {
    if (!selectedId) {
      setSessionData(null)
      return
    }
    api.getAdminSessionMessages(selectedId).then(r => setSessionData(r.data)).catch(console.error)
  }, [selectedId])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t('المساعد الذكي (AI)', 'AI Assistant')}</h1>
          <p className="mt-1 text-sm text-text-muted">{t('مراقبة محادثات الزوار وعملاء المشاريع المحتملين', 'Monitor visitor chats and potential project leads')}</p>
        </div>
        <button onClick={loadSessions} className="flex items-center gap-2 rounded-xl bg-surface-alt px-4 py-2 text-sm font-semibold transition-all hover:bg-surface">
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          {t('تحديث', 'Refresh')}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Sessions List */}
        <div className="rounded-2xl border border-border bg-white shadow-sm flex flex-col h-[600px]">
          <div className="border-b border-border p-4 bg-surface-alt font-bold text-text">
            {t('المحادثات الأخيرة', 'Recent Chats')}
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {sessions.map(s => (
              <button
                key={s.id}
                onClick={() => setSelectedId(s.id)}
                className={`w-full text-right flex flex-col p-3 rounded-xl mb-1 transition-colors ${selectedId === s.id ? 'bg-primary/10 border border-primary/20' : 'hover:bg-surface'}`}
              >
                <div className="flex justify-between items-center w-full mb-1">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${s.status === 'lead' ? 'bg-success/20 text-success' : 'bg-surface-dark text-text-muted'}`}>
                    {s.status === 'lead' ? t('عميل محتمل', 'Lead') : t('محادثة', 'Chat')}
                  </span>
                  <span className="text-[10px] text-text-muted">
                    {s.updated_at ? new Date(s.updated_at.replace(' ', 'T') + (!s.updated_at.includes('Z') ? 'Z' : '')).toLocaleTimeString(locale === 'ar' ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit' }) : ''}
                  </span>
                </div>
                <div className="text-xs text-text-muted line-clamp-1 break-all" dir="ltr">
                  ID: {s.id.split('-')[0]}...
                </div>
                {s.lead_email && (
                  <div className="mt-1 text-xs font-semibold text-primary">
                    {s.lead_email}
                  </div>
                )}
              </button>
            ))}
            {sessions.length === 0 && !loading && (
              <div className="py-12 text-center text-text-muted">
                {t('لا توجد محادثات', 'No chats')}
              </div>
            )}
          </div>
        </div>

        {/* Chat Viewer */}
        <div className="lg:col-span-2 rounded-2xl border border-border bg-white shadow-sm flex flex-col h-[600px] overflow-hidden">
          {sessionData ? (
            <>
              <div className="border-b border-border p-4 bg-surface-alt flex items-center justify-between">
                <div>
                  <h2 className="font-bold">{t('تفاصيل المحادثة', 'Chat Details')}</h2>
                  <p className="text-xs text-text-muted">ID: {sessionData.session.id}</p>
                </div>
                {sessionData.session.status === 'lead' && (
                  <span className="flex items-center gap-1.5 bg-success/10 text-success font-bold text-xs px-3 py-1.5 rounded-full border border-success/20">
                    <Mail size={14} /> {sessionData.session.lead_email}
                  </span>
                )}
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-surface-alt/30">
                {sessionData.messages.map((m: any) => (
                  <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                      m.role === 'user'
                        ? 'bg-primary text-white rounded-br-none'
                        : 'bg-white border border-border text-text rounded-bl-none'
                    }`}>
                      <div className="flex items-center gap-1.5 mb-1 opacity-70 text-[10px] font-bold">
                        {m.role === 'user' ? <User size={12} /> : <Bot size={12} />}
                        {m.role.toUpperCase()}
                      </div>
                      <div className="whitespace-pre-wrap leading-relaxed">{m.content}</div>
                    </div>
                  </div>
                ))}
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
