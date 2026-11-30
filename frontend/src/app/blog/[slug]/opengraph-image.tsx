import { ImageResponse } from 'next/og'
import { loadArabicFonts } from '@/lib/ogFont'

export const runtime = 'edge'

export const alt = 'مقال — طارق العمري'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'https://tareq-api.onrender.com/api'

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const fonts = await loadArabicFonts()
  let title = 'المدونة'
  let excerpt = 'مقالات حول البرمجة والتقنية'
  try {
    const res = await fetch(`${API_URL}/blog/${encodeURIComponent(slug)}`, {
      next: { revalidate: 3600 },
      // Edge OG routes time out fast (10-25s): never wait out a cold backend.
      signal: AbortSignal.timeout(8000),
    })
    if (res.ok) {
      const post = await res.json()
      title = post.title_ar || post.title_en || title
      excerpt = post.excerpt_ar || post.excerpt_en || post.brief_ar || excerpt
    }
  } catch {
    // Fall back to generic branding below.
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'center',
          padding: '80px',
          background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #7c3aed 100%)',
          color: 'white',
          fontFamily: 'Tajawal, sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: 28, fontWeight: 400, color: '#93c5fd', marginBottom: '20px' }}>
          <span
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              background: '#2563eb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 30,
              fontWeight: 800,
              color: 'white',
            }}
          >
            ط
          </span>
          مدونة طارق العمري
        </div>
        <div
          style={{
            fontSize: title.length > 40 ? 60 : 76,
            fontWeight: 800,
            lineHeight: 1.2,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: 32,
            color: '#bfdbfe',
            marginTop: '16px',
            display: '-webkit-box',
            WebkitLineClamp: 1,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {excerpt}
        </div>
      </div>
    ),
    { ...size, fonts }
  )
}
