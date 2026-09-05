'use client'

import { useEffect, useRef, useState } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { testimonials as api } from '@/lib/api'
import type { Testimonial } from '@/lib/types'
import { Star, MessageSquare, ChevronLeft, ChevronRight, Pause, Play, Quote } from 'lucide-react'
import { TestimonialModal } from './TestimonialModal'

export function TestimonialsSection() {
  const { t, locale } = useLocale()
  const [items, setItems] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const touchX = useRef<number | null>(null)

  useEffect(() => {
    api.listPublic().then(res => {
      setItems(Array.isArray(res?.data) ? res.data : [])
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const goTo = (i: number) => {
    if (!items.length) return
    setExpanded(false)
    setCurrentIndex(((i % items.length) + items.length) % items.length)
  }
  const handleNext = () => setCurrentIndex((prev) => {
    setExpanded(false)
    return items.length ? (prev + 1) % items.length : 0
  })
  const handlePrev = () => setCurrentIndex((prev) => {
    setExpanded(false)
    return items.length ? (prev - 1 + items.length) % items.length : 0
  })

  // Touch swipe (direction mirrors the locale: swipe follows reading flow).
  const onTouchStart = (e: React.TouchEvent) => { touchX.current = e.touches[0].clientX }
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return
    const dx = e.changedTouches[0].clientX - touchX.current
    touchX.current = null
    if (Math.abs(dx) < 40) return
    const forward = locale === 'ar' ? dx > 0 : dx < 0
    if (forward) handleNext()
    else handlePrev()
  }

  // Auto-play slider (pauses on hover/focus, disabled with reduced motion)
  useEffect(() => {
    if (items.length <= 1 || isModalOpen || paused) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [items.length, isModalOpen, paused])

  if (loading) return (
    <section id="testimonials" className="mb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20" aria-label={t('آراء العملاء', 'Client Testimonials')}>
      <div className="mb-8 h-10 w-64 animate-pulse rounded-xl bg-surface-alt motion-reduce:animate-none" aria-hidden="true" />
      <div className="h-64 animate-pulse rounded-3xl bg-surface-alt motion-reduce:animate-none" aria-hidden="true" />
      <p className="sr-only">{t('جاري التحميل', 'Loading')}</p>
    </section>
  )

  if (items.length === 0) return (
    <section id="testimonials" className="mb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20">
       <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="text-3xl font-bold sm:text-4xl">{t('آراء العملاء', 'Client Testimonials')}</h2>
          <p className="mt-2 text-text-muted">{t('ماذا يقولون عن تجربتهم في العمل معي', 'What they say about working with me')}</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-white transition-all hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          {t('أضف تقييمك', 'Add Your Review')}
        </button>
      </div>
      <div className="rounded-2xl border border-dashed border-border bg-surface-alt py-12 text-center text-text-muted">
        <MessageSquare size={48} className="mx-auto mb-4 opacity-20" />
        <p>{t('كن أول من يشارك تقييمه!', 'Be the first to share your review!')}</p>
      </div>
      <TestimonialModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </section>
  )

  return (
    <section id="testimonials" className="mb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="text-3xl font-bold sm:text-4xl">{t('آراء العملاء', 'Client Testimonials')}</h2>
          <p className="mt-2 text-text-muted">{t('ماذا يقولون عن تجربتهم في العمل معي', 'What they say about working with me')}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            aria-label={paused ? t('تشغيل التبديل التلقائي', 'Play auto-rotate') : t('إيقاف التبديل التلقائي', 'Pause auto-rotate')}
            className="rounded-xl border border-border px-4 py-2.5 text-sm font-bold text-text-muted transition-all hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span className="flex items-center gap-1.5">
              {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
              {paused ? t('تشغيل', 'Play') : t('إيقاف', 'Pause')}
            </span>
          </button>
          <button onClick={() => setIsModalOpen(true)} className="rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 hover:bg-primary-dark hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none">
            {t('أضف تقييمك', 'Add Your Review')}
          </button>
        </div>
      </div>

      <div
        className="relative overflow-hidden rounded-3xl bg-surface p-6 sm:p-10 shadow-sm border border-border"
        role="region"
        aria-roledescription={t('عارض تقييمات', 'carousel')}
        aria-label={t('آراء العملاء', 'Client testimonials')}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* Background glow */}
        <div className="absolute -start-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-20 -end-20 h-64 w-64 rounded-full bg-secondary/10 blur-3xl" aria-hidden="true" />

        <div className="relative mx-auto max-w-3xl px-8 text-center sm:px-0" aria-live="off">
          <Quote size={48} className="mx-auto mb-6 fill-primary/10 text-primary opacity-60" aria-hidden="true" />

          <div key={currentIndex} className="flex min-h-[160px] flex-col justify-center animate-fade-in motion-reduce:animate-none">
            <blockquote className="mb-8">
              <p className={`text-lg sm:text-xl md:text-2xl font-medium leading-relaxed italic text-text ${expanded ? '' : 'line-clamp-5'}`}>
                "{items[currentIndex].content}"
              </p>
              {(items[currentIndex].content || '').length > 220 && (
                <button
                  onClick={() => setExpanded((v) => !v)}
                  aria-expanded={expanded}
                  className="mt-3 rounded text-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  {expanded ? t('عرض أقل', 'Show less') : t('عرض المزيد', 'Show more')}
                </button>
              )}
            </blockquote>

            <div className="flex flex-col items-center justify-center gap-2">
              <h4 className="font-bold text-lg">{items[currentIndex].name}</h4>
              {items[currentIndex].position && (
                <p className="text-sm text-text-muted font-medium">{items[currentIndex].position}</p>
              )}
              <div className="mt-2 flex gap-1 text-amber-500" role="img" aria-label={t(`التقييم ${items[currentIndex].rating} من 5`, `Rated ${items[currentIndex].rating} out of 5`)}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={16} aria-hidden="true" fill={i < items[currentIndex].rating ? 'currentColor' : 'none'} className={i < items[currentIndex].rating ? '' : 'text-gray-300'} />
                ))}
              </div>
            </div>
          </div>

          {items.length > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2" role="tablist" aria-label={t('اختيار التقييم', 'Choose testimonial')}>
              {items.map((item, i) => (
                <button
                  key={item.id}
                  role="tab"
                  aria-selected={i === currentIndex}
                  aria-label={t(`تقييم ${i + 1}: ${item.name}`, `Testimonial ${i + 1} by ${item.name}`)}
                  onClick={() => goTo(i)}
                  className={`h-2.5 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-primary motion-reduce:transition-none ${i === currentIndex ? 'w-7 bg-primary' : 'w-2.5 bg-border hover:bg-text-dim'}`}
                />
              ))}
            </div>
          )}
        </div>

        {items.length > 1 && (
          <div className="absolute inset-y-0 start-0 end-0 flex items-center justify-between px-2 sm:px-4 pointer-events-none">
            <button
              onClick={locale === 'ar' ? handleNext : handlePrev}
              aria-label={t('التقييم السابق', 'Previous testimonial')}
              className="pointer-events-auto flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-surface text-text-muted shadow-md transition-all hover:bg-primary hover:text-white hover:scale-110 focus-visible:outline-2 focus-visible:outline-primary motion-reduce:transition-none"
            >
              <ChevronLeft size={24} aria-hidden="true" />
            </button>
            <button
              onClick={locale === 'ar' ? handlePrev : handleNext}
              aria-label={t('التقييم التالي', 'Next testimonial')}
              className="pointer-events-auto flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-surface text-text-muted shadow-md transition-all hover:bg-primary hover:text-white hover:scale-110 focus-visible:outline-2 focus-visible:outline-primary motion-reduce:transition-none"
            >
              <ChevronRight size={24} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <TestimonialModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </section>
  )
}
