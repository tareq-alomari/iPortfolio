'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { blog as api } from '@/lib/api'
import type { BlogPost } from '@/lib/types'
import { Calendar } from 'lucide-react'

export default function BlogPage() {
  const { locale, t } = useLocale()
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.list({ published: 'true', limit: '50' }).then((r) => setPosts(r.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="mb-2 text-3xl font-bold">{t('المدونة', 'Blog')}</h1>
      <p className="mb-8 text-text-muted">
        {t('مقالات حول البرمجة والتقنية', 'Articles about programming and technology')}
      </p>

      {loading ? (
        <div className="space-y-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl bg-gray-200" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <p className="py-12 text-center text-text-muted">{t('لا توجد مقالات بعد', 'No posts yet')}</p>
      ) : (
        <div className="space-y-6">
          {posts.map((p) => (
            <Link
              key={p.id}
              href={`/blog/${p.slug}`}
              className="block rounded-xl border border-border p-6 transition-all hover:border-primary hover:shadow-sm"
            >
              <h2 className="mb-2 text-xl font-semibold">
                {locale === 'ar' ? p.title_ar : p.title_en}
              </h2>
              <p className="mb-3 line-clamp-2 text-sm text-text-muted">
                {locale === 'ar' ? p.excerpt_ar : p.excerpt_en}
              </p>
              <div className="flex items-center gap-3 text-xs text-text-muted">
                {p.published_at && (
                  <span className="flex items-center gap-1">
                    <Calendar size={12} />
                    {new Date(p.published_at).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US')}
                  </span>
                )}
                {p.tags?.map((t) => (
                  <span key={t} className="rounded-md bg-primary-light px-2 py-0.5 text-primary-dark">{t}</span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
