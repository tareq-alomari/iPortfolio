'use client'

import { useCallback, useEffect, useState } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { analytics as api, type AnalyticsSummary } from '@/lib/api'
import { EmptyState } from '@/components/ui'
import { BarChart3, Eye, Users, CalendarDays, RefreshCw, Globe, MonitorSmartphone } from 'lucide-react'

const RANGES = [7, 14, 30] as const

export default function AdminAnalyticsPage() {
  const { locale, t } = useLocale()
  const [days, setDays] = useState<number>(14)
  const [data, setData] = useState<AnalyticsSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    setError('')
    api.summary(days)
      .then((r) => setData(r.data))
      .catch((err: any) => setError(err.message || t('تعذر تحميل التقارير', 'Could not load reports')))
      .finally(() => setLoading(false))
  }, [days, t])

  useEffect(() => { load() }, [load])

  const changeRange = (d: number) => {
    setDays(d)
  }

  const fmtDay = (iso: string) => {
    const d = new Date(`${iso}T00:00:00`)
    if (Number.isNaN(d.getTime())) return iso
    return d.toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', { day: 'numeric', month: 'numeric' })
  }

  const maxViews = Math.max(1, ...(data?.series.map((s) => s.views) || [1]))
  const avg = data && days > 0 ? Math.round(data.totals.views / days) : 0

  const cards = data ? [
    { id: 'views', label: t('إجمالي المشاهدات', 'Total views'), value: data.totals.views, icon: Eye, color: 'text-blue-600 bg-blue-50' },
    { id: 'uniques', label: t('زوار فريدون', 'Unique visitors'), value: data.totals.uniques, icon: Users, color: 'text-green-600 bg-green-50' },
    { id: 'today', label: t('مشاهدات اليوم', "Today's views"), value: data.today.views, icon: CalendarDays, color: 'text-sky-600 bg-sky-50' },
    { id: 'avg', label: t('متوسط يومي', 'Daily average'), value: avg, icon: BarChart3, color: 'text-orange-600 bg-orange-50' },
  ] : []

  const barList = (rows: { name: string; views: number }[], total: number) => (
    <ul className="space-y-2.5">
      {rows.map((r) => (
        <li key={r.name}>
          <div className="mb-1 flex items-center justify-between gap-2 text-xs">
            <span className="truncate font-medium" dir="auto">{r.name}</span>
            <span className="shrink-0 font-bold tabular-nums text-text-muted">{r.views}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-alt" role="img" aria-label={`${r.name}: ${r.views}`}>
            <div
              className="h-full rounded-full bg-gradient-to-l from-primary to-secondary transition-all duration-700 motion-reduce:transition-none"
              style={{ width: `${total > 0 ? Math.max(3, Math.round((r.views / total) * 100)) : 0}%` }}
            />
          </div>
        </li>
      ))}
      {rows.length === 0 && (
        <li className="py-4 text-center text-xs text-text-muted">{t('لا توجد بيانات', 'No data')}</li>
      )}
    </ul>
  )

  return (
    <div className="animate-fade-in-up">
      {/* ===== HEADER ===== */}
      <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-teal-700 via-primary-dark to-primary p-8 text-white shadow-xl md:p-10">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 bg-center" aria-hidden="true" />
        <div className="absolute -left-16 -top-16 h-32 w-32 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
        <div className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />
        <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-3xl font-extrabold">{t('تحليلات الزيارات', 'Visit Analytics')}</h1>
            <p className="mt-2 text-white/80">{t('مشاهدات الصفحات والزوار والمصادر — تُحفظ 90 يوماً فقط', 'Page views, visitors and sources — retained for 90 days only')}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex gap-1 rounded-xl bg-white/15 p-1 backdrop-blur-md" role="group" aria-label={t('النطاق الزمني', 'Time range')}>
              {RANGES.map((d) => (
                <button
                  key={d}
                  onClick={() => changeRange(d)}
                  aria-pressed={days === d}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all focus-visible:outline-2 focus-visible:outline-white ${days === d ? 'bg-white text-primary shadow' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}
                >
                  {locale === 'ar' ? `${d} أيام` : `${d}d`}
                </button>
              ))}
            </div>
            <button
              onClick={() => load()}
              disabled={loading}
              aria-label={t('تحديث', 'Refresh')}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white backdrop-blur-md transition-all hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-white disabled:opacity-50"
            >
              <RefreshCw size={16} aria-hidden="true" className={loading ? 'animate-spin motion-reduce:animate-none' : ''} />
            </button>
          </div>
        </div>
      </section>

      {error && (
        <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
          <button onClick={() => load()} className="ms-3 font-medium underline hover:text-red-800">
            {t('إعادة المحاولة', 'Retry')}
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-hidden="true">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl bg-surface-alt motion-reduce:animate-none" />
          ))}
        </div>
      ) : data && data.totals.views === 0 ? (
        <EmptyState
          icon={<BarChart3 size={20} className="text-primary" />}
          title={t('لا توجد زيارات مسجلة بعد', 'No visits recorded yet')}
          description={t('تصفح الموقع كزائر وستظهر الإحصائيات هنا', 'Browse the site as a visitor and stats will appear here')}
        />
      ) : data ? (
        <>
          {/* Stat cards */}
          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((c) => {
              const Icon = c.icon
              return (
                <div key={c.id} className="rounded-xl border border-border bg-white p-5 shadow-sm transition-all hover:border-primary/50 hover:shadow-md">
                  <div className={`mb-3 inline-flex rounded-xl p-2.5 ${c.color}`}>
                    <Icon size={20} aria-hidden="true" />
                  </div>
                  <p className="text-3xl font-extrabold tabular-nums tracking-tight">{c.value.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US')}</p>
                  <p className="mt-1 text-sm font-medium text-text-muted">{c.label}</p>
                </div>
              )
            })}
          </div>

          {/* Daily chart */}
          <div className="mb-6 rounded-2xl border border-border bg-white p-5 shadow-sm md:p-6">
            <h2 className="mb-1 font-bold">{t('النشاط اليومي', 'Daily activity')}</h2>
            <p className="mb-4 text-xs text-text-muted">{t('المشاهدات أعمدة والزوار الفريدون نقاط', 'Bars are views, dots are unique visitors')}</p>
            <div className="flex h-44 items-end gap-1.5 sm:gap-2.5" role="img" aria-label={t('مخطط النشاط اليومي', 'Daily activity chart')}>
              {data.series.map((s) => {
                const h = Math.max(3, Math.round((s.views / maxViews) * 100))
                return (
                  <div key={s.day} title={`${fmtDay(s.day)}: ${s.views} / ${s.uniques}`} className="group relative flex h-full flex-1 flex-col items-center justify-end gap-1">
                    {s.uniques > 0 && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-accent"
                        style={{ marginBottom: `calc(${h}% - 6px)` }}
                      />
                    )}
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-primary-dark to-primary transition-all group-hover:brightness-125 motion-reduce:transition-none"
                      style={{ height: `${h}%` }}
                    />
                    {(data.series.length <= 10 || data.series.indexOf(s) % Math.ceil(data.series.length / 10) === 0) && (
                      <span className="absolute -bottom-5 text-[10px] tabular-nums text-text-muted">{fmtDay(s.day)}</span>
                    )}
                  </div>
                )
              })}
            </div>
            <div className="h-6" aria-hidden="true" />
          </div>

          {/* Breakdowns */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-border bg-white p-5 shadow-sm md:p-6">
              <h2 className="mb-4 flex items-center gap-2 font-bold">
                <Globe size={16} aria-hidden="true" className="text-primary" />
                {t('أكثر الصفحات والمصادر', 'Top pages & referrers')}
              </h2>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-muted">{t('الصفحات', 'Pages')}</h3>
              {barList(data.topPages.map((p) => ({ name: p.path, views: p.views })), data.totals.views)}
              <h3 className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wider text-text-muted">{t('المصادر', 'Referrers')}</h3>
              {barList(data.topReferrers.map((r) => ({ name: r.ref, views: r.views })), data.totals.views)}
            </div>
            <div className="rounded-2xl border border-border bg-white p-5 shadow-sm md:p-6">
              <h2 className="mb-4 flex items-center gap-2 font-bold">
                <MonitorSmartphone size={16} aria-hidden="true" className="text-primary" />
                {t('المتصفحات والأجهزة', 'Browsers & devices')}
              </h2>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-muted">{t('المتصفحات', 'Browsers')}</h3>
              {barList(data.browsers, data.totals.views)}
              <h3 className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wider text-text-muted">{t('الأجهزة', 'Devices')}</h3>
              {barList(data.devices.map((d) => ({
                name: d.name === 'mobile' ? t('جوال', 'Mobile') : t('سطح مكتب', 'Desktop'),
                views: d.views,
              })), data.totals.views)}
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}
