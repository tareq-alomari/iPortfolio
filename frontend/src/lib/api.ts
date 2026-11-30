import type {
  Project, PaginatedResponse, BlogPost, Skill, Message,
  AuthResponse, User, Settings, UploadResponse,
} from './types'

const isProd = process.env.NODE_ENV === 'production'
const API = process.env.NEXT_PUBLIC_API_URL || (isProd ? 'https://tareq-api.onrender.com/api' : 'http://localhost:5000/api')

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

type ReqOptions = RequestInit & { timeoutMs?: number; retries?: number }

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

function retryDelayMs(attempt: number, res?: Response): number {
  // Respect Retry-After when the backend sends it (seconds or HTTP date).
  const ra = res?.headers?.get('Retry-After')
  if (ra) {
    const secs = Number(ra)
    if (Number.isFinite(secs)) return Math.min(secs * 1000, 10000)
    const when = Date.parse(ra)
    if (Number.isFinite(when)) return Math.min(Math.max(when - Date.now(), 0), 10000)
  }
  // Exponential backoff with jitter: 600ms, 1200ms, ...
  return Math.min(600 * 2 ** attempt, 5000) + Math.random() * 200
}

async function req<T>(path: string, options?: ReqOptions): Promise<T> {
  const url = `${API}${path}`
  const { timeoutMs = 45000, retries, ...init } = options ?? {}
  const method = (init.method || 'GET').toUpperCase()
  // Only retry idempotent reads; writes (POST/PUT/DELETE) must not replay.
  const maxRetries = retries ?? (method === 'GET' ? 2 : 0)
  let attempt = 0
  // eslint-disable-next-line no-constant-condition
  while (true) {
    // Caller-provided signals are respected as-is; otherwise guard against hung requests.
    const ctrl = init.signal ? null : new AbortController()
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null
    try {
      const hasBody = init.body !== undefined && init.body !== null
      const res = await fetch(url, {
        ...init,
        signal: init.signal ?? ctrl?.signal,
        headers: {
          ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
          ...init.headers,
        },
      })
      if (res.status === 429 || (res.status >= 502 && res.status <= 504)) {
        if (attempt < maxRetries) {
          const wait = retryDelayMs(attempt, res)
          await res.arrayBuffer().catch(() => {})
          await sleep(wait)
          attempt++
          continue
        }
      }
      if (!res.ok) {
        // Expired/invalid token on an authenticated call -> drop it and bounce to login.
        // The login call itself carries no Authorization header, so bad credentials are unaffected.
        const sentAuth = (init.headers as Record<string, string> | undefined)?.['Authorization']
        if (res.status === 401 && sentAuth && typeof window !== 'undefined') {
          try { localStorage.removeItem('token') } catch { /* private mode */ }
          const next = window.location.pathname.startsWith('/admin/')
            ? `?next=${encodeURIComponent(window.location.pathname)}&expired=1`
            : '?expired=1'
          if (window.location.pathname !== '/admin') window.location.href = `/admin${next}`
        }
        const body = await res.json().catch(() => ({ error: res.statusText }))
        throw new ApiError(body.error || body.errors?.[0]?.msg || 'Request failed', res.status)
      }
      // Some endpoints (e.g. DELETE /categories) answer 204 with an empty body —
      // res.json() would throw on those, so parse text defensively.
      if (res.status === 204) return undefined as T
      const text = await res.text()
      return (text ? JSON.parse(text) : undefined) as T
    } catch (err: any) {
      if (err instanceof ApiError) throw err
      if (err?.name === 'AbortError') throw new ApiError('Request timed out, please try again', 408)
      // Network failure on a GET: one more chance after a short pause.
      if (attempt < maxRetries && method === 'GET') {
        await sleep(retryDelayMs(attempt))
        attempt++
        continue
      }
      throw err
    } finally {
      if (timer) clearTimeout(timer)
    }
  }
}

function authHeaders(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  try {
    const token = localStorage.getItem('token')
    return token ? { Authorization: `Bearer ${token}` } : {}
  } catch {
    return {}
  }
}

const enc = encodeURIComponent

// Localized labels for category slugs (the DB stores English slugs)
const CATEGORY_LABELS: Record<string, { ar: string; en: string }> = {
  backend: { ar: 'واجهات خلفية', en: 'Backend' },
  frontend: { ar: 'واجهات أمامية', en: 'Frontend' },
  fullstack: { ar: 'متكامل', en: 'Fullstack' },
  mobile: { ar: 'تطبيقات جوال', en: 'Mobile' },
  desktop: { ar: 'سطح مكتب', en: 'Desktop' },
  ai: { ar: 'ذكاء اصطناعي', en: 'AI' },
  devops: { ar: 'DevOps', en: 'DevOps' },
  tool: { ar: 'أدوات', en: 'Tools' },
  innovative: { ar: 'ابتكاري', en: 'Innovative' },
  language: { ar: 'لغات برمجة', en: 'Languages' },
  database: { ar: 'قواعد بيانات', en: 'Databases' },
  methodology: { ar: 'منهجيات', en: 'Methodologies' },
  other: { ar: 'أخرى', en: 'Other' },
}

export function categoryLabel(slug: string | undefined, locale: 'ar' | 'en'): string {
  if (!slug) return ''
  const entry = CATEGORY_LABELS[slug]
  return entry ? (locale === 'ar' ? entry.ar : entry.en) : slug
}

// Resolve an image src to a loadable URL:
// - absolute http(s) URLs are returned as-is
// - `/uploads/*` paths live on the backend, so prefix with the API host
// - `/images/*` paths are frontend-local (public/) and returned as-is
const API_BASE = API.replace(/\/api$/, '')

export function paginate<T>(items: T[], page: number, perPage: number): { visible: T[]; totalPages: number; safePage: number } {
  const totalPages = Math.max(1, Math.ceil(items.length / perPage))
  const safePage = Math.min(Math.max(1, page), totalPages)
  return { visible: items.slice((safePage - 1) * perPage, safePage * perPage), totalPages, safePage }
}

export interface AnalyticsSummary {
  days: number
  totals: { views: number; uniques: number }
  today: { views: number; uniques: number }
  series: { day: string; views: number; uniques: number }[]
  topPages: { path: string; views: number }[]
  topReferrers: { ref: string; views: number }[]
  browsers: { name: string; views: number }[]
  devices: { name: string; views: number }[]
}

// First-party analytics (no cookies, hashed visitor id, admin pages excluded)
export const analytics = {
  track: (data: { path: string; referrer?: string; lang?: string }) => {
    const url = `${API}/analytics/track`
    const body = JSON.stringify(data)
    try {
      if (typeof navigator !== 'undefined' && 'sendBeacon' in navigator) {
        const ok = navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }))
        if (ok) return Promise.resolve()
      }
    } catch { /* fall through to fetch */ }
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {})
  },
  summary: (days = 14) =>
    req<{ status: string; data: AnalyticsSummary }>(`/analytics/summary?days=${days}`, {
      headers: authHeaders(),
    }),
}

/** Canonical public site URL (no trailing slash). */
export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || 'https://tareq-frontend.onrender.com'
  return raw.replace(/\/$/, '')
}

/**
 * Absolute URL for crawlers (OG/Twitter REQUIRE absolute http(s) URLs).
 * - absolute http(s) → as-is
 * - `/uploads/*` → backend host (served by the API)
 * - everything else local (`/images/*`) → frontend site host
 */
export function absoluteSiteUrl(src?: string | null): string | undefined {
  if (!src) return undefined
  if (/^https?:\/\//i.test(src)) return src
  if (src.startsWith('/uploads')) return `${API_BASE}${src}`
  if (src.startsWith('/')) return `${siteUrl()}${src}`
  return undefined
}

export function scrollToTopSmooth() {
  if (typeof window === 'undefined') return
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
}

export function resolveImage(src?: string | null): string | undefined {
  if (!src) return undefined
  if (/^https?:\/\//i.test(src)) return src
  if (src.startsWith('/uploads')) return `${API_BASE}${src}`
  return src
}

// Auth
export const auth = {
  login: (email: string, password: string) =>
    req<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () =>
    req<User>('/auth/me', { headers: authHeaders() }),
  updatePassword: (currentPassword: string, newPassword: string) =>
    req<{ message: string }>('/auth/password', {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
}

// Projects
// authHeaders() is a no-op for visitors but identifies admins to the backend,
// which gates draft visibility (published-only for anonymous).
export const projects = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : ''
    return req<PaginatedResponse<Project>>(`/projects${qs}`, { headers: authHeaders() })
  },
  get: (slug: string) => req<Project>(`/projects/${enc(slug)}`, { headers: authHeaders() }),
  create: (data: Partial<Project>) =>
    req<Project>('/projects', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<Project>) =>
    req<Project>(`/projects/${enc(id)}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    }),
  remove: (id: string) =>
    req<{ message: string }>(`/projects/${enc(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    }),
  reorder: (orders: { id: string; display_order: number }[]) =>
    req<{ message: string }>('/projects/reorder/batch', {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ orders }),
    }),
}

// Blog (same draft-gating contract as projects; ?admin=true is legacy).
export const blog = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : ''
    return req<PaginatedResponse<BlogPost>>(`/blog${qs}`, { headers: authHeaders() })
  },
  get: (slug: string, admin?: boolean) =>
    req<BlogPost>(`/blog/${enc(slug)}${admin ? '?admin=true' : ''}`, { headers: authHeaders() }),
  create: (data: Partial<BlogPost>) =>
    req<BlogPost>('/blog', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<BlogPost>) =>
    req<BlogPost>(`/blog/${enc(id)}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    }),
  remove: (id: string) =>
    req<{ message: string }>(`/blog/${enc(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    }),
}

// Contact Log
export const contactLog = {
  list: () => req<any[]>('/contact-log', { headers: authHeaders() }),
  clear: () => req<{ deleted: number }>('/contact-log', { method: 'DELETE', headers: authHeaders() }),
}

// Messages
export const messages = {
  list: () => req<Message[]>('/messages', { headers: authHeaders() }),
  unreadCount: () =>
    req<{ count: number }>('/messages/unread/count', { headers: authHeaders() }),
  create: (data: { name: string; email: string; subject?: string; message: string }) =>
    req<Message>('/messages', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  markAsRead: (id: string) =>
    req<{ message: string }>(`/messages/${enc(id)}/read`, {
      method: 'PUT',
      headers: authHeaders(),
    }),
  markReplied: (id: string, replied = true) =>
    req<{ message: string }>(`/messages/${enc(id)}/replied`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ replied }),
    }),
  remove: (id: string) =>
    req<{ message: string }>(`/messages/${enc(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    }),
}

// Skills
export const skills = {
  list: () => req<Skill[]>('/skills'),
  create: (data: Partial<Skill>) =>
    req<Skill>('/skills', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<Skill>) =>
    req<Skill>(`/skills/${enc(id)}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    }),
  remove: (id: string) =>
    req<{ message: string }>(`/skills/${enc(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    }),
}

// Settings
export const DEFAULT_RESUME_URL =
  'https://drive.google.com/file/d/1vqbm_ebNC12pmbCwORXLMN4N3r3NXlFz/view?usp=sharing'

export const resumeUrlFromSettings = (s?: Record<string, any> | null): string => {
  const v = s?.['resume_url']
  return typeof v === 'string' && v.trim() ? v.trim() : DEFAULT_RESUME_URL
}

// Social/contact links (editable via Settings keys; hardcoded fallbacks)
export interface SocialLinks {
  github: string
  linkedin: string
  whatsapp: string
  email: string
  phone: string
}

export const DEFAULT_SOCIALS: SocialLinks = {
  github: 'https://github.com/tareq-alomari',
  linkedin: 'https://linkedin.com/in/tareq-al-omari-29a6b325a/',
  whatsapp: 'https://wa.me/967715299909',
  email: 'tareq.software.developer@gmail.com',
  phone: '+967 715299909',
}

export function socialsFromSettings(s?: Record<string, any> | null): SocialLinks {
  const pick = (key: string, fb: string): string => {
    const v = s?.[key]
    return typeof v === 'string' && v.trim() ? v.trim() : fb
  }
  return {
    github: pick('social_github', DEFAULT_SOCIALS.github),
    linkedin: pick('social_linkedin', DEFAULT_SOCIALS.linkedin),
    whatsapp: pick('social_whatsapp', DEFAULT_SOCIALS.whatsapp),
    email: pick('contact_email', DEFAULT_SOCIALS.email),
    phone: pick('contact_phone', DEFAULT_SOCIALS.phone),
  }
}
// Homepage + Footer (+ ChatWidget on open) all request /settings on the same
// page view. Dedupe concurrent calls and cache for 5 minutes so one page view
// costs a single GET instead of 2-3.
let settingsCache: { data: Settings; expires: number } | null = null
let settingsInflight: Promise<Settings> | null = null
const SETTINGS_TTL_MS = 5 * 60 * 1000

export const settings = {
  get: () => {
    const now = Date.now()
    if (settingsCache && settingsCache.expires > now) return Promise.resolve(settingsCache.data)
    if (settingsInflight) return settingsInflight
    settingsInflight = req<Settings>('/settings')
      .then((data) => {
        settingsCache = { data: data || {}, expires: Date.now() + SETTINGS_TTL_MS }
        return settingsCache.data
      })
      .finally(() => { settingsInflight = null })
    return settingsInflight
  },
  update: (key: string, value: any) => {
    // Invalidate so admin edits are visible immediately.
    settingsCache = null
    return req<{ key: string; value: any }>('/settings', {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ key, value }),
    })
  },
  remove: (key: string) => {
    settingsCache = null
    return req<{ message: string }>(`/settings/${enc(key)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    })
  },
}

// Resume (stored as `resume_url` setting; backend /api/resume redirects to it)
export const resume = {
  getUrl: async (): Promise<string> => {
    const s = await settings.get()
    return resumeUrlFromSettings(s)
  },
  updateUrl: (url: string) => settings.update('resume_url', url),
  directUrl: () => `${API_BASE}/api/resume`,
}

// Upload
export const upload = {
  upload: async (file: File) => {
    const form = new FormData()
    form.append('file', file)
    let token: string | null = null
    try { token = typeof window === 'undefined' ? null : localStorage.getItem('token') } catch { token = null }
    const res = await fetch(`${API}/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    })
    if (!res.ok) {
      const body = await res.json().catch(() => ({ error: res.statusText }))
      throw new ApiError(body.error || 'Upload failed', res.status)
    }
    return res.json() as Promise<UploadResponse>
  },
  remove: (filename: string) =>
    req<{ message: string }>(`/upload/${enc(filename)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    }),
}

// Testimonials
export const testimonials = {
  listPublic: () => req<{ status: string; data: import('./types').Testimonial[] }>('/testimonials'),
  listAdmin: () => req<{ status: string; data: import('./types').Testimonial[] }>('/testimonials/admin', { headers: authHeaders() }),
  createPublic: (data: Partial<import('./types').Testimonial>) =>
    req<{ status: string; data: import('./types').Testimonial }>('/testimonials', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateStatus: (id: string, status: string) =>
    req<{ status: string; data: import('./types').Testimonial }>(`/testimonials/${enc(id)}/status`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    }),
  update: (id: string, data: Partial<import('./types').Testimonial>) =>
    req<{ status: string; data: import('./types').Testimonial }>(`/testimonials/${enc(id)}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    }),
  remove: (id: string) =>
    req<void>(`/testimonials/${enc(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    }),
}

// Categories
export const categories = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : ''
    return req<{ status: string; data: import('./types').Category[] }>(`/categories${qs}`)
  },
  create: (data: Partial<import('./types').Category>) =>
    req<{ status: string; data: import('./types').Category }>('/categories', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<import('./types').Category>) =>
    req<{ status: string; data: import('./types').Category }>(`/categories/${enc(id)}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    }),
  remove: (id: string) =>
    req<void>(`/categories/${enc(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    }),
}

export interface ChatProject {
  slug: string
  title_en: string
  title_ar: string
  brief_en?: string
  brief_ar?: string
  cover_image?: string
}

export interface ChatAction {
  type: 'book' | 'project' | 'socials' | 'projects'
  projects?: ChatProject[]
}

// AI Chat
export const chat = {
  send: (message: string, sessionId?: string) =>
    req<{ status: string; data: { sessionId: string; reply: string; actions?: ChatAction[] } }>('/chat/send', {
      method: 'POST',
      timeoutMs: 120000, // LLM replies can take a while
      body: JSON.stringify({ message, sessionId }),
    }),
  submitLead: (data: { sessionId: string; name: string; contact: string; kind: 'consultation' | 'project'; details?: string }) =>
    req<{ status: string; data: { messageId: string } }>('/chat/lead', {
      method: 'POST',
      timeoutMs: 30000,
      body: JSON.stringify(data),
    }),
  getAdminSessions: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : ''
    return req<{ status: string; data: any[] }>(`/chat/admin/sessions${qs}`, {
      headers: authHeaders(),
    })
  },
  getAdminSessionMessages: (id: string) =>
    req<{ status: string; data: { session: any; messages: any[] } }>(`/chat/admin/sessions/${enc(id)}`, {
      headers: authHeaders(),
    }),
}
