'use client'

import { useState } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { testimonials as api } from '@/lib/api'
import { X, Star, CheckCircle } from 'lucide-react'

interface Props {
  isOpen: boolean
  onClose: () => void
}

export function TestimonialModal({ isOpen, onClose }: Props) {
  const { t, locale } = useLocale()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  
  const [name, setName] = useState('')
  const [position, setPosition] = useState('')
  const [content, setContent] = useState('')
  const [rating, setRating] = useState(5)
  const [hoverRating, setHoverRating] = useState(0)

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.createPublic({ name, position, content, rating })
      setSuccess(true)
      setTimeout(() => {
        onClose()
        setSuccess(false)
        setName('')
        setPosition('')
        setContent('')
        setRating(5)
      }, 3000)
    } catch (err) {
      console.error(err)
      alert(locale === 'ar' ? 'حدث خطأ، حاول مرة أخرى' : 'Error occurred, try again')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl animate-fade-in-up">
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full p-2 text-text-muted hover:bg-surface-alt hover:text-text transition-colors"
        >
          <X size={20} />
        </button>

        {success ? (
          <div className="p-8 text-center">
            <CheckCircle size={64} className="mx-auto mb-4 text-success animate-float" />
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
                <label className="text-sm font-semibold">{t('التقييم', 'Rating')}</label>
                <div className="flex gap-1" onMouseLeave={() => setHoverRating(0)}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onClick={() => setRating(star)}
                      className="p-1 transition-transform hover:scale-110 focus:outline-none"
                    >
                      <Star
                        size={32}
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
                <label className="mb-1 block text-sm font-semibold">{t('الاسم', 'Name')}</label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface-alt p-3 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                  placeholder={t('اسمك الكريم', 'Your name')}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">{t('المنصب أو الشركة (اختياري)', 'Position or Company (Optional)')}</label>
                <input
                  type="text"
                  value={position}
                  onChange={e => setPosition(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface-alt p-3 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                  placeholder={t('مثال: مدير مشروع في شركة كذا', 'e.g., Project Manager at ABC')}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">{t('الرأي والتجربة', 'Review and Experience')}</label>
                <textarea
                  required
                  rows={4}
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  className="w-full resize-none rounded-xl border border-border bg-surface-alt p-3 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                  placeholder={t('اكتب رأيك هنا...', 'Write your review here...')}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-6 flex w-full items-center justify-center rounded-xl bg-primary py-3 font-bold text-white transition-all hover:bg-primary-dark disabled:opacity-70 disabled:cursor-not-allowed"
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
