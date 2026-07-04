'use client'

import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, Bot, User } from 'lucide-react'
import { useLocale } from '@/context/LocaleContext'
import { chat as api } from '@/lib/api'

export default function ChatWidget() {
  const { t, locale } = useLocale()
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState<string | undefined>()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, loading])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setLoading(true)

    try {
      const res = await api.send(userMessage, sessionId)
      setSessionId(res.data.sessionId)
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.reply }])
    } catch (err) {
      console.error(err)
      setMessages(prev => [...prev, { role: 'assistant', content: t('حدث خطأ، يرجى المحاولة لاحقاً.', 'An error occurred, please try again later.') }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 ${locale === 'ar' ? 'left-6' : 'right-6'} z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/30 transition-transform hover:scale-110 active:scale-95 ${isOpen ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}`}
      >
        <MessageCircle size={28} />
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className={`fixed bottom-6 ${locale === 'ar' ? 'left-6' : 'right-6'} z-50 flex h-[500px] max-h-[80vh] w-[350px] max-w-[calc(100vw-48px)] flex-col overflow-hidden rounded-2xl border border-border bg-white dark:bg-surface-dim shadow-2xl animate-fade-in-up`}>
          {/* Header */}
          <div className="flex items-center justify-between bg-primary p-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
                <Bot size={20} />
              </div>
              <div>
                <h3 className="font-bold">{t('المساعد الذكي', 'AI Assistant')}</h3>
                <p className="text-xs text-white/80">{t('يجيب عن أسئلتك ويجمع متطلباتك', 'Answers questions & gathers requirements')}</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="rounded-full p-2 text-white/80 hover:bg-white/10 hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-surface-alt dark:bg-surface-dim">
            {messages.length === 0 && (
              <div className="text-center text-sm text-text-muted mt-10">
                {t('مرحباً! أنا مساعد طارق الذكي. كيف يمكنني مساعدتك اليوم؟ أو هل تود بدء مشروع جديد؟', 'Hello! I am Tareq\'s AI Assistant. How can I help you today? Or would you like to start a new project?')}
              </div>
            )}
            
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? (locale === 'ar' ? 'justify-end' : 'justify-end') : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm shadow-sm ${
                  m.role === 'user'
                    ? 'bg-primary text-white rounded-br-none'
                    : 'bg-white dark:bg-surface border border-border text-text rounded-bl-none'
                }`}>
                  {m.content}
                </div>
              </div>
            ))}
            
            {loading && (
              <div className="flex justify-start">
                <div className="max-w-[85%] rounded-2xl rounded-bl-none border border-border bg-white dark:bg-surface px-4 py-3 shadow-sm">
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
          <form onSubmit={handleSend} className="border-t border-border bg-white p-3">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder={t('اكتب رسالتك...', 'Type a message...')}
                className="flex-1 rounded-full border border-border bg-surface-alt px-4 py-2.5 text-sm text-text focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
              >
                <Send size={18} className={locale === 'ar' ? '-ml-1 rotate-180' : 'ml-1'} />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}
