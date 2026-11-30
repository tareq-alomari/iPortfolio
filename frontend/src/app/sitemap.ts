import { MetadataRoute } from 'next'
import { SERVER_API_URL, SITE_URL } from '@/lib/server-api'

const BASE_URL = SITE_URL
const API_URL = SERVER_API_URL

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    { path: '', priority: 1.0, changeFreq: 'weekly' as const },
    { path: '/projects', priority: 0.9, changeFreq: 'weekly' as const },
    { path: '/blog', priority: 0.8, changeFreq: 'weekly' as const },
    { path: '/about', priority: 0.7, changeFreq: 'monthly' as const },
    { path: '/contact', priority: 0.6, changeFreq: 'monthly' as const },
  ]

  const routes: MetadataRoute.Sitemap = staticRoutes.map((r) => ({
    url: `${BASE_URL}${r.path}`,
    lastModified: new Date(),
    changeFrequency: r.changeFreq,
    priority: r.priority,
  }))

  try {
    // Fetch projects
    const projectsRes = await fetch(`${API_URL}/projects?limit=100`)
    if (projectsRes.ok) {
      const projectsData = await projectsRes.json()
      projectsData.data?.forEach((project: any) => {
        routes.push({
          url: `${BASE_URL}/projects/${project.slug}`,
          lastModified: new Date(),
          changeFrequency: 'monthly',
          priority: 0.8,
        })
      })
    }

    // Fetch blog posts
    const blogRes = await fetch(`${API_URL}/blog?published=true&limit=100`)
    if (blogRes.ok) {
      const blogData = await blogRes.json()
      blogData.data?.forEach((post: any) => {
        routes.push({
          url: `${BASE_URL}/blog/${post.slug}`,
          lastModified: new Date(post.published_at || new Date()),
          changeFrequency: 'monthly',
          priority: 0.7,
        })
      })
    }
  } catch (error) {
    console.error('Error generating dynamic sitemap:', error)
  }

  return routes
}
