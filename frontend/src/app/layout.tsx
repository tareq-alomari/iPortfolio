import type { Metadata } from "next"
import { Inter, Tajawal } from "next/font/google"
import "./globals.css"
import { LocaleProvider } from "@/context/LocaleContext"
import { Navbar } from "@/components/Navbar"
import { Footer } from "@/components/Footer"

export const dynamic = 'force-dynamic'

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const tajawal = Tajawal({ subsets: ["arabic"], weight: ["400", "500", "700", "800"], variable: "--font-tajawal" })

export const metadata: Metadata = {
  title: "طارق العمري - مهندس برمجيات",
  description: "الموقع الشخصي لطارق العمري، مهندس برمجيات متخصص في تطوير الواجهات الخلفية",
  icons: { icon: "/favicon.ico" },
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className={`${inter.variable} ${tajawal.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <LocaleProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </LocaleProvider>
      </body>
    </html>
  )
}
