import type { Metadata } from 'next'

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tareq-frontend.onrender.com').replace(/\/$/, '')

export const metadata: Metadata = {
  title: 'المدونة | Blog',
  description: 'مقالات حول البرمجة والتقنية: واجهات خلفية، قواعد بيانات، وذكاء اصطناعي. Articles about programming and technology: backend, databases, and AI.',
  alternates: { canonical: `${SITE}/blog` },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
