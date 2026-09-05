'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { MessageCircle, X, Send, Bot, CalendarCheck, Briefcase } from 'lucide-react'
import { useLocale } from '@/context/LocaleContext'
import {
  chat as api,
  settings as settingsApi,
  resolveImage,
  socialsFromSettings,
  DEFAULT_SOCIALS,
  type ChatAction,
  type SocialLinks,
} from '@/lib/api'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  failed?: boolean
  actions?: ChatAction[]
}

const STARTERS = [
  { key: 'book', labelAr: 'احجز استشارة', labelEn: 'Book a consultation', textAr: 'أريد حجز استشارة', textEn: 'I want to book a consultation' },
  { key: 'project', labelAr: 'اطلب مشروع', labelEn: 'Request a project', textAr: 'أريد طلب مشروع جديد', textEn: 'I want to request a new project' },
  { key: 'projects', labelAr: 'مشاريعي', labelEn: 'My projects', textAr: 'أرني مشاريع طارق', textEn: 'Show me Tareq\u2019s projects' },
  { key: 'socials', labelAr: 'تواصل معي', labelEn: 'Contact info', textAr: 'ما هي وسائل التواصل مع طارق؟', textEn: 'How can I contact Tareq?' },
] as const

export default function ChatWidget() {
  const { t, locale } = useLocale()
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = sessionStorage.getItem('chat_messages')
      if (!raw) return []
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed.filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string').slice(-50) : []
    } catch { return [] }
  })
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState<string | undefined>(() => {
    try { return sessionStorage.getItem('chat_session_id') || undefined } catch { return undefined }
  })
  const [failedMessage, setFailedMessage] = useState<string | null>(null)
  const [socials, setSocials] = useState<SocialLinks>(DEFAULT_SOCIALS)
  const [openFormFor, setOpenFormFor] = useState<number | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const fabRef = useRef<HTMLButtonElement>(null)

  const scrollToBottom = () => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    messagesEndRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, loading])

  // Tab-session only: history survives refreshes but vanishes when the tab
  // closes (sessionStorage). Last 50 messages.
  useEffect(() => {
    try { sessionStorage.setItem('chat_messages', JSON.stringify(messages.slice(-50))) } catch { /* private mode */ }
  }, [messages])

  // Load contact links once (for the socials action card).
  const socialsLoaded = useRef(false)
  useEffect(() => {
    if (!isOpen || socialsLoaded.current) return
    socialsLoaded.current = true
    settingsApi.get()
      .then((s) => setSocials(socialsFromSettings(s)))
      .catch(() => {})
  }, [isOpen])

  // Focus input on open, trap Tab inside the dialog, return focus to FAB on close.
  const wasOpen = useRef(false)
  useEffect(() => {
    if (isOpen) {
      wasOpen.current = true
      inputRef.current?.focus()
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') { setIsOpen(false); return }
        if (e.key !== 'Tab') return
        const root = document.getElementById('chat-dialog')
        if (!root) return
        const focusables = Array.from(
          root.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
        ).filter((el) => el.offsetParent !== null)
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
      document.addEventListener('keydown', onKey)
      return () => document.removeEventListener('keydown', onKey)
    } else if (wasOpen.current) {
      wasOpen.current = false
      fabRef.current?.focus()
    }
  }, [isOpen])

  const persistSession = (id: string) => {
    setSessionId(id)
    try { sessionStorage.setItem('chat_session_id', id) } catch { /* private mode */ }
  }

  const sendMessage = async (text: string) => {
    setLoading(true)
    setFailedMessage(null)
    try {
      const res = await api.send(text, sessionId)
      persistSession(res.data.sessionId)
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.reply, actions: res.data.actions }])
    } catch (err: any) {
      // Backend without GROQ_API_KEY answers 500 "not configured": retrying is
      // pointless, so explain and point to the contact form instead.
      if (/not configured|api key/i.test(err?.message || '')) {
        // No session exists in this path, so the lead form can never open —
        // offer the contact-links card instead of a dead end.
        setMessages(prev => [...prev, { role: 'assistant', content: t('عذراً، خدمة المساعد غير مهيأة حالياً. يمكنك التواصل عبر نموذج الاتصال وسأرد عليك بنفسي.', 'Sorry, the assistant service is not configured right now. Please use the contact form and I will reply personally.'), actions: [{ type: 'socials' }] }])
      } else {
        setFailedMessage(text)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    await sendMessage(userMessage)
  }

  const handleRetry = async () => {
    if (!failedMessage || loading) return
    const text = failedMessage
    setFailedMessage(null)
    await sendMessage(text)
  }

  const sendPreset = async (text: string) => {
    if (loading) return
    setMessages(prev => [...prev, { role: 'user', content: text }])
    await sendMessage(text)
  }

  const pushNote = (content: string) => {
    setOpenFormFor(null)
    setMessages(prev => [...prev, { role: 'assistant', content }])
  }

  const close = () => setIsOpen(false)

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button
          ref={fabRef}
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={t('فتح المحادثة', 'Open chat')}
          className={`fixed bottom-6 ${locale === 'ar' ? 'left-6' : 'right-6'} z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/30 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-95 motion-reduce:transition-none`}
        >
          <MessageCircle size={28} aria-hidden="true" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div id="chat-dialog" role="dialog" aria-modal="true" aria-label={t('المساعد الذكي', 'AI Assistant')} className={`fixed bottom-6 ${locale === 'ar' ? 'left-6' : 'right-6'} z-50 flex h-[500px] max-h-[80vh] w-[350px] max-w-[calc(100vw-48px)] flex-col overflow-hidden rounded-2xl border border-border bg-surface dark:bg-surface-dim shadow-2xl animate-fade-in-up motion-reduce:animate-none`}>
          {/* Header */}
          <div className="flex items-center justify-between bg-primary p-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
                <Bot size={20} aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-bold">{t('المساعد الذكي', 'AI Assistant')}</h3>
                <p className="text-xs text-white/80">{t('يجيب عن أسئلتك ويجمع متطلباتك', 'Answers questions & gathers requirements')}</p>
              </div>
            </div>
            <button type="button" onClick={close} aria-label={t('إغلاق المحادثة', 'Close chat')} className="rounded-full p-2 text-white/80 hover:bg-white/10 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-white">
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          {/* Messages */}
          <div role="log" aria-live="polite" aria-label={t('سجل المحادثة', 'Conversation history')} className="flex-1 overflow-y-auto p-4 space-y-4 bg-surface-alt dark:bg-surface-dim">
            {messages.length === 0 && !failedMessage && (
              <div className="mt-10">
                <p className="text-center text-sm text-text-muted">
                  {t('مرحباً! أنا مساعد طارق الذكي. كيف يمكنني مساعدتك اليوم؟', 'Hello! I am Tareq\u2019s AI Assistant. How can I help you today?')}
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {STARTERS.map((s) => (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => sendPreset(locale === 'ar' ? s.textAr : s.textEn)}
                      disabled={loading}
                      className="rounded-full border border-primary/30 bg-primary/5 px-3.5 py-1.5 text-xs font-semibold text-primary transition-all hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50 motion-reduce:transition-none"
                    >
                      {locale === 'ar' ? s.labelAr : s.labelEn}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <div key={i}>
                <div className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm shadow-sm ${
                    m.role === 'user'
                      ? `bg-primary text-white ${locale === 'ar' ? 'rounded-bl-none' : 'rounded-br-none'}`
                      : `bg-surface dark:bg-surface border border-border text-text ${locale === 'ar' ? 'rounded-br-none' : 'rounded-bl-none'}`
                  }`}>
                    <span className="whitespace-pre-wrap">{m.content}</span>
                  </div>
                </div>
                {m.role === 'assistant' && (m.actions || []).map((a, ai) => (
                  <ActionCard
                    key={`${i}-${ai}`}
                    action={a}
                    locale={locale}
                    t={t}
                    socials={socials}
                    sessionId={sessionId}
                    formOpen={openFormFor === i}
                    onOpenForm={() => setOpenFormFor(i)}
                    onCloseForm={() => setOpenFormFor(null)}
                    onDone={pushNote}
                  />
                ))}
              </div>
            ))}

            {failedMessage && (
              <div role="alert" className="flex flex-col items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                <span>{t('تعذر إرسال الرسالة. تحقق من الاتصال ثم أعد المحاولة.', 'Message failed to send. Check your connection and retry.')}</span>
                <div className="flex gap-2">
                  <button type="button" onClick={handleRetry} disabled={loading} className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-50">
                    {t('إعادة المحاولة', 'Retry')}
                  </button>
                  <Link href="/contact" onClick={close} className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600">
                    {t('نموذج التواصل', 'Contact form')}
                  </Link>
                </div>
              </div>
            )}
            
            {loading && (
              <div className="flex justify-start">
                <div className="max-w-[85%] rounded-2xl rounded-bl-none border border-border bg-surface dark:bg-surface px-4 py-3 shadow-sm">
                  <div className="flex gap-1.5">
                    <div className="h-2 w-2 animate-bounce rounded-full bg-primary/40" />
                    <div className="h-2 w-2 animate-bounce rounded-full bg-primary/60" style={{ animationDelay: '0.2s' }} />
                    <div className="h-2 w-2 animate-bounce rounded-full bg-primary" style={{ animationDelay: '0.4s' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="border-t border-border bg-surface dark:bg-surface p-3">
            <div className="flex items-center gap-2">
              <label htmlFor="chat-input" className="sr-only">{t('اكتب رسالتك', 'Type your message')}</label>
              <input
                id="chat-input"
                ref={inputRef}
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                maxLength={1000}
                placeholder={t('اكتب رسالتك...', 'Type a message...')}
                className="flex-1 rounded-full border border-border bg-surface-alt px-4 py-2.5 text-sm text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label={t('إرسال', 'Send')}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-white transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-95 disabled:opacity-50 disabled:hover:scale-100 motion-reduce:transition-none"
              >
                <Send size={18} aria-hidden="true" className={locale === 'ar' ? 'rotate-180' : ''} />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}

type TFn = (ar: string, en: string) => string

function ActionCard({ action, locale, t, socials, sessionId, formOpen, onOpenForm, onCloseForm, onDone }: {
  action: ChatAction
  locale: 'ar' | 'en'
  t: TFn
  socials: SocialLinks
  sessionId: string | undefined
  formOpen: boolean
  onOpenForm: () => void
  onCloseForm: () => void
  onDone: (msg: string) => void
}) {
  if (action.type === 'book' || action.type === 'project') {
    const isBook = action.type === 'book'
    const kind = isBook ? 'consultation' : 'project'
    if (formOpen) {
      return (
        <div className="mt-2 flex justify-start">
          <LeadForm kind={kind} sessionId={sessionId} locale={locale} t={t} onCancel={onCloseForm} onDone={onDone} />
        </div>
      )
    }
    return (
      <div className="mt-2 flex justify-start">
        <button
          type="button"
          onClick={onOpenForm}
          className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-bold text-white shadow-md shadow-primary/30 transition-all hover:shadow-lg hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-95 motion-reduce:transition-none"
        >
          {isBook ? <CalendarCheck size={15} aria-hidden="true" /> : <Briefcase size={15} aria-hidden="true" />}
          {isBook ? t('احجز استشارتك الآن', 'Book your consultation') : t('اطلب مشروعك الآن', 'Request your project')}
        </button>
      </div>
    )
  }

  if (action.type === 'socials') {
    const links = [
      { label: t('واتساب', 'WhatsApp'), href: socials.whatsapp },
      { label: 'GitHub', href: socials.github },
      { label: 'LinkedIn', href: socials.linkedin },
      { label: t('البريد', 'Email'), href: `mailto:${socials.email}` },
    ]
    return (
      <div className="mt-2 flex justify-start">
        <div className="grid max-w-[85%] grid-cols-2 gap-1.5">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target={l.href.startsWith('mailto:') ? undefined : '_blank'}
              rel="noopener noreferrer"
              className="rounded-xl border border-border bg-surface px-3 py-2 text-center text-xs font-semibold text-text transition-all hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
            >
              {l.label}
            </a>
          ))}
        </div>
      </div>
    )
  }

  // action.type === 'projects'
  const list = action.projects || []
  return (
    <div className="mt-2 flex justify-start">
      <div className="w-full max-w-[85%] space-y-1.5">
        {list.map((p) => {
          const cover = resolveImage(p.cover_image)
          return (
            <Link
              key={p.slug}
              href={`/projects/${p.slug}`}
              className="group flex items-center gap-2.5 rounded-xl border border-border bg-surface p-2 text-start transition-all hover:border-primary/50 hover:shadow-md focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span className="flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-alt text-xs font-bold text-primary" aria-hidden="true">
                {cover ? (
                  <Image unoptimized src={cover} alt="" width={112} height={88} className="h-full w-full object-cover" />
                ) : (
                  (locale === 'ar' ? p.title_ar : p.title_en).charAt(0)
                )}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-bold transition-colors group-hover:text-primary">
                  {locale === 'ar' ? p.title_ar : p.title_en}
                </span>
                <span className="block truncate text-[11px] text-text-muted">
                  {locale === 'ar' ? (p.brief_ar || p.brief_en) : (p.brief_en || p.brief_ar)}
                </span>
              </span>
            </Link>
          )
        })}
        <Link
          href="/projects"
          className="block rounded-xl px-2 py-1.5 text-center text-xs font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
        >
          {t('عرض كل المشاريع', 'View all projects')}
        </Link>
      </div>
    </div>
  )
}

function LeadForm({ kind, sessionId, locale, t, onCancel, onDone }: {
  kind: 'consultation' | 'project'
  sessionId: string | undefined
  locale: 'ar' | 'en'
  t: TFn
  onCancel: () => void
  onDone: (msg: string) => void
}) {
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [details, setDetails] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const isBook = kind === 'consultation'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    const cleanName = name.trim()
    const cleanContact = contact.trim()
    if (cleanName.length < 2) {
      setFormError(t('الرجاء إدخال الاسم (حرفان على الأقل)', 'Please enter your name (at least 2 characters)'))
      return
    }
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanContact)
    const phoneOk = /[+\d][\d\s-]{6,}/.test(cleanContact)
    if (!emailOk && !phoneOk) {
      setFormError(t('أدخل بريداً إلكترونياً أو رقم هاتف صحيحاً', 'Enter a valid email or phone number'))
      return
    }
    if (!sessionId) {
      setFormError(t('انتهت الجلسة. حدّث الصفحة وحاول مجدداً.', 'Session expired. Refresh and try again.'))
      return
    }
    setSaving(true)
    try {
      await api.submitLead({ sessionId, name: cleanName, contact: cleanContact, kind, details: details.trim() })
      onDone(isBook
        ? t('تم استلام طلب الاستشارة بنجاح! سيتواصل معك طارق قريباً.', 'Consultation request received! Tareq will contact you soon.')
        : t('تم استلام طلب مشروعك بنجاح! سيتواصل معك طارق قريباً.', 'Project request received! Tareq will contact you soon.'))
    } catch (err: any) {
      setFormError(err?.message || t('تعذر الإرسال. حاول مجدداً.', 'Could not send. Please try again.'))
    } finally {
      setSaving(false)
    }
  }

  const inputCls = 'w-full rounded-lg border border-border bg-surface-alt px-3 py-2 text-xs outline-none focus:border-primary focus:ring-2 focus:ring-primary/20'

  return (
    <div className="w-full max-w-[85%] rounded-2xl border border-primary/25 bg-surface p-3 shadow-md">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-bold">
        {isBook
          ? <CalendarCheck size={14} aria-hidden="true" className="text-primary" />
          : <Briefcase size={14} aria-hidden="true" className="text-primary" />}
        {isBook ? t('حجز استشارة', 'Book a consultation') : t('طلب مشروع', 'Request a project')}
      </p>
      <form onSubmit={handleSubmit} className="space-y-2">
        <div>
          <label htmlFor={`lead-name-${kind}`} className="mb-0.5 block text-[11px] font-semibold text-text-muted">{t('الاسم', 'Name')}</label>
          <input
            id={`lead-name-${kind}`}
            required minLength={2} maxLength={100} autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('اسمك الكريم', 'Your name')}
            className={inputCls}
            dir={locale === 'ar' ? 'rtl' : 'ltr'}
          />
        </div>
        <div>
          <label htmlFor={`lead-contact-${kind}`} className="mb-0.5 block text-[11px] font-semibold text-text-muted">{t('البريد أو الهاتف', 'Email or phone')}</label>
          <input
            id={`lead-contact-${kind}`}
            required maxLength={254} autoComplete="email"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder={t('example@mail.com / +967...', 'example@mail.com / +967...')}
            className={inputCls}
            dir="ltr"
          />
        </div>
        <div>
          <label htmlFor={`lead-details-${kind}`} className="mb-0.5 block text-[11px] font-semibold text-text-muted">
            {isBook ? t('موضوع الاستشارة (اختياري)', 'Consultation topic (optional)') : t('نبذة عن المشروع (اختياري)', 'Project brief (optional)')}
          </label>
          <textarea
            id={`lead-details-${kind}`}
            rows={2} maxLength={1000}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder={isBook ? t('عن ماذا تريد الاستشارة؟', 'What is the consultation about?') : t('فكرة المشروع باختصار...', 'Your project idea in brief...')}
            className={`${inputCls} resize-none`}
          />
        </div>
        {formError && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] text-red-600">
            {formError}
          </p>
        )}
        <div className="flex gap-1.5">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 rounded-lg bg-primary px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
          >
            {saving ? t('جاري الإرسال...', 'Sending...') : t('تأكيد', 'Confirm')}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="rounded-lg border border-border px-3 py-2 text-xs font-medium transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50"
          >
            {t('إلغاء', 'Cancel')}
          </button>
        </div>
      </form>
    </div>
  )
}
