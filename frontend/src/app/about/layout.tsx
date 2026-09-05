import type { Metadata } from 'next'

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tareq-frontend.onrender.com').replace(/\/$/, '')

export const metadata: Metadata = {
  title: 'من أنا | About',
  description: 'تعرف على طارق العمري — مهندس برمجيات متخصص في الواجهات الخلفية والأنظمة الموزعة. Meet Tareq Al-Omari, a software engineer focused on backend and distributed systems.',
  alternates: { canonical: `${SITE}/about` },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
