'use client'

import { useState, useEffect } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { messages as api } from '@/lib/api'
import { Send, CheckCircle2 } from 'lucide-react'

declare global {
  interface Window { grecaptcha?: { execute: (key: string, opts: { action: string }) => Promise<string> } }
}

const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || ''

export default function ContactPage() {
  const { t } = useLocale()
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

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-2 text-3xl font-bold">{t('اتصل بي', 'Contact Me')}</h1>
      <p className="mb-8 text-text-muted">
        {t('لديك مشروع أو استفسار؟ أرسل لي رسالة', 'Have a project or question? Send me a message')}
      </p>

      {status === 'success' ? (
        <div className="rounded-xl border border-secondary bg-green-50 p-8 text-center">
          <CheckCircle2 size={48} className="mx-auto mb-4 text-secondary" />
          <h2 className="mb-2 text-xl font-semibold text-secondary">
            {t('تم الإرسال بنجاح ✓', 'Message sent successfully ✓')}
          </h2>
          <p className="text-text-muted">
            {t('شكراً لتواصلك، سيتم الرد قريباً', 'Thank you for reaching out, I will reply soon')}
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">{t('الاسم', 'Name')}</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-border px-4 py-2.5 text-sm outline-none transition-colors focus:border-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">{t('البريد الإلكتروني', 'Email')}</label>
              <input
                required type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-lg border border-border px-4 py-2.5 text-sm outline-none transition-colors focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">{t('الموضوع', 'Subject')}</label>
            <input
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="w-full rounded-lg border border-border px-4 py-2.5 text-sm outline-none transition-colors focus:border-primary"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">{t('الرسالة', 'Message')}</label>
            <textarea
              required rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full rounded-lg border border-border px-4 py-2.5 text-sm outline-none transition-colors focus:border-primary"
            />
          </div>

          {status === 'error' && (
            <p className="text-sm text-red-500">{error}</p>
          )}

          <button
            type="submit"
            disabled={status === 'loading'}
            className="flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-dark disabled:opacity-50"
          >
            <Send size={16} />
            {status === 'loading' ? t('جارٍ الإرسال...', 'Sending...') : t('إرسال', 'Send')}
          </button>
        </form>
      )}
    </div>
  )
}
