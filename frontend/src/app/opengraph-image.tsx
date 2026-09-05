import { ImageResponse } from 'next/og'
import { loadArabicFonts } from '@/lib/ogFont'

export const runtime = 'edge'

export const alt = 'طارق العمري - مهندس برمجيات'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image() {
  const fonts = await loadArabicFonts()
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
          background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #2563eb 100%)',
          color: 'white',
          fontFamily: 'Tajawal, sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: 28,
            fontWeight: 400,
            color: '#93c5fd',
            marginBottom: '16px',
          }}
        >
          <span
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              background: '#2563eb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 32,
              fontWeight: 800,
              color: 'white',
            }}
          >
            ط
          </span>
          Tareq Al-Omari
        </div>
        <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1.1 }}>
          طارق العمري
        </div>
        <div style={{ fontSize: 40, color: '#bfdbfe', marginTop: '12px' }}>
          مهندس برمجيات — Backend · AI · Systems
        </div>
        <div style={{ display: 'flex', gap: '16px', marginTop: '36px' }}>
          {['مشاريع', 'مدونة', 'مهارات', 'تواصل'].map((pill) => (
            <span
              key={pill}
              style={{
                fontSize: 30,
                color: '#dbeafe',
                border: '2px solid rgba(147, 197, 253, 0.5)',
                borderRadius: '999px',
                padding: '10px 28px',
              }}
            >
              {pill}
            </span>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts }
  )
}
