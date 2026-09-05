import type { Metadata } from "next"
import { Inter, Tajawal, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import { ClientLayout } from "@/components/ClientLayout"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const tajawal = Tajawal({ subsets: ["arabic"], weight: ["400", "500", "700", "800"], variable: "--font-tajawal" })
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" })

// NOTE: intentionally no `force-dynamic` — static shells prerender; admin and
// data-driven UI fetch client-side, slug metadata revalidates hourly.

const SITE = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'https://tareq-frontend.onrender.com'

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "طارق العمري - مهندس برمجيات | Tareq Al-Omari",
    template: "%s | طارق العمري",
  },
  description: "الموقع الشخصي لطارق العمري، مهندس برمجيات يمني متخصص في تطوير الأنظمة الخلفية (Backend) وتطبيقات الويب الحديثة. استعرض المشاريع، المدونة، والمهارات.",
  keywords: ["طارق العمري", "Tareq Al-Omari", "مهندس برمجيات", "backend developer", "مطور واجهات خلفية", "Yemen developer", "مبرمج يمني", "Python", "Node.js", ".NET", "PostgreSQL"],
  authors: [{ name: "Tareq Al-Omari", url: SITE }],
  creator: "Tareq Al-Omari",
  publisher: "Tareq Al-Omari",
  applicationName: "طارق العمري",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "طارق العمري",
  },
  alternates: { canonical: SITE },
  openGraph: {
    type: "website",
    locale: "ar_AR",
    alternateLocale: "en_US",
    siteName: "طارق العمري",
    title: "طارق العمري - مهندس برمجيات",
    description: "مهندس برمجيات متخصص في تطوير الأنظمة الخلفية وتطبيقات الويب الحديثة",
    url: SITE,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "طارق العمري - مهندس برمجيات" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "طارق العمري - مهندس برمجيات",
    description: "مهندس برمجيات متخصص في تطوير الأنظمة الخلفية وتطبيقات الويب الحديثة",
    images: ["/opengraph-image"],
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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
  icons: { icon: "/icon", apple: "/apple-icon" },
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className={`${inter.variable} ${tajawal.variable} ${jetbrainsMono.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Apply stored theme before paint to avoid a light/dark flash. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'){document.documentElement.classList.add('dark')}}catch(e){document.documentElement.classList.add('dark')}})()`,
          }}
        />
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
              url: SITE,
              sameAs: [
                "https://github.com/tareq-alomari",
                "https://linkedin.com/in/tareq-al-omari-29a6b325a/",
              ],
              knowsAbout: ["Backend Development", "Python", "Node.js", ".NET", "PostgreSQL", "Docker", "REST APIs"],
            // Escape < so a title containing </script> can't break out (self-XSS hardening).
            }).replace(/</g, '\\u003c'),
          }}
        />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  )
}
