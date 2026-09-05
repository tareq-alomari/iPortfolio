import { ImageResponse } from 'next/og'

export const runtime = 'edge'

/**
 * PWA icons at any square size (used: 192, 512).
 * Full-bleed gradient + centered monogram (maskable-safe, no rounding —
 * the OS applies the mask). Edge-rendered PNG, cached for a year.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ size: string }> }
) {
  const { size } = await params
  const px = size === '192' ? 192 : 512
  const font = Math.round(px * 0.52)

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 55%, #06b6d4 100%)',
          color: 'white',
          fontSize: font,
          fontWeight: 800,
        }}
      >
        ط
      </div>
    ),
    {
      width: px,
      height: px,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    }
  )
}
