'use client'

import { useEffect, useState } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { testimonials as api } from '@/lib/api'
import type { Testimonial } from '@/lib/types'
import { Star, MessageSquare, UserCircle2, ChevronLeft, ChevronRight } from 'lucide-react'
import { TestimonialModal } from './TestimonialModal'

export function TestimonialsSection() {
  const { t, locale } = useLocale()
  const [items, setItems] = useState<Testimonial[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    api.listPublic().then(res => {
      setItems(res.data)
    }).catch(console.error)
  }, [])

  const handleNext = () => setCurrentIndex((prev) => (prev + 1) % items.length)
  const handlePrev = () => setCurrentIndex((prev) => (prev - 1 + items.length) % items.length)

  // Auto-play slider
  useEffect(() => {
    if (items.length <= 1 || isModalOpen) return
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [items.length, isModalOpen])

  if (items.length === 0) return (
    <section className="mb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
       <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="text-3xl font-bold sm:text-4xl">{t('آراء العملاء', 'Client Testimonials')}</h2>
          <p className="mt-2 text-text-muted">{t('ماذا يقولون عن تجربتهم في العمل معي', 'What they say about working with me')}</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-white transition-all hover:bg-primary-dark">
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
    <section className="mb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="text-3xl font-bold sm:text-4xl">{t('آراء العملاء', 'Client Testimonials')}</h2>
          <p className="mt-2 text-text-muted">{t('ماذا يقولون عن تجربتهم في العمل معي', 'What they say about working with me')}</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 hover:bg-primary-dark hover:shadow-xl">
          {t('أضف تقييمك', 'Add Your Review')}
        </button>
      </div>

      <div className="relative overflow-hidden rounded-3xl bg-white p-6 sm:p-10 shadow-sm border border-border">
        {/* Background glow */}
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-secondary/10 blur-3xl" />
        
        <div className="relative mx-auto max-w-3xl text-center">
          <MessageSquare size={48} className="mx-auto mb-6 text-primary opacity-20" />
          
          <div className="min-h-[160px] flex flex-col justify-center animate-fade-in">
            <p className="mb-8 text-lg sm:text-xl md:text-2xl font-medium leading-relaxed italic text-text">
              "{items[currentIndex].content}"
            </p>
            
            <div className="flex flex-col items-center justify-center gap-2">
              <h4 className="font-bold text-lg">{items[currentIndex].name}</h4>
              {items[currentIndex].position && (
                <p className="text-sm text-text-muted font-medium">{items[currentIndex].position}</p>
              )}
              <div className="mt-2 flex gap-1 text-amber-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={16} fill={i < items[currentIndex].rating ? 'currentColor' : 'none'} className={i < items[currentIndex].rating ? '' : 'text-gray-300'} />
                ))}
              </div>
            </div>
          </div>
        </div>

        {items.length > 1 && (
          <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between px-2 sm:px-4 pointer-events-none">
            <button 
              onClick={locale === 'ar' ? handleNext : handlePrev} 
              className="pointer-events-auto flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white text-text-muted shadow-md transition-all hover:bg-primary hover:text-white hover:scale-110"
            >
              <ChevronRight className={locale === 'ar' ? 'rotate-180' : ''} size={24} />
            </button>
            <button 
              onClick={locale === 'ar' ? handlePrev : handleNext} 
              className="pointer-events-auto flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white text-text-muted shadow-md transition-all hover:bg-primary hover:text-white hover:scale-110"
            >
              <ChevronLeft className={locale === 'ar' ? 'rotate-180' : ''} size={24} />
            </button>
          </div>
        )}
      </div>

      <TestimonialModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </section>
  )
}
