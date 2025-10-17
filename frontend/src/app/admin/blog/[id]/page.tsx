'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { blog as api } from '@/lib/api'
import type { BlogPost } from '@/lib/types'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function EditBlogPostPage() {
  const { id } = useParams()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [postId, setPostId] = useState('')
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
      router.push('/admin/blog')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const inputCls = 'w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary'
  const labelCls = 'mb-1 block text-sm font-medium'

  if (loading) return <div className="text-sm text-text-muted">Loading...</div>

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <Link href="/admin/blog" className="rounded p-1 text-text-muted hover:text-primary"><ArrowLeft size={20} /></Link>
        <h1 className="text-2xl font-bold">Edit Blog Post</h1>
      </div>

      {error && <p className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>}

      <form onSubmit={handleSubmit} className="rounded-xl border border-border p-6">
        {/* English */}
        <fieldset className="mb-6 rounded-lg border border-border p-4">
          <legend className="px-2 text-sm font-semibold text-primary">English</legend>
          <div className="grid gap-4">
            <div>
              <label className={labelCls}>Title *</label>
              <input required name="title_en" value={form.title_en} onChange={handleChange} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Excerpt</label>
              <textarea name="excerpt_en" value={form.excerpt_en} onChange={handleChange} className={inputCls} rows={2} />
            </div>
            <div>
              <label className={labelCls}>Content</label>
              <textarea name="content_en" value={form.content_en} onChange={handleChange} className={inputCls} rows={10} />
            </div>
          </div>
        </fieldset>

        {/* Arabic */}
        <fieldset className="mb-6 rounded-lg border border-border p-4">
          <legend className="px-2 text-sm font-semibold text-primary">العربية</legend>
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

        {/* Meta */}
        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Slug *</label>
            <input required name="slug" value={form.slug} onChange={handleChange} className={inputCls} pattern="^[a-z0-9-]+$" />
          </div>
          <div>
            <label className={labelCls}>Tags (comma-separated)</label>
            <input name="tags" value={form.tags} onChange={handleChange} className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Cover Image URL</label>
            <input name="cover_image" value={form.cover_image} onChange={handleChange} className={inputCls} />
          </div>
        </div>

        {/* Published */}
        <div className="mb-6">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="published" checked={form.published} onChange={handleChange} className="rounded border-border" />
            Published
          </label>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button type="submit" disabled={saving}
            className="rounded-lg bg-primary px-6 py-2 text-sm text-white transition-colors hover:bg-primary-dark disabled:opacity-50">
            {saving ? 'Saving...' : 'Update Post'}
          </button>
          <Link href="/admin/blog" className="rounded-lg border border-border px-6 py-2 text-sm transition-colors hover:bg-surface-alt">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}
