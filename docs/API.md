# Tareq Al-Omari Portfolio — API Reference

> Base URL: `http://localhost:5000/api` (dev) · `https://api.tareqalomari.dev/api` (prod)
> Auth: `Authorization: Bearer <token>` · Token expiry: 7 days

---

## Quick Reference

| Module | Endpoints | Auth |
|--------|-----------|------|
| Auth | 3 | 1 public, 2 protected |
| Projects | 6 | 2 public, 4 protected |
| Blog | 5 | 2 public, 3 protected |
| Messages | 5 | 1 public, 4 protected |
| Skills | 4 | 1 public, 3 protected |
| Settings | 2 | 1 public, 1 protected |
| Upload | 2 | 2 protected |
| Health | 1 | public |

---

## Auth — `/api/auth`

### `POST /api/auth/login`
Rate limited: 5 attempts per 15 min.

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@tareqalomari.dev","password":"admin123"}'
```

```json
// 200
{ "token": "eyJ...", "user": { "id": "uuid", "email": "...", "name": "...", "role": "admin" } }
// 401
{ "error": "Invalid credentials" }
```

### `GET /api/auth/me`
```bash
curl http://localhost:5000/api/auth/me -H "Authorization: Bearer <token>"
```

```json
// 200
{ "id": "uuid", "email": "...", "name": "...", "role": "admin", "created_at": "..." }
```

### `PUT /api/auth/password`
```bash
curl -X PUT http://localhost:5000/api/auth/password \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"currentPassword":"admin123","newPassword":"new456"}'
```

```json
// 200
{ "message": "Password updated" }
```

---

## Projects — `/api/projects`

### `GET /api/projects`
Query: `?category=ai&status=published&featured=true&page=1&limit=20`

```bash
curl "http://localhost:5000/api/projects?page=1&limit=10"
```

```json
// 200
{
  "data": [
    {
      "id": "uuid",
      "title_en": "Smart Shopping Agent",
      "title_ar": "نظام الوكيل الذكي للتسوق",
      "slug": "smart-shopping-agent",
      "brief_en": "AI-powered price comparison system",
      "brief_ar": "نظام مقارنة أسعار ذكي",
      "role": "Solo Developer",
      "tech_stack": ["Django", "PostgreSQL", "AI/ML"],
      "year": 2024,
      "category": "ai",
      "featured": true,
      "status": "published",
      "display_order": 1,
      "github_url": "https://github.com/...",
      "live_url": "https://..."
    }
  ],
  "meta": { "page": 1, "limit": 10, "total": 19, "totalPages": 2 }
}
```

### `GET /api/projects/:slug`

```bash
curl http://localhost:5000/api/projects/smart-shopping-agent
```

```json
// 200
{
  "id": "uuid",
  "title_en": "...",
  "title_ar": "...",
  "slug": "...",
  "description_en": "...",
  "description_ar": "...",
  "brief_en": "...",
  "brief_ar": "...",
  "role": "Solo Developer",
  "tech_stack": ["..."],
  "year": 2024,
  "timeline": "3 months",
  "github_url": "...",
  "live_url": "...",
  "featured": true,
  "display_order": 1,
  "category": "ai",
  "status": "published",
  "images": [
    { "id": "uuid", "project_id": "uuid", "url": "/uploads/img.jpg", "alt_text": "...", "display_order": 0 }
  ]
}
// 404
{ "error": "Project not found" }
```

### `POST /api/projects`
Required: `title_en`, `title_ar`, `slug`

```bash
curl -X POST http://localhost:5000/api/projects \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title_en": "New Project",
    "title_ar": "مشروع جديد",
    "slug": "new-project",
    "category": "fullstack",
    "tech_stack": ["React", "Node.js"],
    "year": 2026
  }'
```

```json
// 201 — created project object
// 400
{ "errors": [{ "msg": "English title is required", "param": "title_en" }] }
```

### `PUT /api/projects/:id`
Partial update — send only changed fields.

```bash
curl -X PUT http://localhost:5000/api/projects/<id> \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"featured": true, "display_order": 1}'
```

### `DELETE /api/projects/:id`
```bash
curl -X DELETE http://localhost:5000/api/projects/<id> -H "Authorization: Bearer <token>"
```

```json
// 200
{ "message": "Project deleted" }
```

### `PUT /api/projects/reorder/batch`
```bash
curl -X PUT http://localhost:5000/api/projects/reorder/batch \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"orders": [{"id": "uuid1", "display_order": 0}, {"id": "uuid2", "display_order": 1}]}'
```

---

## Blog — `/api/blog`

### `GET /api/blog`
Query: `?published=true&page=1&limit=20`

```bash
curl "http://localhost:5000/api/blog?published=true"
```

```json
// 200
{
  "data": [
    {
      "id": "uuid",
      "title_en": "Building APIs with .NET",
      "title_ar": "بناء APIs باستخدام .NET",
      "slug": "building-apis-dotnet",
      "excerpt_en": "...",
      "excerpt_ar": "...",
      "cover_image": "/uploads/cover.jpg",
      "tags": [".NET", "API"],
      "published": true,
      "published_at": "2026-06-15T00:00:00.000Z"
    }
  ],
  "meta": { "page": 1, "limit": 20, "total": 5, "totalPages": 1 }
}
```

### `GET /api/blog/:slug`
Query: `?admin=true` (bypasses published check for preview)

```bash
curl http://localhost:5000/api/blog/my-post
```

```json
// 200 — full post with content_en, content_ar
```

### `POST /api/blog`
```bash
curl -X POST http://localhost:5000/api/blog \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title_en": "My Post",
    "title_ar": "مقالي",
    "slug": "my-post",
    "content_en": "Full markdown content...",
    "tags": ["tech"],
    "published": true
  }'
```

### `PUT /api/blog/:id`
### `DELETE /api/blog/:id`

---

## Messages — `/api/messages`

### `POST /api/messages` (public)
```bash
curl -X POST http://localhost:5000/api/messages \
  -H "Content-Type: application/json" \
  -d '{"name":"Ahmed","email":"ahmed@example.com","subject":"Hello","message":"I would like to hire you for a project"}'
```

```json
// 201
{
  "id": "uuid",
  "name": "Ahmed",
  "email": "ahmed@example.com",
  "subject": "Hello",
  "message": "I would like to hire you for a project",
  "is_read": false,
  "replied": false,
  "created_at": "..."
}
```

### `GET /api/messages` (protected)
### `GET /api/messages/unread/count` (protected)
```json
// 200
{ "count": 3 }
```

### `PUT /api/messages/:id/read` (protected)
```json
// 200
{ "message": "Marked as read" }
```

### `DELETE /api/messages/:id` (protected)

---

## Skills — `/api/skills`

### `GET /api/skills`
```bash
curl http://localhost:5000/api/skills
```

```json
// 200
[
  { "id": "uuid", "name": ".NET (C#)", "category": "language", "proficiency": 4, "display_order": 1, "icon": null },
  { "id": "uuid", "name": "PostgreSQL", "category": "database", "proficiency": 4, "display_order": 5, "icon": null }
]
```

### `POST /api/skills` (protected)
### `PUT /api/skills/:id` (protected) — updates ALL fields
### `DELETE /api/skills/:id` (protected)

---

## Settings — `/api/settings`

### `GET /api/settings`
```bash
curl http://localhost:5000/api/settings
```

```json
// 200
{
  "site_title": "طارق العمري - مهندس برمجيات",
  "site_description": "موقع طارق العمري الشخصي",
  "email": "tareq@tareqalomari.dev"
}
```

### `PUT /api/settings` (protected)
```bash
curl -X PUT http://localhost:5000/api/settings \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"key": "site_title", "value": "طارق العمري - مهندس برمجيات"}'
```

---

## Upload — `/api/upload`

### `POST /api/upload` (protected)
Allowed: `jpg, jpeg, png, gif, webp, svg, pdf` · Max: 5MB

```bash
curl -X POST http://localhost:5000/api/upload \
  -H "Authorization: Bearer <token>" \
  -F "file=@image.jpg"
```

```json
// 200
{ "url": "/uploads/uuid-file.jpg", "filename": "uuid-file.jpg", "size": 12345, "mimetype": "image/jpeg" }
```

### `DELETE /api/upload/:filename` (protected)

---

## Health

### `GET /api/health`
```bash
curl http://localhost:5000/api/health
```

```json
{ "status": "ok", "timestamp": "2026-07-03T12:00:00.000Z" }
```

---

## TypeScript Types (for frontend)

```typescript
interface Project {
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
  images?: ProjectImage[]
  created_at: string
  updated_at: string
}

interface ProjectImage {
  id: string
  project_id: string
  url: string
  alt_text?: string
  display_order: number
}

interface BlogPost {
  id: string
  title_en: string
  title_ar: string
  slug: string
  excerpt_en?: string
  excerpt_ar?: string
  content_en?: string
  content_ar?: string
  cover_image?: string
  tags: string[]
  published: boolean
  published_at?: string
  created_at: string
  updated_at: string
}

interface Message {
  id: string
  name: string
  email: string
  subject?: string
  message: string
  is_read: boolean
  replied: boolean
  created_at: string
}

interface Skill {
  id: string
  name: string
  category: string
  proficiency: number // 1-5
  display_order: number
  icon?: string
}

interface Settings {
  [key: string]: any
}

interface PaginatedResponse<T> {
  data: T[]
  meta: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}
```

---

## Error Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Validation error / Bad request |
| 401 | Missing or invalid JWT |
| 404 | Resource not found / Route not found |
| 409 | Duplicate value (unique constraint) |
| 413 | File too large (>5MB) |
| 429 | Rate limit exceeded (100/15min or 5/15min login) |
| 500 | Internal server error |
