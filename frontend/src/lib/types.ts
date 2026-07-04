export interface Category {
  id: string
  name_en: string
  name_ar: string
  type: string
  created_at?: string
}

export interface Project {
  id: string
  title_en: string
  title_ar: string
  slug: string
  description_en?: string
  description_ar?: string
  brief_en?: string
  brief_ar?: string
  role?: string
  tech_stack: string[]
  year?: number
  timeline?: string
  github_url?: string
  live_url?: string
  featured: boolean
  display_order: number
  category: string
  status: string
  cover_image?: string
  images?: ProjectImage[]
  created_at: string
  updated_at: string
}

export interface ProjectImage {
  id: string
  project_id: string
  url: string
  alt_text?: string
  display_order: number
}

export interface BlogPost {
  id: string
  title_en: string
  title_ar: string
  slug: string
  excerpt_en?: string
  excerpt_ar?: string
  content_en?: string
  content_ar?: string
  cover_image?: string
  category?: string
  tags: string[]
  published: boolean
  published_at?: string
  created_at: string
  updated_at: string
}

export interface Message {
  id: string
  name: string
  email: string
  subject?: string
  message: string
  is_read: boolean
  replied: boolean
  created_at: string
}

export interface Skill {
  id: string
  name: string
  name_ar?: string
  category: string
  proficiency: number
  display_order: number
  icon?: string
}

export interface User {
  id: string
  email: string
  name: string
  role: string
  created_at?: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: { page: number; limit: number; total: number; totalPages: number }
}

export interface Settings {
  [key: string]: any
}

export interface UploadResponse {
  url: string
  filename: string
  size: number
  mimetype: string
}

export interface Testimonial {
  id: string
  name: string
  position?: string
  content: string
  rating: number
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
}
