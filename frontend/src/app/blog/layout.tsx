import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'المدونة | Blog',
  description: 'مقالات حول البرمجة والتقنية: واجهات خلفية، قواعد بيانات، وذكاء اصطناعي. Articles about programming and technology: backend, databases, and AI.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
