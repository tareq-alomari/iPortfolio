'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { blog as api } from '@/lib/api'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { ArrowLeft } from 'lucide-react'
import { ImageUploader } from '@/components/ImageUploader'

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export default function NewBlogPostPage() {
  const router = useRouter()
  const { t } = useLocale()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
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
      router.push('/admin/blog')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const inputCls = 'w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary'
  const labelCls = 'mb-1 block text-sm font-medium'

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <Link href="/admin/blog" className="rounded p-1 text-text-muted hover:text-primary"><ArrowLeft size={20} /></Link>
        <h1 className="text-2xl font-bold">{t('مقال جديد', 'New Blog Post')}</h1>
      </div>

      {error && <p className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>}

      <form onSubmit={handleSubmit} className="rounded-xl border border-border p-4 lg:p-6">
        <fieldset className="mb-6 rounded-lg border border-border p-4">
          <legend className="px-2 text-sm font-semibold text-primary">{t('الإنجليزية', 'English')}</legend>
          <div className="grid gap-4">
            <div>
              <label className={labelCls}>{t('العنوان *', 'Title *')}</label>
              <input required name="title_en" value={form.title_en} onChange={handleChange} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>{t('ملخص', 'Excerpt')}</label>
              <textarea name="excerpt_en" value={form.excerpt_en} onChange={handleChange} className={inputCls} rows={2} />
            </div>
            <div>
              <label className={labelCls}>{t('المحتوى', 'Content')}</label>
              <textarea name="content_en" value={form.content_en} onChange={handleChange} className={inputCls} rows={10} />
            </div>
          </div>
        </fieldset>

        <fieldset className="mb-6 rounded-lg border border-border p-4">
          <legend className="px-2 text-sm font-semibold text-primary">{t('العربية', 'Arabic')}</legend>
          <div className="grid gap-4">
            <div>
              <label className={labelCls}>العنوان *</label>
              <input required name="title_ar" value={form.title_ar} onChange={handleChange} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>ملخص</label>
              <textarea name="excerpt_ar" value={form.excerpt_ar} onChange={handleChange} className={inputCls} rows={2} />
            </div>
            <div>
              <label className={labelCls}>المحتوى</label>
              <textarea name="content_ar" value={form.content_ar} onChange={handleChange} className={inputCls} rows={10} />
            </div>
          </div>
        </fieldset>

        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>{t('الرابط *', 'Slug *')}</label>
            <input required name="slug" value={form.slug} onChange={handleChange} placeholder={t('مشاركتي', 'my-post')}
              className={inputCls} pattern="^[a-z0-9-]+$" />
          </div>
          <div>
            <label className={labelCls}>{t('الوسوم (مفصولة بفواصل)', 'Tags (comma-separated)')}</label>
            <input name="tags" value={form.tags} onChange={handleChange} placeholder={t('تقنية, جافاسكريبت, ويب', 'tech, javascript, web')} className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <ImageUploader
              value={form.cover_image}
              onChange={(url) => setForm({ ...form, cover_image: url })}
              label={t('صورة الغلاف', 'Cover Image')}
            />
          </div>
        </div>

        <div className="mb-6">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="published" checked={form.published} onChange={handleChange} className="rounded border-border" />
            {t('منشور', 'Published')}
          </label>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={saving}
            className="rounded-lg bg-primary px-6 py-2 text-sm text-white transition-colors hover:bg-primary-dark disabled:opacity-50">
            {saving ? t('جاري الحفظ...', 'Saving...') : t('إنشاء المقال', 'Create Post')}
          </button>
          <Link href="/admin/blog" className="rounded-lg border border-border px-6 py-2 text-sm transition-colors hover:bg-surface-alt">
            {t('إلغاء', 'Cancel')}
          </Link>
        </div>
      </form>
    </div>
  )
}
