'use client'

import { useEffect, useState } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { RefreshCw, MousePointerClick, Globe, Monitor, Mail } from 'lucide-react'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

export default function ContactLogPage() {
  const { t } = useLocale()
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`${API}/contact-log`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) setLogs(await res.json())
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('سجل النقرات', 'Contact Log')}</h1>
          <p className="text-sm text-text-muted">{t('سجل تفاعل الزوار مع قنوات التواصل', 'Visitor interaction with contact channels')}</p>
        </div>
        <button onClick={load}
          className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:border-primary hover:text-primary">
          <RefreshCw size={14} /> {t('تحديث', 'Refresh')}
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[650px] text-sm">
          <thead className="bg-surface-alt text-left">
            <tr>
              <th className="px-4 py-3 font-medium">{t('التاريخ', 'Date')}</th>
              <th className="px-4 py-3 font-medium">{t('IP', 'IP')}</th>
              <th className="px-4 py-3 font-medium">{t('المتصفح', 'Browser')}</th>
              <th className="px-4 py-3 font-medium">{t('الاسم', 'Name')}</th>
              <th className="px-4 py-3 font-medium">{t('البريد', 'Email')}</th>
              <th className="px-4 py-3 font-medium">{t('الموضوع', 'Subject')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-12 text-center text-sm text-text-muted">{t('جاري التحميل...', 'Loading...')}</td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-12 text-center text-sm text-text-muted">{t('لا يوجد سجل بعد', 'No logs yet')}</td></tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-surface-alt">
                  <td className="px-4 py-3 text-xs whitespace-nowrap">{new Date(log.created_at).toLocaleString()}</td>
                  <td className="px-4 py-3 font-mono text-xs">{log.ip_address || '-'}</td>
                  <td className="px-4 py-3 text-xs max-w-[200px] truncate" title={log.user_agent}>{log.user_agent ? (
                    <span className="flex items-center gap-1"><Monitor size={12} />{log.user_agent.slice(0, 40)}...</span>
                  ) : '-'}</td>
                  <td className="px-4 py-3">{log.name || '-'}</td>
                  <td className="px-4 py-3 text-xs">{log.email || '-'}</td>
                  <td className="px-4 py-3 text-xs max-w-[150px] truncate">{log.subject || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-text-muted">{t('آخر 100 تسجيل', 'Last 100 records')}</p>
    </div>
  )
}
