import type { Metadata } from "next"
import { Inter, Tajawal, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import { ClientLayout } from "@/components/ClientLayout"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const tajawal = Tajawal({ subsets: ["arabic"], weight: ["400", "500", "700", "800"], variable: "--font-tajawal" })
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" })

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  metadataBase: new URL('https://tareqalomari.dev'),
  title: {
    default: "طارق العمري - مهندس برمجيات | Tareq Al-Omari",
    template: "%s | طارق العمري",
  },
  description: "الموقع الشخصي لطارق العمري، مهندس برمجيات يمني متخصص في تطوير الأنظمة الخلفية (Backend) وتطبيقات الويب الحديثة. استعرض المشاريع، المدونة، والمهارات.",
  keywords: ["طارق العمري", "Tareq Al-Omari", "مهندس برمجيات", "backend developer", "مطور واجهات خلفية", "Yemen developer", "مبرمج يمني", "Python", "Node.js", ".NET", "PostgreSQL"],
  authors: [{ name: "Tareq Al-Omari", url: "https://tareqalomari.dev" }],
  creator: "Tareq Al-Omari",
  publisher: "Tareq Al-Omari",
  openGraph: {
    type: "website",
    locale: "ar_AR",
    alternateLocale: "en_US",
    siteName: "طارق العمري",
    title: "طارق العمري - مهندس برمجيات",
    description: "مهندس برمجيات متخصص في تطوير الأنظمة الخلفية وتطبيقات الويب الحديثة",
    url: "https://tareqalomari.dev",
  },
  twitter: {
    card: "summary_large_image",
    title: "طارق العمري - مهندس برمجيات",
    description: "مهندس برمجيات متخصص في تطوير الأنظمة الخلفية وتطبيقات الويب الحديثة",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className={`dark ${inter.variable} ${tajawal.variable} ${jetbrainsMono.variable} h-full antialiased`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: "Tareq Al-Omari",
              alternateName: "طارق العمري",
              givenName: "Tareq",
              familyName: "Al-Omari",
              jobTitle: "Backend Software Engineer",
              alumniOf: "University of Ibb",
              url: "https://tareqalomari.dev",
              sameAs: [
                "https://github.com/tareq-alomari",
                "https://linkedin.com/in/tareq-alomari",
              ],
              knowsAbout: ["Backend Development", "Python", "Node.js", ".NET", "PostgreSQL", "Docker", "REST APIs"],
            }),
          }}
        />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  )
}
