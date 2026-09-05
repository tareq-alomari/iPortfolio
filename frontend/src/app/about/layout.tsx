import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'من أنا | About',
  description: 'تعرف على طارق العمري — مهندس برمجيات متخصص في الواجهات الخلفية والأنظمة الموزعة. Meet Tareq Al-Omari, a software engineer focused on backend and distributed systems.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
