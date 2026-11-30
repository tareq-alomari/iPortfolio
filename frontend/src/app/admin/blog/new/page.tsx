'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { blog as api } from '@/lib/api'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { ArrowLeft, RefreshCw, Eye } from 'lucide-react'
import { ImageUploader } from '@/components/ImageUploader'
import ReactMarkdown from 'react-markdown'
import { slugify } from '@/lib/slugify'
import { useDirtyGuard, confirmDiscard } from '@/hooks/useDirtyGuard'

export default function NewBlogPostPage() {
  const router = useRouter()
  const { t } = useLocale()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [dirty, setDirty] = useState(false)
  useDirtyGuard(dirty)
  const [previewLang, setPreviewLang] = useState<'en' | 'ar'>('ar')
  const [form, setForm] = useState({
    title_en: '', title_ar: '', slug: '',
    excerpt_en: '', excerpt_ar: '',
    content_en: '', content_ar: '',
    cover_image: '', tags: '',
    published: false,
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    setDirty(true)
    setForm((prev) => {
      const next = { ...prev, [name]: val }
      if (name === 'title_en' && prev.slug === slugify(prev.title_en)) {
        next.slug = slugify(val as string)
      }
      return next
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await api.create({
        ...form,
        tags: form.tags ? form.tags.split(',').map((s) => s.trim()).filter(Boolean) : [],
      })
      setDirty(false)
      router.push('/admin/blog')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const inputCls = 'w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20'
  const labelCls = 'mb-1 block text-sm font-medium'

  const regenerateSlug = () => {
    const s = slugify(form.title_en || form.title_ar)
    if (s) { setDirty(true); setForm((prev) => ({ ...prev, slug: s })); setError('') }
    else setError(t('تعذر توليد الرابط من العنوان العربي — أدخل رابطاً لاتينياً يدوياً', 'Could not generate a slug from an Arabic title — enter a latin slug manually'))
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <Link href="/admin/blog" aria-label={t('عودة للمدونة', 'Back to blog')} className="rounded p-1 text-text-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-primary rtl:rotate-180"><ArrowLeft size={20} aria-hidden="true" /></Link>
        <h1 className="text-2xl font-bold">{t('مقال جديد', 'New Blog Post')}</h1>
      </div>

      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>}

      <form onSubmit={handleSubmit} className="rounded-xl border border-border p-4 lg:p-6">
        <fieldset className="mb-6 rounded-lg border border-border p-4">
          <legend className="px-2 text-sm font-semibold text-primary">{t('الإنجليزية', 'English')}</legend>
          <div className="grid gap-4">
            <div>
              <label htmlFor="nb-title-en" className={labelCls}>{t('العنوان *', 'Title *')}</label>
              <input id="nb-title-en" required name="title_en" value={form.title_en} onChange={handleChange} className={inputCls} />
            </div>
            <div>
              <label htmlFor="nb-excerpt-en" className={labelCls}>{t('ملخص', 'Excerpt')}</label>
              <textarea id="nb-excerpt-en" name="excerpt_en" value={form.excerpt_en} onChange={handleChange} className={inputCls} rows={2} />
            </div>
            <div>
              <label htmlFor="nb-content-en" className={labelCls}>{t('المحتوى', 'Content')}</label>
              <textarea id="nb-content-en" name="content_en" value={form.content_en} onChange={handleChange} className={inputCls} rows={10} />
            </div>
          </div>
        </fieldset>

        <fieldset className="mb-6 rounded-lg border border-border p-4">
          <legend className="px-2 text-sm font-semibold text-primary">{t('العربية', 'Arabic')}</legend>
          <div className="grid gap-4">
            <div>
              <label htmlFor="nb-title-ar" className={labelCls}>{t('العنوان *', 'Title *')}</label>
              <input id="nb-title-ar" required name="title_ar" value={form.title_ar} onChange={handleChange} className={inputCls} />
            </div>
            <div>
              <label htmlFor="nb-excerpt-ar" className={labelCls}>{t('ملخص', 'Excerpt')}</label>
              <textarea id="nb-excerpt-ar" name="excerpt_ar" value={form.excerpt_ar} onChange={handleChange} className={inputCls} rows={2} />
            </div>
            <div>
              <label htmlFor="nb-content-ar" className={labelCls}>{t('المحتوى', 'Content')}</label>
              <textarea id="nb-content-ar" name="content_ar" value={form.content_ar} onChange={handleChange} className={inputCls} rows={10} />
            </div>
          </div>
        </fieldset>

        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="nb-slug" className={labelCls}>{t('الرابط *', 'Slug *')}</label>
            <div className="flex gap-2">
              <input id="nb-slug" required name="slug" value={form.slug} onChange={handleChange} placeholder={t('مشاركتي', 'my-post')} dir="ltr"
                className={`${inputCls} flex-1`} pattern="^[a-z0-9-]+$" title={t('أحرف صغيرة وأرقام وواصلات', 'Lowercase letters, numbers, hyphens')} />
              <button type="button" onClick={regenerateSlug} title={t('توليد من العنوان', 'Regenerate from title')} aria-label={t('توليد الرابط من العنوان', 'Regenerate slug from title')}
                className="shrink-0 rounded-lg border border-border px-3 text-text-muted transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">
                <RefreshCw size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="nb-tags" className={labelCls}>{t('الوسوم (مفصولة بفواصل)', 'Tags (comma-separated)')}</label>
            <input id="nb-tags" name="tags" value={form.tags} onChange={handleChange} placeholder={t('تقنية, جافاسكريبت, ويب', 'tech, javascript, web')} className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <ImageUploader
              value={form.cover_image}
              onChange={(url) => { setDirty(true); setForm({ ...form, cover_image: url }) }}
              label={t('صورة الغلاف', 'Cover Image')}
            />
          </div>
        </div>

        <div className="mb-4 overflow-hidden rounded-xl border border-border">
          <div className="flex items-center gap-2 border-b border-border bg-surface-alt/50 p-2" role="tablist" aria-label={t('معاينة المحتوى', 'Content preview')}>
            <Eye size={14} aria-hidden="true" className="ms-2 text-text-muted" />
            {(['ar', 'en'] as const).map((l) => (
              <button
                key={l}
                type="button"
                role="tab"
                aria-selected={previewLang === l}
                onClick={() => setPreviewLang(l)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
                  previewLang === l ? 'bg-primary text-white' : 'text-text-muted hover:text-text'
                }`}
              >
                {l === 'ar' ? 'العربية' : 'English'}
              </button>
            ))}
          </div>
          <div className="prose max-w-none overflow-hidden p-4 text-sm" role="tabpanel">
            <ReactMarkdown>
              {previewLang === 'en'
                ? (form.content_en || t('لا يوجد محتوى للمعاينة', 'Nothing to preview yet'))
                : (form.content_ar || t('لا يوجد محتوى للمعاينة', 'Nothing to preview yet'))}
            </ReactMarkdown>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex items-center gap-2 text-sm">
            <input id="nb-published" type="checkbox" name="published" checked={form.published} onChange={handleChange} className="h-4 w-4 rounded border-border accent-primary" />
            <label htmlFor="nb-published">{t('منشور', 'Published')}</label>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={saving}
            className="rounded-lg bg-primary px-6 py-2 text-sm text-white transition-colors hover:bg-primary-dark disabled:opacity-50">
            {saving ? t('جاري الحفظ...', 'Saving...') : t('إنشاء المقال', 'Create Post')}
          </button>
          <Link
            href="/admin/blog"
            onClick={(e) => { if (dirty && !confirmDiscard(t)) e.preventDefault() }}
            className="rounded-lg border border-border px-6 py-2 text-sm transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-primary"
          >
            {t('إلغاء', 'Cancel')}
          </Link>
        </div>
      </form>
    </div>
  )
}
