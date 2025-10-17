'use client'

import { useEffect, useState } from 'react'
import { blog as api } from '@/lib/api'
import type { BlogPost } from '@/lib/types'
import Link from 'next/link'
import { Plus, Pencil, Trash2, ExternalLink } from 'lucide-react'

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)

  const load = () => api.list({ limit: '50' }).then((r) => setPosts(r.data)).catch(console.error).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this post?')) return
    await api.remove(id)
    load()
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Blog</h1>
        <Link href="/admin/blog/new" className="flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm text-white">
          <Plus size={16} /> New Post
        </Link>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-surface-alt text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Tags</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {posts.map((p) => (
              <tr key={p.id} className="hover:bg-surface-alt">
                <td className="px-4 py-3">
                  <div className="font-medium">{p.title_en}</div>
                  <div className="text-xs text-text-muted">{p.slug}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    {p.tags?.slice(0, 3).map((t) => (
                      <span key={t} className="rounded bg-primary-light px-1.5 py-0.5 text-xs text-primary-dark">{t}</span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs ${p.published ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {p.published ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="px-4 py-3 text-text-muted">
                  {p.published_at ? new Date(p.published_at).toLocaleDateString() : '-'}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Link href={`/admin/blog/${p.slug}`} className="rounded p-1 text-text-muted hover:text-primary"><Pencil size={16} /></Link>
                    <button onClick={() => handleDelete(p.id)} className="rounded p-1 text-text-muted hover:text-red-500"><Trash2 size={16} /></button>
                    <Link href={`/blog/${p.slug}`} target="_blank" className="rounded p-1 text-text-muted hover:text-primary"><ExternalLink size={16} /></Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
