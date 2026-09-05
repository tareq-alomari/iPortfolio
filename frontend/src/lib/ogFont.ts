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

export function loadArabicFonts(): Promise<OgFont[]> {
  if (!cache) {
    cache = (async () => {
      const [bold, regular] = await Promise.all([
        fetch(
          'https://github.com/google/fonts/raw/main/ofl/tajawal/Tajawal-Bold.ttf'
        ).then((r) => {
          if (!r.ok) throw new Error('font fetch failed')
          return r.arrayBuffer()
        }),
        fetch(
          'https://github.com/google/fonts/raw/main/ofl/tajawal/Tajawal-Regular.ttf'
        ).then((r) => {
          if (!r.ok) throw new Error('font fetch failed')
          return r.arrayBuffer()
        }),
      ])
      return [
        { name: 'Tajawal', data: bold, weight: 800, style: 'normal' },
        { name: 'Tajawal', data: regular, weight: 400, style: 'normal' },
      ]
    })()
    cache.catch(() => {
      cache = null
    })
  }
  return cache
}
