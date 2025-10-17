'use client'

import { useEffect, useState } from 'react'
import { projects as projectsApi, messages as messagesApi, skills as skillsApi, blog as blogApi } from '@/lib/api'
import { FolderKanban, Mail, BarChart3, FileEdit } from 'lucide-react'

export default function DashboardPage() {
  const [stats, setStats] = useState({ projects: 0, messages: 0, unread: 0, skills: 0, posts: 0 })

  useEffect(() => {
    Promise.all([
      projectsApi.list({ limit: '1' }),
      messagesApi.unreadCount(),
      skillsApi.list(),
      blogApi.list({ limit: '1' }),
    ]).then(([p, m, s, b]) => {
      setStats({ projects: p.meta.total, unread: m.count, skills: s.length, posts: b.meta.total, messages: 0 })
    }).catch(console.error)
  }, [])

  const cards = [
    { label: 'Projects', value: stats.projects, icon: FolderKanban, color: 'text-blue-600 bg-blue-50' },
    { label: 'Blog Posts', value: stats.posts, icon: FileEdit, color: 'text-purple-600 bg-purple-50' },
    { label: 'Unread Messages', value: stats.unread, icon: Mail, color: 'text-green-600 bg-green-50' },
    { label: 'Skills', value: stats.skills, icon: BarChart3, color: 'text-orange-600 bg-orange-50' },
  ]

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Dashboard</h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border border-border p-5">
            <div className={`mb-3 inline-flex rounded-lg p-2.5 ${c.color}`}>
              <c.icon size={20} />
            </div>
            <p className="text-2xl font-bold">{c.value}</p>
            <p className="text-sm text-text-muted">{c.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
