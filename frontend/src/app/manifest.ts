import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'طارق العمري — مهندس برمجيات',
    short_name: 'طارق العمري',
    description: 'الموقع الشخصي لطارق العمري: مشاريع، مدونة، مهارات وتواصل.',
    lang: 'ar',
    dir: 'rtl',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#0f172a',
    theme_color: '#0f172a',
    categories: ['developer', 'portfolio', 'technology'],
    icons: [
      { src: '/icon', sizes: '32x32', type: 'image/png' },
      { src: '/pwa-icons/192', sizes: '192x192', type: 'image/png' },
      {
        src: '/pwa-icons/512',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-icons/512',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  }
}
