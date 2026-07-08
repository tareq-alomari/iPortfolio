import type {
  Project, PaginatedResponse, BlogPost, Skill, Message,
  AuthResponse, User, Settings, UploadResponse,
} from './types'

const isProd = process.env.NODE_ENV === 'production'
const API = process.env.NEXT_PUBLIC_API_URL || (isProd ? 'https://tareq-api.onrender.com/api' : 'http://localhost:5000/api')

class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function req<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${API}${path}`
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }))
    throw new ApiError(body.error || body.errors?.[0]?.msg || 'Request failed', res.status)
  }
  return res.json()
}

function authHeaders(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  const token = localStorage.getItem('token')
  return token ? { Authorization: `Bearer ${token}` } : {}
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
export const projects = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : ''
    return req<PaginatedResponse<Project>>(`/projects${qs}`)
  },
  get: (slug: string) => req<Project>(`/projects/${slug}`),
  create: (data: Partial<Project>) =>
    req<Project>('/projects', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<Project>) =>
    req<Project>(`/projects/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    }),
  remove: (id: string) =>
    req<{ message: string }>(`/projects/${id}`, {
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

// Blog
export const blog = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : ''
    return req<PaginatedResponse<BlogPost>>(`/blog${qs}`)
  },
  get: (slug: string, admin?: boolean) =>
    req<BlogPost>(`/blog/${slug}${admin ? '?admin=true' : ''}`),
  create: (data: Partial<BlogPost>) =>
    req<BlogPost>('/blog', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<BlogPost>) =>
    req<BlogPost>(`/blog/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    }),
  remove: (id: string) =>
    req<{ message: string }>(`/blog/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    }),
}

// Contact Log
export const contactLog = {
  list: () => req<any[]>('/contact-log', { headers: authHeaders() }),
}

// Messages
export const messages = {
  list: () => req<Message[]>('/messages', { headers: authHeaders() }),
  unreadCount: () =>
    req<{ count: number }>('/messages/unread/count', { headers: authHeaders() }),
  create: (data: { name: string; email: string; subject?: string; message: string; recaptchaToken?: string }) =>
    req<Message>('/messages', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  markAsRead: (id: string) =>
    req<{ message: string }>(`/messages/${id}/read`, {
      method: 'PUT',
      headers: authHeaders(),
    }),
  remove: (id: string) =>
    req<{ message: string }>(`/messages/${id}`, {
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
    req<Skill>(`/skills/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    }),
  remove: (id: string) =>
    req<{ message: string }>(`/skills/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    }),
}

// Settings
export const settings = {
  get: () => req<Settings>('/settings'),
  update: (key: string, value: any) =>
    req<{ key: string; value: any }>('/settings', {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ key, value }),
    }),
}

// Upload
export const upload = {
  upload: async (file: File) => {
    const form = new FormData()
    form.append('file', file)
    const token = localStorage.getItem('token')
    const res = await fetch(`${API}/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    })
    if (!res.ok) throw new ApiError((await res.json()).error, res.status)
    return res.json() as Promise<UploadResponse>
  },
  remove: (filename: string) =>
    req<{ message: string }>(`/upload/${filename}`, {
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
    req<{ status: string; data: import('./types').Testimonial }>(`/testimonials/${id}/status`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    }),
  update: (id: string, data: Partial<import('./types').Testimonial>) =>
    req<{ status: string; data: import('./types').Testimonial }>(`/testimonials/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    }),
  remove: (id: string) =>
    req<void>(`/testimonials/${id}`, {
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
    req<{ status: string; data: import('./types').Category }>(`/categories/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data),
    }),
  remove: (id: string) =>
    req<void>(`/categories/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    }),
}

// AI Chat
export const chat = {
  send: (message: string, sessionId?: string) =>
    req<{ status: string; data: { sessionId: string; reply: string } }>('/chat/send', {
      method: 'POST',
      body: JSON.stringify({ message, sessionId }),
    }),
  getAdminSessions: () =>
    req<{ status: string; data: any[] }>('/chat/admin/sessions', {
      headers: authHeaders(),
    }),
  getAdminSessionMessages: (id: string) =>
    req<{ status: string; data: { session: any; messages: any[] } }>(`/chat/admin/sessions/${id}`, {
      headers: authHeaders(),
    }),
}
