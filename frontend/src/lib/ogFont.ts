/**
 * Arabic-capable fonts for next/og ImageResponse routes.
 * The OG renderer cannot subset system fonts for Arabic script
 * (lookupType/substFormat crash), so Tajawal is fetched explicitly.
 */
export interface OgFont {
  name: string
  data: ArrayBuffer
  weight: 400 | 800
  style: 'normal'
}

let cache: Promise<OgFont[]> | null = null

async function fetchFont(url: string): Promise<ArrayBuffer> {
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) })
  if (!res.ok) throw new Error('font fetch failed')
  return res.arrayBuffer()
}

// Never rejects: a degraded OG image (fallback font) beats a 500 that breaks
// every link preview when GitHub is slow or blocked.
export function loadArabicFonts(): Promise<OgFont[]> {
  if (!cache) {
    cache = (async () => {
      try {
        const [bold, regular] = await Promise.all([
          fetchFont('https://github.com/google/fonts/raw/main/ofl/tajawal/Tajawal-Bold.ttf'),
          fetchFont('https://github.com/google/fonts/raw/main/ofl/tajawal/Tajawal-Regular.ttf'),
        ])
        return [
          { name: 'Tajawal', data: bold, weight: 800, style: 'normal' },
          { name: 'Tajawal', data: regular, weight: 400, style: 'normal' },
        ]
      } catch {
        return []
      }
    })()
  }
  return cache
}
