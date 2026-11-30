'use client'

import { useState, useEffect, useRef } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { testimonials as api } from '@/lib/api'
import { X, Star, CheckCircle } from 'lucide-react'

interface Props {
  isOpen: boolean
  onClose: () => void
}

export function TestimonialModal({ isOpen, onClose }: Props) {
  const { t } = useLocale()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [formError, setFormError] = useState('')

  const [name, setName] = useState('')
  const [position, setPosition] = useState('')
  const [content, setContent] = useState('')
  const [rating, setRating] = useState(5)
  const [hoverRating, setHoverRating] = useState(0)
  const timer = useRef<number | null>(null)
  const firstFieldRef = useRef<HTMLInputElement>(null)

  // Escape to close, overlay click handled below, scroll lock, initial focus,
  // focus trap, and focus return.
  const resetForm = () => {
    setSuccess(false)
    setFormError('')
    setName('')
    setPosition('')
    setContent('')
    setRating(5)
  }

  useEffect(() => {
    if (!isOpen) return
    // Reopening always starts fresh: without this, closing the thank-you
    // screen early leaves a stale success view and a bricked form.
    resetForm()
    const trigger = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onClose(); return }
      if (e.key === 'Tab') {
        const root = document.getElementById('testimonial-dialog')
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
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusId = window.setTimeout(() => firstFieldRef.current?.focus(), 50)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      window.clearTimeout(focusId)
      if (timer.current) window.clearTimeout(timer.current)
      trigger?.focus?.()
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    const cleanName = name.trim()
    const cleanContent = content.trim()
    if (cleanName.length < 2) {
      setFormError(t('الرجاء إدخال الاسم (حرفان على الأقل)', 'Please enter your name (at least 2 characters)'))
      return
    }
    if (cleanContent.length < 10) {
      setFormError(t('الرجاء كتابة رأيك (10 أحرف على الأقل)', 'Please write your review (at least 10 characters)'))
      return
    }
    setLoading(true)
    try {
      await api.createPublic({ name: cleanName, position: position.trim(), content: cleanContent, rating })
      setSuccess(true)
      timer.current = window.setTimeout(() => {
        onClose()
        resetForm()
      }, 3000)
    } catch (err: any) {
      setFormError(err?.message || t('حدث خطأ، حاول مرة أخرى', 'Something went wrong, please try again'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onMouseDown={(e) => { if (e.target === e.currentTarget && !success) onClose() }}
    >
      <div id="testimonial-dialog" role="dialog" aria-modal="true" aria-label={t('أضف تقييمك', 'Add Your Review')} className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-surface shadow-2xl animate-fade-in-up motion-reduce:animate-none">
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label={t('إغلاق', 'Close')}
          className="absolute end-4 top-4 z-10 rounded-full p-2 text-text-muted hover:bg-surface-alt hover:text-text transition-colors focus-visible:outline-2 focus-visible:outline-primary"
        >
          <X size={20} aria-hidden="true" />
        </button>

        {success ? (
          <div role="status" className="p-8 text-center">
            <CheckCircle size={64} aria-hidden="true" className="mx-auto mb-4 text-success animate-float motion-reduce:animate-none" />
            <h3 className="mb-2 text-2xl font-bold">{t('شكراً لك!', 'Thank You!')}</h3>
            <p className="text-text-muted">
              {t('تم إرسال تقييمك بنجاح. سيتم مراجعته وعرضه قريباً.', 'Your review has been submitted successfully. It will be reviewed and displayed soon.')}
            </p>
          </div>
        ) : (
          <div className="p-6 sm:p-8">
            <h2 className="mb-2 text-2xl font-bold">{t('أضف تقييمك', 'Add Your Review')}</h2>
            <p className="mb-6 text-sm text-text-muted">
              {t('رأيك يهمنا، شاركنا تجربتك بكل شفافية.', 'Your opinion matters, share your experience with us transparently.')}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4 text-start">
              <div className="flex flex-col gap-2">
                <span id="rating-label" className="text-sm font-semibold">{t('التقييم', 'Rating')}</span>
                <div
                  className="flex gap-1"
                  role="radiogroup"
                  aria-labelledby="rating-label"
                  onMouseLeave={() => setHoverRating(0)}
                  onKeyDown={(e) => {
                    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
                    e.preventDefault()
                    const dir = document.documentElement.dir === 'rtl' ? -1 : 1
                    const delta = (e.key === 'ArrowRight' ? 1 : -1) * dir
                    const next = Math.min(5, Math.max(1, rating + delta))
                    setRating(next)
                    document.getElementById(`tm-rate-${next}`)?.focus()
                  }}
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      id={`tm-rate-${star}`}
                      type="button"
                      role="radio"
                      aria-checked={rating === star}
                      tabIndex={rating === star ? 0 : -1}
                      aria-label={t(`تقييم ${star} من 5`, `Rate ${star} out of 5`)}
                      onMouseEnter={() => setHoverRating(star)}
                      onFocus={() => setHoverRating(star)}
                      onBlur={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      className="rounded p-1 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-primary motion-reduce:transition-none"
                    >
                      <Star
                        size={32}
                        aria-hidden="true"
                        className={`transition-colors ${
                          star <= (hoverRating || rating)
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-transparent text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="tm-name" className="mb-1 block text-sm font-semibold">{t('الاسم', 'Name')}</label>
                <input
                  id="tm-name"
                  ref={firstFieldRef}
                  required
                  type="text"
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface-alt p-3 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                  placeholder={t('اسمك الكريم', 'Your name')}
                />
              </div>

              <div>
                <label htmlFor="tm-position" className="mb-1 block text-sm font-semibold">{t('المنصب أو الشركة (اختياري)', 'Position or Company (Optional)')}</label>
                <input
                  id="tm-position"
                  type="text"
                  autoComplete="organization-title"
                  maxLength={150}
                  value={position}
                  onChange={e => setPosition(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface-alt p-3 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                  placeholder={t('مثال: مدير مشروع في شركة كذا', 'e.g., Project Manager at ABC')}
                />
              </div>

              <div>
                <label htmlFor="tm-content" className="mb-1 block text-sm font-semibold">{t('الرأي والتجربة', 'Review and Experience')}</label>
                <textarea
                  id="tm-content"
                  required
                  rows={4}
                  minLength={10}
                  maxLength={1000}
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  className="w-full resize-none rounded-xl border border-border bg-surface-alt p-3 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                  placeholder={t('اكتب رأيك هنا...', 'Write your review here...')}
                />
              </div>

              {formError && (
                <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-6 flex w-full items-center justify-center rounded-xl bg-primary py-3 font-bold text-white transition-all hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? t('جاري الإرسال...', 'Submitting...') : t('إرسال التقييم', 'Submit Review')}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
