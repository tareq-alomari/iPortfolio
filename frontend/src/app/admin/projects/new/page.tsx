'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { projects as api } from '@/lib/api'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { ArrowLeft, RefreshCw } from 'lucide-react'
import { ImageUploader } from '@/components/ImageUploader'
import { slugify } from '@/lib/slugify'
import { useDirtyGuard, confirmDiscard } from '@/hooks/useDirtyGuard'

const categories = ['backend', 'fullstack', 'ai', 'mobile', 'innovative', 'desktop', 'tool', 'other']

export default function NewProjectPage() {
  const router = useRouter()
  const { t } = useLocale()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [dirty, setDirty] = useState(false)
  useDirtyGuard(dirty)
  const [form, setForm] = useState({
    title_en: '', title_ar: '', slug: '',
    cover_image: '',
    description_en: '', description_ar: '',
    brief_en: '', brief_ar: '',
    role: '', timeline: '', github_url: '', live_url: '',
    category: 'backend', tech_stack: '', year: '',
    featured: false, status: 'draft', display_order: 0,
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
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
      const payload = {
        ...form,
        tech_stack: form.tech_stack ? form.tech_stack.split(',').map((s) => s.trim()).filter(Boolean) : [],
        year: form.year ? +form.year : undefined,
        display_order: form.display_order ? +form.display_order : 0,
      }
      await api.create(payload)
      setDirty(false)
      router.push('/admin/projects')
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
        <Link href="/admin/projects" aria-label={t('عودة للمشاريع', 'Back to projects')} className="rounded p-1 text-text-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-primary rtl:rotate-180"><ArrowLeft size={20} aria-hidden="true" /></Link>
        <h1 className="text-2xl font-bold">{t('مشروع جديد', 'New Project')}</h1>
      </div>

      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>}

      <form onSubmit={handleSubmit} className="rounded-xl border border-border p-4 lg:p-6">
        <fieldset className="mb-6 rounded-lg border border-border p-4">
          <legend className="px-2 text-sm font-semibold text-primary">{t('الإنجليزية', 'English')}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="np-title-en" className={labelCls}>{t('العنوان *', 'Title *')}</label>
              <input id="np-title-en" required name="title_en" value={form.title_en} onChange={handleChange} className={inputCls} />
            </div>
            <div>
              <label htmlFor="np-brief-en" className={labelCls}>{t('نبذة', 'Brief')}</label>
              <input id="np-brief-en" name="brief_en" value={form.brief_en} onChange={handleChange} className={inputCls} maxLength={500} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="np-desc-en" className={labelCls}>{t('الوصف', 'Description')}</label>
              <textarea id="np-desc-en" name="description_en" value={form.description_en} onChange={handleChange} className={inputCls} rows={4} />
            </div>
          </div>
        </fieldset>

        <fieldset className="mb-6 rounded-lg border border-border p-4">
          <legend className="px-2 text-sm font-semibold text-primary">{t('العربية', 'Arabic')}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="np-title-ar" className={labelCls}>{t('العنوان *', 'Title *')}</label>
              <input id="np-title-ar" required name="title_ar" value={form.title_ar} onChange={handleChange} className={inputCls} />
            </div>
            <div>
              <label htmlFor="np-brief-ar" className={labelCls}>{t('نبذة', 'Brief')}</label>
              <input id="np-brief-ar" name="brief_ar" value={form.brief_ar} onChange={handleChange} className={inputCls} maxLength={500} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="np-desc-ar" className={labelCls}>{t('الوصف', 'Description')}</label>
              <textarea id="np-desc-ar" name="description_ar" value={form.description_ar} onChange={handleChange} className={inputCls} rows={4} />
            </div>
          </div>
        </fieldset>

        <div className="mb-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="np-slug" className={labelCls}>{t('الرابط *', 'Slug *')}</label>
            <div className="flex gap-2">
              <input id="np-slug" required name="slug" value={form.slug} onChange={handleChange} placeholder={t('مشروعي', 'my-project')} dir="ltr"
                className={`${inputCls} flex-1`} pattern="^[a-z0-9-]+$" title={t('أحرف صغيرة وأرقام وواصلات', 'Lowercase letters, numbers, hyphens')} />
              <button type="button" onClick={regenerateSlug} title={t('توليد من العنوان', 'Regenerate from title')} aria-label={t('توليد الرابط من العنوان', 'Regenerate slug from title')}
                className="shrink-0 rounded-lg border border-border px-3 text-text-muted transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">
                <RefreshCw size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="np-category" className={labelCls}>{t('التصنيف', 'Category')}</label>
            <select id="np-category" name="category" value={form.category} onChange={handleChange} className={inputCls}>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="np-year" className={labelCls}>{t('السنة', 'Year')}</label>
            <input id="np-year" type="number" name="year" value={form.year} onChange={handleChange} min={2015} max={2030} className={inputCls} />
          </div>
        </div>

        {/* Cover Image */}
        <div className="mb-4">
          <ImageUploader
            value={form.cover_image}
            onChange={(url) => { setDirty(true); setForm({ ...form, cover_image: url }) }}
            label={t('صورة الغلاف', 'Cover Image')}
          />
        </div>

        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="np-tech" className={labelCls}>{t('التقنيات (مفصولة بفواصل)', 'Tech Stack (comma-separated)')}</label>
            <input id="np-tech" name="tech_stack" value={form.tech_stack} onChange={handleChange} placeholder={t('Node.js, React, PostgreSQL', 'Node.js, React, PostgreSQL')} className={inputCls} />
          </div>
          <div>
            <label htmlFor="np-role" className={labelCls}>{t('دوري', 'Role')}</label>
            <input id="np-role" name="role" value={form.role} onChange={handleChange} placeholder={t('مطور باك إند', 'Backend Developer')} className={inputCls} />
          </div>
          <div>
            <label htmlFor="np-github" className={labelCls}>{t('رابط GitHub', 'GitHub URL')}</label>
            <input id="np-github" type="url" dir="ltr" name="github_url" value={form.github_url} onChange={handleChange} placeholder={t('https://github.com/...', 'https://github.com/...')} className={inputCls} />
          </div>
          <div>
            <label htmlFor="np-live" className={labelCls}>{t('رابط مباشر', 'Live URL')}</label>
            <input id="np-live" type="url" dir="ltr" name="live_url" value={form.live_url} onChange={handleChange} placeholder={t('https://...', 'https://...')} className={inputCls} />
          </div>
          <div>
            <label htmlFor="np-timeline" className={labelCls}>{t('المدة', 'Timeline')}</label>
            <input id="np-timeline" name="timeline" value={form.timeline} onChange={handleChange} placeholder={t('3 أشهر', '3 months')} className={inputCls} />
          </div>
          <div>
            <label htmlFor="np-order" className={labelCls}>{t('ترتيب العرض', 'Display Order')}</label>
            <input id="np-order" type="number" name="display_order" value={form.display_order} onChange={handleChange} className={inputCls} />
          </div>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-6">
          <div>
            <label htmlFor="np-status" className={labelCls}>{t('الحالة', 'Status')}</label>
            <select id="np-status" name="status" value={form.status} onChange={handleChange} className="rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20">
              <option value="draft">{t('مسودة', 'Draft')}</option>
              <option value="published">{t('منشور', 'Published')}</option>
            </select>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <input id="np-featured" type="checkbox" name="featured" checked={form.featured} onChange={handleChange} className="h-4 w-4 rounded border-border accent-primary" />
            <label htmlFor="np-featured">{t('مميز', 'Featured')}</label>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={saving}
            className="rounded-lg bg-primary px-6 py-2 text-sm text-white transition-colors hover:bg-primary-dark disabled:opacity-50">
            {saving ? t('جاري الحفظ...', 'Saving...') : t('إنشاء المشروع', 'Create Project')}
          </button>
          <Link
            href="/admin/projects"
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
