'use client'

import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Bot } from 'lucide-react'
import { useLocale } from '@/context/LocaleContext'
import { chat as api } from '@/lib/api'

export default function ChatWidget() {
  const { t, locale } = useLocale()
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string; failed?: boolean }[]>(() => {
    try {
      const raw = localStorage.getItem('chat_messages')
      if (!raw) return []
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed.filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string').slice(-50) : []
    } catch { return [] }
  })
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState<string | undefined>(() => {
    try { return localStorage.getItem('chat_session_id') || undefined } catch { return undefined }
  })
  const [failedMessage, setFailedMessage] = useState<string | null>(null)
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

  // Persist history across refreshes (last 50 messages).
  useEffect(() => {
    try { localStorage.setItem('chat_messages', JSON.stringify(messages.slice(-50))) } catch { /* private mode */ }
  }, [messages])

  // Focus input on open, return focus to FAB on close, Escape closes
  const wasOpen = useRef(false)
  useEffect(() => {
    if (isOpen) {
      wasOpen.current = true
      inputRef.current?.focus()
      const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsOpen(false) }
      document.addEventListener('keydown', onKey)
      return () => document.removeEventListener('keydown', onKey)
    } else if (wasOpen.current) {
      wasOpen.current = false
      fabRef.current?.focus()
    }
  }, [isOpen])

  const persistSession = (id: string) => {
    setSessionId(id)
    try { localStorage.setItem('chat_session_id', id) } catch { /* private mode */ }
  }

  const sendMessage = async (text: string) => {
    setLoading(true)
    setFailedMessage(null)
    try {
      const res = await api.send(text, sessionId)
      persistSession(res.data.sessionId)
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.reply }])
    } catch (err: any) {
      // Backend without GROQ_API_KEY answers 500 "not configured": retrying is
      // pointless, so explain and point to the contact form instead.
      if (/not configured|api key/i.test(err?.message || '')) {
        setMessages(prev => [...prev, { role: 'assistant', content: t('عذراً، خدمة المساعد غير مهيأة حالياً. يمكنك التواصل عبر نموذج الاتصال وسأرد عليك بنفسي.', 'Sorry, the assistant service is not configured right now. Please use the contact form and I will reply personally.') }])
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
        <div role="dialog" aria-modal="true" aria-label={t('المساعد الذكي', 'AI Assistant')} className={`fixed bottom-6 ${locale === 'ar' ? 'left-6' : 'right-6'} z-50 flex h-[500px] max-h-[80vh] w-[350px] max-w-[calc(100vw-48px)] flex-col overflow-hidden rounded-2xl border border-border bg-surface dark:bg-surface-dim shadow-2xl animate-fade-in-up motion-reduce:animate-none`}>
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
              <div className="text-center text-sm text-text-muted mt-10">
                {t('مرحباً! أنا مساعد طارق الذكي. كيف يمكنني مساعدتك اليوم؟ أو هل تود بدء مشروع جديد؟', 'Hello! I am Tareq\'s AI Assistant. How can I help you today? Or would you like to start a new project?')}
              </div>
            )}

            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm shadow-sm ${
                  m.role === 'user'
                    ? `bg-primary text-white ${locale === 'ar' ? 'rounded-bl-none' : 'rounded-br-none'}`
                    : `bg-surface dark:bg-surface border border-border text-text ${locale === 'ar' ? 'rounded-br-none' : 'rounded-bl-none'}`
                }`}>
                  {m.content}
                </div>
              </div>
            ))}

            {failedMessage && (
              <div role="alert" className="flex flex-col items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                <span>{t('تعذر إرسال الرسالة. تحقق من الاتصال ثم أعد المحاولة.', 'Message failed to send. Check your connection and retry.')}</span>
                <button type="button" onClick={handleRetry} disabled={loading} className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-50">
                  {t('إعادة المحاولة', 'Retry')}
                </button>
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
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-95 disabled:opacity-50 disabled:hover:scale-100 motion-reduce:transition-none"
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
