import type { Metadata } from 'next'

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tareq-frontend.onrender.com').replace(/\/$/, '')

export const metadata: Metadata = {
  title: 'تواصل معي | Contact',
  description: 'تواصل مع طارق العمري لمشروعك القادم أو أي استفسار. Get in touch with Tareq Al-Omari for your next project or any inquiry.',
  alternates: { canonical: `${SITE}/contact` },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
