import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'المشاريع | Projects',
  description: 'مجموعة من المشاريع في مختلف المجالات — تطوير ويب، ذكاء اصطناعي، وأنظمة سطح مكتب. A collection of projects across web development, AI, and desktop systems.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
