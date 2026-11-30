'use client'

import { useEffect, useState } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { messages as api, settings as settingsApi, resumeUrlFromSettings, DEFAULT_RESUME_URL, socialsFromSettings, DEFAULT_SOCIALS, type SocialLinks } from '@/lib/api'
import { Send, CheckCircle2, Mail, MessageSquare, MessageCircle, Phone, Download, ShieldCheck } from 'lucide-react'

export default function ContactPage() {
  const { t } = useLocale()
  const [resumeUrl, setResumeUrl] = useState(DEFAULT_RESUME_URL)
  const [socials, setSocials] = useState<SocialLinks>(DEFAULT_SOCIALS)
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')

  useEffect(() => {
    settingsApi.get()
      .then((s) => { setResumeUrl(resumeUrlFromSettings(s)); setSocials(socialsFromSettings(s)) })
      .catch(() => {})
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    setError('')

    try {
      await api.create({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      })
      setStatus('success')
      setForm({ name: '', email: '', subject: '', message: '' })
    } catch (err: any) {
      setStatus('error')
      setError(err.message || t('حدث خطأ أثناء الإرسال. حاول مرة أخرى.', 'Something went wrong while sending. Please try again.'))
    }
  }

  const channels = [
    {
      icon: (size: number) => <Mail size={size} />,
      label: 'Email',
      value: socials.email,
      valueDir: 'ltr' as const,
      href: `mailto:${socials.email}`,
    },
    {
      icon: (size: number) => <Phone size={size} />,
      label: 'Phone',
      value: socials.phone,
      valueDir: 'ltr' as const,
      href: `tel:${socials.phone.replace(/\s+/g, '')}`,
    },
    {
      icon: (size: number) => <MessageCircle size={size} />,
      label: 'WhatsApp',
      value: socials.phone,
      valueDir: 'ltr' as const,
      href: socials.whatsapp,
    },
    {
      icon: (size: number) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>,
      label: 'GitHub',
      value: socials.github.replace(/^https?:\/\//, ''),
      valueDir: 'ltr' as const,
      href: socials.github,
    },
    {
      icon: (size: number) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>,
      label: 'LinkedIn',
      value: socials.linkedin.replace(/^https?:\/\//, ''),
      valueDir: 'ltr' as const,
      href: socials.linkedin,
    },
  ]

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-12">
      {/* ===== HEADER ===== */}
      <section className="scroll-reveal relative mb-12 overflow-hidden rounded-3xl bg-gradient-to-br from-secondary via-secondary-dark to-primary p-8 text-center text-white shadow-xl md:p-16">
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
            <div role="status" className="animate-scale-in rounded-xl border border-green-200 bg-green-50 p-8 text-center motion-reduce:animate-none">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                <CheckCircle2 size={32} className="text-green-600" aria-hidden="true" />
              </div>
              <h2 className="mb-2 text-xl font-bold text-green-800">
                {t('تم الإرسال بنجاح', 'Message sent successfully')}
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
                  <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium">
                    {t('الاسم', 'Name')} <span className="text-red-400" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-name"
                    required autoComplete="name" minLength={2} maxLength={100}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-border px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                    placeholder={t('اسمك الكامل', 'Your full name')}
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium">
                    {t('البريد الإلكتروني', 'Email')} <span className="text-red-400" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-email"
                    required type="email" autoComplete="email" maxLength={254}
                    dir="ltr"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-xl border border-border px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10 ltr:text-left"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-medium">
                  {t('الموضوع', 'Subject')}
                </label>
                <input
                  id="contact-subject"
                  autoComplete="off" maxLength={200}
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full rounded-xl border border-border px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                  placeholder={t('موضوع الرسالة', 'Message subject')}
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium">
                  {t('الرسالة', 'Message')} <span className="text-red-400" aria-hidden="true">*</span>
                </label>
                <textarea
                  id="contact-message"
                  required rows={5} minLength={10} maxLength={2000}
                  aria-describedby="contact-message-hint"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full rounded-xl border border-border px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/10"
                  placeholder={t('اكتب رسالتك هنا...', 'Write your message here...')}
                />
                <div className="mt-1.5 flex items-center justify-between text-xs">
                  <span id="contact-message-hint" className="text-text-muted">
                    {t('10 أحرف على الأقل', 'At least 10 characters')}
                  </span>
                  <span className={`font-medium tabular-nums ${form.message.trim().length > 0 && form.message.trim().length < 10 ? 'text-amber-600' : 'text-text-muted'}`} aria-hidden="true">
                    {form.message.length}/2000
                  </span>
                </div>
              </div>

              {status === 'error' && (
                <div role="alert" className="animate-fade-in rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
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
                    <svg className="h-4 w-4 animate-spin motion-reduce:animate-none" viewBox="0 0 24 24" aria-hidden="true">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    {t('جارٍ الإرسال...', 'Sending...')}
                  </>
                ) : (
                  <>
                    <Send size={16} aria-hidden="true" />
                    {t('إرسال الرسالة', 'Send Message')}
                  </>
                )}
              </button>
              <p className="flex items-start gap-1.5 text-xs leading-relaxed text-text-muted">
                <ShieldCheck size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-green-600" />
                {t('بإرسالك سيُحفظ اسمك وبريدك ورسالتك مع عنوان IP للرد عليك فقط.', 'By sending, your name, email, message and IP are stored solely to reply to you.')}
              </p>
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
                const isExternal = ch.href.startsWith('http')
                return (
                  <a
                    key={ch.label}
                    href={ch.href}
                    {...(isExternal ? { target: '_blank', rel: 'noreferrer' } : {})}
                    className="group flex items-center gap-3 rounded-lg p-2.5 transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    <div className="rounded-lg bg-primary-50 p-2 text-primary transition-colors group-hover:bg-primary group-hover:text-white" aria-hidden="true">
                      {ch.icon(16)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-text-muted">{ch.label}</p>
                      <p dir={ch.valueDir} className="break-words text-sm font-medium">{ch.value}</p>
                    </div>
                  </a>
                )
              })}
            </div>
          </div>

          {/* Response time */}
          <div className="rounded-xl border border-border bg-surface p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-50 p-2.5 text-green-600">
                <CheckCircle2 size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold">
                  {t('وقت الرد المعتاد', 'Typical Response Time')}
                </p>
                <p className="text-xs text-text-muted">
                  {t('خلال 24-48 ساعة', 'Within 24-48 hours')}
                </p>
              </div>
            </div>
          </div>

          {/* Download Resume */}
          <a
            href={resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center gap-3 rounded-xl border border-border bg-surface p-5 transition-all hover:border-primary/50 hover:shadow-md"
          >
            <div className="rounded-lg bg-primary-50 p-2.5 text-primary" aria-hidden="true">
              <Download size={18} />
            </div>
            <div>
              <p className="text-sm font-semibold">{t('السيرة الذاتية', 'Resume')}</p>
              <p className="text-xs text-text-muted">PDF</p>
            </div>
          </a>
        </div>
      </div>
    </div>
  )
}
