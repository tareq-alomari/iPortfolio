'use client'

import { useState } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { Share2, Link2, Check } from 'lucide-react'

interface ShareButtonsProps {
  title: string
  text: string
}

/**
 * Share row for detail pages: native share sheet where supported,
 * clipboard + direct intents otherwise. URL is always the live page URL,
 * whose unfurl (title/description/logo) comes from the route metadata.
 */
export function ShareButtons({ title, text }: ShareButtonsProps) {
  const { t } = useLocale()
  const [copied, setCopied] = useState(false)

  const pageUrl = () => (typeof window !== 'undefined' ? window.location.href.split('#')[0] : '')

  const handleShare = async () => {
    const url = pageUrl()
    if (!url) return
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> }
    if (typeof nav.share === 'function') {
      try {
        await nav.share({ title, text, url })
        return
      } catch (err: any) {
        if (err?.name === 'AbortError') return // user dismissed the sheet
      }
    }
    await copyLink(url)
  }

  const copyLink = async (url?: string) => {
    const target = url ?? pageUrl()
    if (!target) return
    try {
      await navigator.clipboard.writeText(target)
    } catch {
      try {
        const ta = document.createElement('textarea')
        ta.value = target
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        ta.remove()
      } catch {
        return
      }
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const shareUrl = pageUrl()
  const enc = encodeURIComponent
  const intents = [
    { label: 'WhatsApp', href: `https://wa.me/?text=${enc(`${title}\n${text}\n${shareUrl}`)}` },
    { label: 'X', href: `https://twitter.com/intent/tweet?text=${enc(title)}&url=${enc(shareUrl)}` },
    { label: 'Telegram', href: `https://t.me/share/url?url=${enc(shareUrl)}&text=${enc(`${title}\n${text}`)}` },
    { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${enc(shareUrl)}` },
  ]

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleShare}
        className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary-dark hover:shadow-xl hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:translate-y-0 motion-reduce:transition-none"
      >
        <Share2 size={16} aria-hidden="true" />
        {t('مشاركة', 'Share')}
      </button>
      <button
        type="button"
        onClick={() => copyLink()}
        aria-live="polite"
        className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium transition-all hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary motion-reduce:transition-none"
      >
        {copied
          ? <Check size={16} aria-hidden="true" className="text-green-600" />
          : <Link2 size={16} aria-hidden="true" />}
        {copied ? t('تم النسخ', 'Copied') : t('نسخ الرابط', 'Copy link')}
      </button>
      {intents.map((s) => (
        <a
          key={s.label}
          href={s.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t(`مشاركة عبر ${s.label}`, `Share on ${s.label}`)}
          className="rounded-xl border border-border px-3.5 py-2.5 text-xs font-semibold text-text-muted transition-all hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
        >
          {s.label}
        </a>
      ))}
    </div>
  )
}
