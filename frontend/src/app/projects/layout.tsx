import type { Metadata } from 'next'

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tareq-frontend.onrender.com').replace(/\/$/, '')

export const metadata: Metadata = {
  title: 'المشاريع | Projects',
  description: 'مجموعة من المشاريع في مختلف المجالات — تطوير ويب، ذكاء اصطناعي، وأنظمة سطح مكتب. A collection of projects across web development, AI, and desktop systems.',
  // Without this, listing routes inherit the root canonical (/) and dilute indexing.
  alternates: { canonical: `${SITE}/projects` },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
