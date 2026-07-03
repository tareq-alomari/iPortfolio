'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { projects as api } from '@/lib/api'
import type { Project } from '@/lib/types'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { ArrowLeft } from 'lucide-react'
import { ImageUploader } from '@/components/ImageUploader'

const categories = ['backend', 'fullstack', 'ai', 'mobile', 'innovative', 'desktop', 'tool', 'other']

export default function EditProjectPage() {
  const { id } = useParams()
  const router = useRouter()
  const { t } = useLocale()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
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
      router.push('/admin/projects')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const inputCls = 'w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary'
  const labelCls = 'mb-1 block text-sm font-medium'

  if (loading) return <div className="text-sm text-text-muted">{t('جاري التحميل...', 'Loading...')}</div>

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <Link href="/admin/projects" className="rounded p-1 text-text-muted hover:text-primary"><ArrowLeft size={20} /></Link>
        <h1 className="text-2xl font-bold">{t('تعديل المشروع', 'Edit Project')}</h1>
      </div>

      {error && <p className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>}

      <form onSubmit={handleSubmit} className="rounded-xl border border-border p-4 lg:p-6">
        {/* English */}
        <fieldset className="mb-6 rounded-lg border border-border p-4">
          <legend className="px-2 text-sm font-semibold text-primary">{t('الإنجليزية', 'English')}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>{t('العنوان *', 'Title *')}</label>
              <input required name="title_en" value={form.title_en} onChange={handleChange} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>{t('نبذة', 'Brief')}</label>
              <input name="brief_en" value={form.brief_en} onChange={handleChange} className={inputCls} maxLength={500} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>{t('الوصف', 'Description')}</label>
              <textarea name="description_en" value={form.description_en} onChange={handleChange} className={inputCls} rows={4} />
            </div>
          </div>
        </fieldset>

        {/* Arabic */}
        <fieldset className="mb-6 rounded-lg border border-border p-4">
          <legend className="px-2 text-sm font-semibold text-primary">{t('العربية', 'Arabic')}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>العنوان *</label>
              <input required name="title_ar" value={form.title_ar} onChange={handleChange} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>نبذة</label>
              <input name="brief_ar" value={form.brief_ar} onChange={handleChange} className={inputCls} maxLength={500} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>الوصف</label>
              <textarea name="description_ar" value={form.description_ar} onChange={handleChange} className={inputCls} rows={4} />
            </div>
          </div>
        </fieldset>

        {/* Slug & Category */}
        <div className="mb-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label className={labelCls}>{t('الرابط *', 'Slug *')}</label>
            <input required name="slug" value={form.slug} onChange={handleChange} className={inputCls} pattern="^[a-z0-9-]+$" />
          </div>
          <div>
            <label className={labelCls}>{t('التصنيف', 'Category')}</label>
            <select name="category" value={form.category} onChange={handleChange} className={inputCls}>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>{t('السنة', 'Year')}</label>
            <input type="number" name="year" value={form.year} onChange={handleChange} min={2015} max={2030} className={inputCls} />
          </div>
        </div>

        {/* Cover Image */}
        <div className="mb-4">
          <ImageUploader
            value={form.cover_image}
            onChange={(url) => setForm({ ...form, cover_image: url })}
            label={t('صورة الغلاف', 'Cover Image')}
          />
        </div>

        {/* Tech Stack & Links */}
        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>{t('التقنيات (مفصولة بفواصل)', 'Tech Stack (comma-separated)')}</label>
            <input name="tech_stack" value={form.tech_stack} onChange={handleChange} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>{t('دوري', 'Role')}</label>
            <input name="role" value={form.role} onChange={handleChange} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>{t('رابط GitHub', 'GitHub URL')}</label>
            <input name="github_url" value={form.github_url} onChange={handleChange} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>{t('رابط مباشر', 'Live URL')}</label>
            <input name="live_url" value={form.live_url} onChange={handleChange} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>{t('المدة', 'Timeline')}</label>
            <input name="timeline" value={form.timeline} onChange={handleChange} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>{t('ترتيب العرض', 'Display Order')}</label>
            <input type="number" name="display_order" value={form.display_order} onChange={handleChange} className={inputCls} />
          </div>
        </div>

        {/* Status & Featured */}
        <div className="mb-6 flex flex-wrap items-center gap-6">
          <div>
            <label className={labelCls}>{t('الحالة', 'Status')}</label>
            <select name="status" value={form.status} onChange={handleChange} className="rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary">
              <option value="draft">{t('مسودة', 'Draft')}</option>
              <option value="published">{t('منشور', 'Published')}</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="featured" checked={form.featured} onChange={handleChange} className="rounded border-border" />
            {t('مميز', 'Featured')}
          </label>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={saving}
            className="rounded-lg bg-primary px-6 py-2 text-sm text-white transition-colors hover:bg-primary-dark disabled:opacity-50">
            {saving ? t('جاري الحفظ...', 'Saving...') : t('تحديث المشروع', 'Update Project')}
          </button>
          <Link href="/admin/projects" className="rounded-lg border border-border px-6 py-2 text-sm transition-colors hover:bg-surface-alt">
            {t('إلغاء', 'Cancel')}
          </Link>
        </div>
      </form>
    </div>
  )
}
