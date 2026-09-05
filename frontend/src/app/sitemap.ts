import { MetadataRoute } from 'next'

const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tareq-frontend.onrender.com').replace(/\/$/, '')
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://tareq-api.onrender.com/api'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    { path: '', priority: 1.0, changeFreq: 'weekly' as const },
    { path: '/projects', priority: 0.9, changeFreq: 'weekly' as const },
    { path: '/blog', priority: 0.8, changeFreq: 'weekly' as const },
    { path: '/about', priority: 0.7, changeFreq: 'monthly' as const },
    { path: '/contact', priority: 0.6, changeFreq: 'monthly' as const },
  ]

  // No lastModified on statics: `new Date()` here marks every URL "changed now"
  // on each request and forces wasteful recrawls.
  const routes: MetadataRoute.Sitemap = staticRoutes.map((r) => ({
    url: `${BASE_URL}${r.path}`,
    changeFrequency: r.changeFreq,
    priority: r.priority,
  }))

  try {
    // Timeouts: a slow backend must delay the sitemap, never hang it.
    const projectsRes = await fetch(`${API_URL}/projects?limit=100`, { signal: AbortSignal.timeout(10000) })
    if (projectsRes.ok) {
      const projectsData = await projectsRes.json()
      const list = Array.isArray(projectsData?.data) ? projectsData.data : []
      list.filter((p: any) => p.slug).forEach((project: any) => {
        routes.push({
          url: `${BASE_URL}/projects/${project.slug}`,
          lastModified: new Date(project.updated_at || new Date()),
          changeFrequency: 'monthly',
          priority: 0.8,
        })
      })
    }

    // Fetch blog posts
    const blogRes = await fetch(`${API_URL}/blog?published=true&limit=100`, { signal: AbortSignal.timeout(10000) })
    if (blogRes.ok) {
      const blogData = await blogRes.json()
      const list = Array.isArray(blogData?.data) ? blogData.data : []
      list.filter((p: any) => p.slug).forEach((post: any) => {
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
