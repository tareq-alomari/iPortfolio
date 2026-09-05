'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { blog as api } from '@/lib/api'
import type { BlogPost } from '@/lib/types'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { ArrowLeft, RefreshCw, Eye } from 'lucide-react'
import { ImageUploader } from '@/components/ImageUploader'
import ReactMarkdown from 'react-markdown'
import { slugify } from '@/lib/slugify'
import { useDirtyGuard, confirmDiscard } from '@/hooks/useDirtyGuard'

export default function EditBlogPostPage() {
  const { id } = useParams()
  const router = useRouter()
  const { t } = useLocale()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [postId, setPostId] = useState('')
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

  useEffect(() => {
    api.get(id as string, true).then((p: BlogPost) => {
      setPostId(p.id)
      setForm({
        title_en: p.title_en, title_ar: p.title_ar, slug: p.slug,
        excerpt_en: p.excerpt_en || '', excerpt_ar: p.excerpt_ar || '',
        content_en: p.content_en || '', content_ar: p.content_ar || '',
        cover_image: p.cover_image || '',
        tags: (p.tags || []).join(', '),
        published: p.published || false,
      })
    }).catch((err: any) => setError(err.message)).finally(() => setLoading(false))
  }, [id])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    setDirty(true)
    setForm((prev) => ({ ...prev, [name]: val }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await api.update(postId, {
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

  if (loading) return (
    <div className="flex h-40 items-center justify-center" role="status" aria-label={t('جاري التحميل', 'Loading')}>
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/20 border-t-primary motion-reduce:animate-none" />
    </div>
  )

  // Fetch failed: never render an empty form that would submit update('').
  if (error && !postId) return (
    <div className="mx-auto flex max-w-lg flex-col items-center py-16 text-center">
      <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
        {t('تعذر تحميل المقال:', 'Could not load the post:')} {error}
      </p>
      <div className="flex gap-3">
        <button onClick={() => window.location.reload()} className="rounded-lg bg-primary px-4 py-2 text-sm text-white hover:bg-primary-dark">
          {t('إعادة المحاولة', 'Retry')}
        </button>
        <Link href="/admin/blog" className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-surface-alt">
          {t('عودة للقائمة', 'Back to list')}
        </Link>
      </div>
    </div>
  )

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <Link href="/admin/blog" aria-label={t('عودة للمدونة', 'Back to blog')} className="rounded p-1 text-text-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-primary rtl:rotate-180"><ArrowLeft size={20} aria-hidden="true" /></Link>
        <h1 className="text-2xl font-bold">{t('تعديل المقال', 'Edit Blog Post')}</h1>
      </div>

      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>}

      <form onSubmit={handleSubmit} className="rounded-xl border border-border p-4 lg:p-6">
        <fieldset className="mb-6 rounded-lg border border-border p-4">
          <legend className="px-2 text-sm font-semibold text-primary">{t('الإنجليزية', 'English')}</legend>
          <div className="grid gap-4">
            <div>
              <label htmlFor="eb-title-en" className={labelCls}>{t('العنوان *', 'Title *')}</label>
              <input id="eb-title-en" required name="title_en" value={form.title_en} onChange={handleChange} className={inputCls} />
            </div>
            <div>
              <label htmlFor="eb-excerpt-en" className={labelCls}>{t('ملخص', 'Excerpt')}</label>
              <textarea id="eb-excerpt-en" name="excerpt_en" value={form.excerpt_en} onChange={handleChange} className={inputCls} rows={2} />
            </div>
            <div>
              <label htmlFor="eb-content-en" className={labelCls}>{t('المحتوى', 'Content')}</label>
              <textarea id="eb-content-en" name="content_en" value={form.content_en} onChange={handleChange} className={inputCls} rows={10} />
            </div>
          </div>
        </fieldset>

        <fieldset className="mb-6 rounded-lg border border-border p-4">
          <legend className="px-2 text-sm font-semibold text-primary">{t('العربية', 'Arabic')}</legend>
          <div className="grid gap-4">
            <div>
              <label htmlFor="eb-title-ar" className={labelCls}>{t('العنوان *', 'Title *')}</label>
              <input id="eb-title-ar" required name="title_ar" value={form.title_ar} onChange={handleChange} className={inputCls} />
            </div>
            <div>
              <label htmlFor="eb-excerpt-ar" className={labelCls}>{t('ملخص', 'Excerpt')}</label>
              <textarea id="eb-excerpt-ar" name="excerpt_ar" value={form.excerpt_ar} onChange={handleChange} className={inputCls} rows={2} />
            </div>
            <div>
              <label htmlFor="eb-content-ar" className={labelCls}>{t('المحتوى', 'Content')}</label>
              <textarea id="eb-content-ar" name="content_ar" value={form.content_ar} onChange={handleChange} className={inputCls} rows={10} />
            </div>
          </div>
        </fieldset>

        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="eb-slug" className={labelCls}>{t('الرابط *', 'Slug *')}</label>
            <div className="flex gap-2">
              <input id="eb-slug" required name="slug" value={form.slug} onChange={handleChange} dir="ltr"
                className={`${inputCls} flex-1`} pattern="^[a-z0-9-]+$" title={t('أحرف صغيرة وأرقام وواصلات', 'Lowercase letters, numbers, hyphens')} />
              <button type="button" onClick={() => { const s = slugify(form.title_en || form.title_ar); if (s) { setDirty(true); setForm((prev) => ({ ...prev, slug: s })); setError('') } else setError(t('تعذر توليد الرابط من العنوان العربي — أدخل رابطاً لاتينياً يدوياً', 'Could not generate a slug from an Arabic title — enter a latin slug manually')) }}
                title={t('توليد من العنوان', 'Regenerate from title')} aria-label={t('توليد الرابط من العنوان', 'Regenerate slug from title')}
                className="shrink-0 rounded-lg border border-border px-3 text-text-muted transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">
                <RefreshCw size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="eb-tags" className={labelCls}>{t('الوسوم (مفصولة بفواصل)', 'Tags (comma-separated)')}</label>
            <input id="eb-tags" name="tags" value={form.tags} onChange={handleChange} className={inputCls} />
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
            <input id="eb-published" type="checkbox" name="published" checked={form.published} onChange={handleChange} className="h-4 w-4 rounded border-border accent-primary" />
            <label htmlFor="eb-published">{t('منشور', 'Published')}</label>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={saving}
            className="rounded-lg bg-primary px-6 py-2 text-sm text-white transition-colors hover:bg-primary-dark disabled:opacity-50">
            {saving ? t('جاري الحفظ...', 'Saving...') : t('تحديث المقال', 'Update Post')}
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
