import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'تواصل معي | Contact',
  description: 'تواصل مع طارق العمري لمشروعك القادم أو أي استفسار. Get in touch with Tareq Al-Omari for your next project or any inquiry.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
