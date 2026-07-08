'use client'

import { useState, useEffect } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { messages as api } from '@/lib/api'
import { Send, CheckCircle2, Mail, MessageSquare } from 'lucide-react'
import Link from 'next/link'

declare global {
  interface Window { grecaptcha?: { execute: (key: string, opts: { action: string }) => Promise<string> } }
}

const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || ''

export default function ContactPage() {
  const { t, locale } = useLocale()
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')

  useEffect(() => {
    if (RECAPTCHA_SITE_KEY && !document.querySelector('script[src*="recaptcha"]')) {
      const s = document.createElement('script')
      s.src = `https://www.google.com/recaptcha/api.js?render=${RECAPTCHA_SITE_KEY}`
      s.async = true
      document.head.appendChild(s)
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')

    let recaptchaToken = ''
    if (RECAPTCHA_SITE_KEY && window.grecaptcha) {
      recaptchaToken = await window.grecaptcha.execute(RECAPTCHA_SITE_KEY, { action: 'submit' })
    }

    try {
      await api.create({ ...form, recaptchaToken })
      setStatus('success')
      setForm({ name: '', email: '', subject: '', message: '' })
    } catch (err: any) {
      setStatus('error')
      setError(err.message)
    }
  }

  const channels = [
    {
      icon: (size: number) => <Mail size={size} />,
      label: 'Email',
      value: 'tareq.software.devloper@gmail.com',
      href: 'mailto:tareq.software.devloper@gmail.com',
    },
    {
      icon: (size: number) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>,
      label: 'Phone',
      value: '+967 715299909',
      href: 'tel:+967715299909',
    },
    {
      icon: (size: number) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>,
      label: 'GitHub',
      value: 'github.com/tareq-alomari',
      href: 'https://github.com/tareq-alomari',
    },
    {
      icon: (size: number) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>,
      label: 'LinkedIn',
      value: 'linkedin.com/in/tareq-al-omari-29a6b325a',
      href: 'https://linkedin.com/in/tareq-al-omari-29a6b325a/',
    },
  ]

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-12">
      {/* ===== HEADER ===== */}
      <section className="relative mb-12 overflow-hidden rounded-3xl bg-gradient-to-br from-secondary via-secondary-dark to-primary p-8 text-center text-white shadow-xl md:p-16">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 bg-center" />
        <div className="absolute -left-16 -top-16 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
        
        <div className="relative z-10 animate-fade-in-up">
          <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-md">
            <MessageSquare size={14} className="text-cyan-300" />
            {t('تواصل', 'Contact')}
          </div>
          <h1 className="mb-4 text-4xl font-extrabold md:text-5xl lg:text-6xl">{t('اتصل بي', 'Get in Touch')}</h1>
          <p className="mx-auto max-w-2xl text-lg text-white/80 md:text-xl">
            {t('لديك مشروع أو استفسار؟ أنا هنا للمساعدة', 'Have a project or question? I\'m here to help')}
          </p>
        </div>
      </section>

      <div className="grid gap-8 md:grid-cols-5">
        {/* Form */}
        <div className="md:col-span-3">
          {status === 'success' ? (
            <div className="animate-scale-in rounded-xl border border-green-200 bg-green-50 p-8 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                <CheckCircle2 size={32} className="text-green-600" />
              </div>
              <h2 className="mb-2 text-xl font-bold text-green-800">
                {t('تم الإرسال بنجاح ✓', 'Message sent successfully ✓')}
              </h2>
              <p className="text-green-700">
                {t('شكراً لتواصلك، سيتم الرد قريباً', 'Thank you for reaching out, I will reply soon')}
              </p>
              <button
                onClick={() => setStatus('idle')}
                className="mt-4 text-sm font-medium text-green-700 underline hover:text-green-800"
              >
                {t('إرسال رسالة أخرى', 'Send another message')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    {t('الاسم', 'Name')} <span className="text-red-400">*</span>
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-border px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                    placeholder={t('اسمك الكامل', 'Your full name')}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    {t('البريد الإلكتروني', 'Email')} <span className="text-red-400">*</span>
                  </label>
                  <input
                    required type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-xl border border-border px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  {t('الموضوع', 'Subject')}
                </label>
                <input
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full rounded-xl border border-border px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                  placeholder={locale === 'ar' ? 'موضوع الرسالة' : 'Message subject'}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  {t('الرسالة', 'Message')} <span className="text-red-400">*</span>
                </label>
                <textarea
                  required rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full rounded-xl border border-border px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                  placeholder={locale === 'ar' ? 'اكتب رسالتك هنا...' : 'Write your message here...'}
                />
              </div>

              {status === 'error' && (
                <div className="animate-fade-in rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'loading'}
                className="gradient-bg inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition-all hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {status === 'loading' ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    {t('جارٍ الإرسال...', 'Sending...')}
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    {t('إرسال الرسالة', 'Send Message')}
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Contact info sidebar */}
        <div className="space-y-4 md:col-span-2">
          {/* Channels */}
          <div className="rounded-xl border border-border bg-surface-alt p-5">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-text-muted">
              {t('قنوات التواصل', 'Contact Channels')}
            </h3>
            <div className="space-y-3">
              {channels.map((ch) => {
                const Icon = ch.icon
                return (
                  <a
                    key={ch.label}
                    href={ch.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center gap-3 rounded-lg p-2.5 transition-colors hover:bg-white"
                  >
                    <div className="rounded-lg bg-primary-50 p-2 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                      {ch.icon(16)}
                    </div>
                    <div>
                      <p className="text-xs text-text-muted">{ch.label}</p>
                      <p className="text-sm font-medium">{ch.value}</p>
                    </div>
                  </a>
                )
              })}
            </div>
          </div>

          {/* Response time */}
          <div className="rounded-xl border border-border bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-50 p-2.5 text-green-600">
                <CheckCircle2 size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold">
                  {t('وقت الرد المعتاد', 'Typical Response Time')}
                </p>
                <p className="text-xs text-text-muted">
                  {locale === 'ar' ? 'خلال 24-48 ساعة' : 'Within 24-48 hours'}
                </p>
              </div>
            </div>
          </div>

          {/* Download Resume */}
          <a
            href="https://docs.google.com/document/d/1B7vKfTemPJNC7PrUIvser40F0MpkC7J4L5-1lxfHG0c/export?format=pdf"
            target="_blank"
            rel="noreferrer"
            className="group flex items-center gap-3 rounded-xl border border-border bg-white p-5 transition-all hover:border-primary/50 hover:shadow-md"
          >
            <div className="rounded-lg bg-primary-50 p-2.5 text-primary">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
            </div>
            <div>
              <p className="text-sm font-semibold">{t('السيرة الذاتية', 'Download Resume')}</p>
              <p className="text-xs text-text-muted">PDF</p>
            </div>
          </a>
        </div>
      </div>
    </div>
  )
}
