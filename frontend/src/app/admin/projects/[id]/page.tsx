'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { projects as api } from '@/lib/api'
import type { Project } from '@/lib/types'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { ArrowLeft, RefreshCw } from 'lucide-react'
import { ImageUploader } from '@/components/ImageUploader'
import { slugify } from '@/lib/slugify'
import { useDirtyGuard, confirmDiscard } from '@/hooks/useDirtyGuard'

const categories = ['backend', 'fullstack', 'ai', 'mobile', 'innovative', 'desktop', 'tool', 'other']

export default function EditProjectPage() {
  const { id } = useParams()
  const router = useRouter()
  const { t } = useLocale()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [dirty, setDirty] = useState(false)
  useDirtyGuard(dirty)
  const [projectId, setProjectId] = useState('')
  const [form, setForm] = useState({
    title_en: '', title_ar: '', slug: '',
    cover_image: '',
    description_en: '', description_ar: '',
    brief_en: '', brief_ar: '',
    role: '', timeline: '', github_url: '', live_url: '',
    category: 'backend', tech_stack: '', year: '',
    featured: false, status: 'draft', display_order: 0,
  })

  useEffect(() => {
    api.get(id as string).then((p: Project) => {
      setProjectId(p.id)
      setForm({
        title_en: p.title_en, title_ar: p.title_ar, slug: p.slug,
        cover_image: p.cover_image || '',
        description_en: p.description_en || '', description_ar: p.description_ar || '',
        brief_en: p.brief_en || '', brief_ar: p.brief_ar || '',
        role: p.role || '', timeline: p.timeline || '',
        github_url: p.github_url || '', live_url: p.live_url || '',
        category: p.category || 'backend',
        tech_stack: (p.tech_stack || []).join(', '),
        year: p.year?.toString() || '',
        featured: p.featured || false,
        status: p.status || 'draft',
        display_order: p.display_order || 0,
      })
    }).catch((err: any) => setError(err.message)).finally(() => setLoading(false))
  }, [id])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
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
      const payload = {
        ...form,
        tech_stack: form.tech_stack ? form.tech_stack.split(',').map((s) => s.trim()).filter(Boolean) : [],
        year: form.year ? +form.year : undefined,
        display_order: form.display_order ? +form.display_order : 0,
      }
      await api.update(projectId, payload)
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

  if (loading) return (
    <div className="flex h-40 items-center justify-center" role="status" aria-label={t('جاري التحميل', 'Loading')}>
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/20 border-t-primary motion-reduce:animate-none" />
    </div>
  )

  // Fetch failed: never render an empty form that would submit update('').
  if (error && !projectId) return (
    <div className="mx-auto flex max-w-lg flex-col items-center py-16 text-center">
      <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
        {t('تعذر تحميل المشروع:', 'Could not load the project:')} {error}
      </p>
      <div className="flex gap-3">
        <button onClick={() => window.location.reload()} className="rounded-lg bg-primary px-4 py-2 text-sm text-white hover:bg-primary-dark">
          {t('إعادة المحاولة', 'Retry')}
        </button>
        <Link href="/admin/projects" className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-surface-alt">
          {t('عودة للقائمة', 'Back to list')}
        </Link>
      </div>
    </div>
  )

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <Link href="/admin/projects" aria-label={t('عودة للمشاريع', 'Back to projects')} className="rounded p-1 text-text-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-primary rtl:rotate-180"><ArrowLeft size={20} aria-hidden="true" /></Link>
        <h1 className="text-2xl font-bold">{t('تعديل المشروع', 'Edit Project')}</h1>
      </div>

      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>}

      <form onSubmit={handleSubmit} className="rounded-xl border border-border p-4 lg:p-6">
        {/* English */}
        <fieldset className="mb-6 rounded-lg border border-border p-4">
          <legend className="px-2 text-sm font-semibold text-primary">{t('الإنجليزية', 'English')}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ep-title-en" className={labelCls}>{t('العنوان *', 'Title *')}</label>
              <input id="ep-title-en" required name="title_en" value={form.title_en} onChange={handleChange} className={inputCls} />
            </div>
            <div>
              <label htmlFor="ep-brief-en" className={labelCls}>{t('نبذة', 'Brief')}</label>
              <input id="ep-brief-en" name="brief_en" value={form.brief_en} onChange={handleChange} className={inputCls} maxLength={500} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="ep-desc-en" className={labelCls}>{t('الوصف', 'Description')}</label>
              <textarea id="ep-desc-en" name="description_en" value={form.description_en} onChange={handleChange} className={inputCls} rows={4} />
            </div>
          </div>
        </fieldset>

        {/* Arabic */}
        <fieldset className="mb-6 rounded-lg border border-border p-4">
          <legend className="px-2 text-sm font-semibold text-primary">{t('العربية', 'Arabic')}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ep-title-ar" className={labelCls}>{t('العنوان *', 'Title *')}</label>
              <input id="ep-title-ar" required name="title_ar" value={form.title_ar} onChange={handleChange} className={inputCls} />
            </div>
            <div>
              <label htmlFor="ep-brief-ar" className={labelCls}>{t('نبذة', 'Brief')}</label>
              <input id="ep-brief-ar" name="brief_ar" value={form.brief_ar} onChange={handleChange} className={inputCls} maxLength={500} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="ep-desc-ar" className={labelCls}>{t('الوصف', 'Description')}</label>
              <textarea id="ep-desc-ar" name="description_ar" value={form.description_ar} onChange={handleChange} className={inputCls} rows={4} />
            </div>
          </div>
        </fieldset>

        {/* Slug & Category */}
        <div className="mb-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="ep-slug" className={labelCls}>{t('الرابط *', 'Slug *')}</label>
              <div className="flex gap-2">
                <input id="ep-slug" required name="slug" value={form.slug} onChange={handleChange} dir="ltr"
                  className={`${inputCls} flex-1`} pattern="^[a-z0-9-]+$" title={t('أحرف صغيرة وأرقام وواصلات', 'Lowercase letters, numbers, hyphens')} />
                <button type="button" onClick={() => { const s = slugify(form.title_en || form.title_ar); if (s) { setDirty(true); setForm((prev) => ({ ...prev, slug: s })); setError('') } else setError(t('تعذر توليد الرابط من العنوان العربي — أدخل رابطاً لاتينياً يدوياً', 'Could not generate a slug from an Arabic title — enter a latin slug manually')) }}
                  title={t('توليد من العنوان', 'Regenerate from title')} aria-label={t('توليد الرابط من العنوان', 'Regenerate slug from title')}
                  className="shrink-0 rounded-lg border border-border px-3 text-text-muted transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">
                  <RefreshCw size={16} aria-hidden="true" />
                </button>
              </div>
          </div>
          <div>
            <label htmlFor="ep-category" className={labelCls}>{t('التصنيف', 'Category')}</label>
            <select id="ep-category" name="category" value={form.category} onChange={handleChange} className={inputCls}>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="ep-year" className={labelCls}>{t('السنة', 'Year')}</label>
            <input id="ep-year" type="number" name="year" value={form.year} onChange={handleChange} min={2015} max={2030} className={inputCls} />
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

        {/* Tech Stack & Links */}
        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ep-tech" className={labelCls}>{t('التقنيات (مفصولة بفواصل)', 'Tech Stack (comma-separated)')}</label>
            <input id="ep-tech" name="tech_stack" value={form.tech_stack} onChange={handleChange} className={inputCls} />
          </div>
          <div>
            <label htmlFor="ep-role" className={labelCls}>{t('دوري', 'Role')}</label>
            <input id="ep-role" name="role" value={form.role} onChange={handleChange} className={inputCls} />
          </div>
          <div>
            <label htmlFor="ep-github" className={labelCls}>{t('رابط GitHub', 'GitHub URL')}</label>
            <input id="ep-github" type="url" dir="ltr" name="github_url" value={form.github_url} onChange={handleChange} className={inputCls} />
          </div>
          <div>
            <label htmlFor="ep-live" className={labelCls}>{t('رابط مباشر', 'Live URL')}</label>
            <input id="ep-live" type="url" dir="ltr" name="live_url" value={form.live_url} onChange={handleChange} className={inputCls} />
          </div>
          <div>
            <label htmlFor="ep-timeline" className={labelCls}>{t('المدة', 'Timeline')}</label>
            <input id="ep-timeline" name="timeline" value={form.timeline} onChange={handleChange} className={inputCls} />
          </div>
          <div>
            <label htmlFor="ep-order" className={labelCls}>{t('ترتيب العرض', 'Display Order')}</label>
            <input id="ep-order" type="number" name="display_order" value={form.display_order} onChange={handleChange} className={inputCls} />
          </div>
        </div>

        {/* Status & Featured */}
        <div className="mb-6 flex flex-wrap items-center gap-6">
          <div>
            <label htmlFor="ep-status" className={labelCls}>{t('الحالة', 'Status')}</label>
            <select id="ep-status" name="status" value={form.status} onChange={handleChange} className="rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20">
              <option value="draft">{t('مسودة', 'Draft')}</option>
              <option value="published">{t('منشور', 'Published')}</option>
            </select>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <input id="ep-featured" type="checkbox" name="featured" checked={form.featured} onChange={handleChange} className="h-4 w-4 rounded border-border accent-primary" />
            <label htmlFor="ep-featured">{t('مميز', 'Featured')}</label>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={saving}
            className="rounded-lg bg-primary px-6 py-2 text-sm text-white transition-colors hover:bg-primary-dark disabled:opacity-50">
            {saving ? t('جاري الحفظ...', 'Saving...') : t('تحديث المشروع', 'Update Project')}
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
