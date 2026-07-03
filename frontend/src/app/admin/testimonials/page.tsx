'use client'

import { useEffect, useState } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { testimonials as api } from '@/lib/api'
import type { Testimonial } from '@/lib/types'
import { MessageSquare, Check, X, Trash2, Star, Edit, RefreshCw } from 'lucide-react'

export default function AdminTestimonials() {
  const { t, locale } = useLocale()
  const [items, setItems] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)

  const loadData = () => {
    setLoading(true)
    api.listAdmin()
      .then(res => setItems(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadData()
  }, [])

  const updateStatus = async (id: string, status: 'pending' | 'approved' | 'rejected') => {
    try {
      const res = await api.updateStatus(id, status)
      setItems(items.map(t => t.id === id ? res.data : t))
    } catch (err) {
      console.error(err)
    }
  }

  const deleteItem = async (id: string) => {
    if (!confirm(locale === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Are you sure you want to delete?')) return
    try {
      await api.remove(id)
      setItems(items.filter(t => t.id !== id))
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t('إدارة التقييمات', 'Manage Testimonials')}</h1>
          <p className="mt-1 text-sm text-text-muted">{t('الموافقة والرفض على آراء العملاء', 'Approve and reject client reviews')}</p>
        </div>
        <button onClick={loadData} className="flex items-center gap-2 rounded-xl bg-surface-alt px-4 py-2 text-sm font-semibold transition-all hover:bg-surface">
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          {t('تحديث', 'Refresh')}
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div key={item.id} className="relative overflow-hidden rounded-2xl border border-border bg-white p-5 shadow-sm transition-all hover:shadow-md flex flex-col">
            <div className={`absolute left-0 top-0 h-1 w-full ${item.status === 'approved' ? 'bg-success' : item.status === 'rejected' ? 'bg-danger' : 'bg-warning'}`} />
            
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h3 className="font-bold text-text">{item.name}</h3>
                {item.position && <p className="text-xs text-text-muted">{item.position}</p>}
              </div>
              <div className="flex gap-1 text-warning">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={14} fill={i < item.rating ? 'currentColor' : 'none'} className={i < item.rating ? '' : 'text-gray-300'} />
                ))}
              </div>
            </div>

            <div className="mb-4 flex-1">
              <p className="text-sm italic text-text-muted line-clamp-4">"{item.content}"</p>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-4 mt-auto">
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                item.status === 'approved' ? 'bg-success/10 text-success' :
                item.status === 'rejected' ? 'bg-danger/10 text-danger' :
                'bg-warning/10 text-warning-dark'
              }`}>
                {item.status}
              </span>
              
              <div className="flex gap-2">
                {item.status !== 'approved' && (
                  <button onClick={() => updateStatus(item.id, 'approved')} className="rounded-lg p-2 text-success hover:bg-success/10 transition-colors" title={t('قبول', 'Approve')}>
                    <Check size={16} />
                  </button>
                )}
                {item.status !== 'rejected' && (
                  <button onClick={() => updateStatus(item.id, 'rejected')} className="rounded-lg p-2 text-warning hover:bg-warning/10 transition-colors" title={t('رفض', 'Reject')}>
                    <X size={16} />
                  </button>
                )}
                <button onClick={() => deleteItem(item.id)} className="rounded-lg p-2 text-danger hover:bg-danger/10 transition-colors" title={t('حذف', 'Delete')}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && !loading && (
          <div className="col-span-full py-12 text-center text-text-muted">
            <MessageSquare size={48} className="mx-auto mb-4 opacity-20" />
            <p>{t('لا توجد تقييمات حالياً', 'No testimonials yet')}</p>
          </div>
        )}
      </div>
    </div>
  )
}
