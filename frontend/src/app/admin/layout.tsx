'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { auth as authApi } from '@/lib/api'
import { LayoutDashboard, FolderKanban, FileEdit, Mail, BarChart3, Settings, LogOut, Menu, X } from 'lucide-react'

const sidebarLinks = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { href: '/admin/blog', label: 'Blog', icon: FileEdit },
  { href: '/admin/messages', label: 'Messages', icon: Mail },
  { href: '/admin/skills', label: 'Skills', icon: BarChart3 },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [authed, setAuthed] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) { router.push('/admin'); return }
    authApi.me().then(() => setAuthed(true)).catch(() => { localStorage.removeItem('token'); router.push('/admin') })
  }, [router])

  if (pathname === '/admin') return <>{children}</>
  if (!authed) return null

  const logout = () => { localStorage.removeItem('token'); router.push('/admin') }

  return (
    <div className="flex min-h-[80vh]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/20 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed bottom-0 left-0 top-16 z-50 w-64 border-r border-border bg-white transition-transform md:static md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <nav className="flex flex-col gap-1 p-4">
          {sidebarLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                pathname === l.href ? 'bg-primary text-white' : 'text-text-muted hover:bg-surface-alt'
              }`}
            >
              <l.icon size={18} /> {l.label}
            </Link>
          ))}
          <button onClick={logout} className="mt-4 flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-500 transition-colors hover:bg-red-50">
            <LogOut size={18} /> Logout
          </button>
        </nav>
      </aside>

      {/* Main */}
      <div className="flex-1 p-6">
        <div className="mb-6 flex items-center gap-4 md:hidden">
          <button onClick={() => setSidebarOpen(true)}><Menu /></button>
        </div>
        {children}
      </div>
    </div>
  )
}
