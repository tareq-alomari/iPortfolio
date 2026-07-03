'use client'

import { useEffect, useState } from 'react'
import { ExternalLink, GitFork, Star, GitCommit } from 'lucide-react'

interface GitHubStats {
  publicRepos: number
  totalStars: number
  totalForks: number
  totalCommits: number
}

export function GitHubStatsWidget() {
  const [stats, setStats] = useState<GitHubStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const username = 'tareq-alomari'
    Promise.all([
      fetch(`https://api.github.com/users/${username}`).then(r => r.json()),
      fetch(`https://api.github.com/users/${username}/repos?per_page=100`).then(r => r.json()),
    ]).then(([user, repos]) => {
      const totalStars = Array.isArray(repos) ? repos.reduce((sum: number, r: any) => sum + (r.stargazers_count || 0), 0) : 0
      const totalForks = Array.isArray(repos) ? repos.reduce((sum: number, r: any) => sum + (r.forks_count || 0), 0) : 0
      setStats({
        publicRepos: user.public_repos || 0,
        totalStars,
        totalForks,
        totalCommits: 0,
      })
    }).catch(() => {
      setStats(null)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return null
  if (!stats) return null

  const items = [
    { icon: GitFork, value: stats.publicRepos, label: 'Repositories' },
    { icon: Star, value: stats.totalStars, label: 'Stars' },
    { icon: GitFork, value: stats.totalForks, label: 'Forks' },
  ]

  return (
    <a
      href="https://github.com/tareq-alomari"
      target="_blank"
      rel="noreferrer"
      className="group flex items-center gap-4 rounded-xl border border-border bg-white p-4 transition-all hover:border-primary/50 hover:shadow-md"
    >
      <div className="rounded-lg bg-primary-50 p-2.5 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
      </div>
      <div className="flex flex-1 gap-4">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="text-center">
              <p className="text-lg font-bold">{item.value}</p>
              <p className="text-xs text-text-muted">{item.label}</p>
            </div>
          )
        })}
      </div>
      <ExternalLink size={16} className="text-text-muted opacity-0 transition-all group-hover:opacity-100" />
    </a>
  )
}
