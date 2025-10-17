# 22 - API Design & Contracts

## Executive Summary

Complete API specification for the Tareq Al-Omari Portfolio System. The API follows RESTful conventions with JSON request/response bodies. All endpoints are prefixed with `/api`.

## Base URL

```
Development: http://localhost:5000/api
Production: https://api.tareqalomari.dev/api
```

## Authentication

All protected endpoints require a JWT Bearer token in the Authorization header.

```
Authorization: Bearer <token>
```

Token obtained via `POST /api/auth/login`.

## Endpoint Specifications

### 1. Authentication

#### POST /api/auth/login
Authenticate admin user and receive JWT token.

**Request Body**:
```json
{
  "email": "admin@tareqalomari.dev",
  "password": "admin123"
}
```

**Success Response** (200):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "admin@tareqalomari.dev",
    "name": "Tareq Al-Omari",
    "role": "admin"
  }
}
```

**Error Response** (401):
```json
{
  "error": "Invalid credentials"
}
```

**Validation**: email (valid email), password (not empty)

---

#### GET /api/auth/me
Get current authenticated user's profile.

**Headers**: Authorization: Bearer \<token\>

**Success Response** (200):
```json
{
  "id": "uuid",
  "email": "admin@tareqalomari.dev",
  "name": "Tareq Al-Omari",
  "role": "admin",
  "created_at": "2026-01-01T00:00:00.000Z"
}
```

---

#### PUT /api/auth/password
Update authenticated user's password.

**Headers**: Authorization: Bearer \<token\>

**Request Body**:
```json
{
  "currentPassword": "old123",
  "newPassword": "new456"
}
```

**Validation**: currentPassword (not empty), newPassword (min 6 chars)

---

### 2. Projects

#### GET /api/projects
List all projects with optional filtering.

**Query Parameters**:
| Param | Type | Description |
|-------|------|-------------|
| category | string | Filter by category (backend, ai, mobile, etc.) |
| status | string | Filter by status (published, draft) |
| featured | boolean | Filter featured only |

**Success Response** (200):
```json
[
  {
    "id": "uuid",
    "title_en": "Smart Shopping Agent",
    "title_ar": "نظام الوكيل الذكي للتسوق",
    "slug": "smart-shopping-agent",
    "brief_en": "AI-powered price comparison system",
    "brief_ar": "نظام مقارنة أسعار ذكي",
    "tech_stack": ["Django", "PostgreSQL", "AI/ML"],
    "category": "ai",
    "featured": true,
    "year": 2024,
    "github_url": "https://github.com/...",
    "live_url": "https://...",
    "status": "published"
  }
]
```

---

#### GET /api/projects/:slug
Get single project by slug with images.

**Success Response** (200):
```json
{
  "id": "uuid",
  "title_en": "Smart Shopping Agent",
  "title_ar": "نظام الوكيل الذكي للتسوق",
  "slug": "smart-shopping-agent",
  "description_en": "Full project description...",
  "description_ar": "وصف كامل للمشروع...",
  "role": "Solo Developer",
  "tech_stack": ["Django", "PostgreSQL", "AI/ML"],
  "year": 2024,
  "timeline": "3 months",
  "github_url": "https://github.com/...",
  "live_url": "https://...",
  "featured": true,
  "category": "ai",
  "status": "published",
  "images": [
    { "id": "uuid", "url": "/uploads/img1.jpg", "alt_text": "Dashboard", "display_order": 0 }
  ],
  "created_at": "2026-01-01T00:00:00.000Z"
}
```

---

#### POST /api/projects
Create a new project.

**Headers**: Authorization: Bearer \<token\>

**Request Body**:
```json
{
  "title_en": "New Project",
  "title_ar": "مشروع جديد",
  "slug": "new-project",
  "description_en": "English description",
  "description_ar": "وصف عربي",
  "brief_en": "Brief",
  "brief_ar": "نبذة",
  "role": "Solo Developer",
  "tech_stack": ["React", "Node.js"],
  "year": 2026,
  "timeline": "2 months",
  "github_url": "https://github.com/...",
  "live_url": "https://...",
  "category": "fullstack"
}
```

**Validation**: title_en (required), title_ar (required), slug (required, unique)

---

#### PUT /api/projects/:id
Update an existing project.

**Headers**: Authorization: Bearer \<token\>

**Request Body**: Partial project object (only send fields to update)

**Success Response** (200): Updated project object

---

#### DELETE /api/projects/:id
Delete a project and its associated images.

**Headers**: Authorization: Bearer \<token\>

**Success Response** (200):
```json
{
  "message": "Project deleted"
}
```

---

#### PUT /api/projects/reorder/batch
Reorder multiple projects at once.

**Headers**: Authorization: Bearer \<token\>

**Request Body**:
```json
{
  "orders": [
    { "id": "uuid1", "display_order": 0 },
    { "id": "uuid2", "display_order": 1 },
    { "id": "uuid3", "display_order": 2 }
  ]
}
```

---

### 3. Blog Posts

#### GET /api/blog
List all blog posts.

**Query Parameters**:
| Param | Type | Description |
|-------|------|-------------|
| published | boolean | Filter published only |

**Success Response** (200):
```json
[
  {
    "id": "uuid",
    "title_en": "Building APIs with .NET",
    "title_ar": "بناء APIs باستخدام .NET",
    "slug": "building-apis-dotnet",
    "excerpt_en": "Summary...",
    "excerpt_ar": "ملخص...",
    "cover_image": "/uploads/cover.jpg",
    "tags": [".NET", "API", "Tutorial"],
    "published": true,
    "published_at": "2026-06-15T00:00:00.000Z",
    "created_at": "2026-06-10T00:00:00.000Z"
  }
]
```

---

#### GET /api/blog/:slug
Get single blog post.

**Query Parameters**:
| Param | Type | Description |
|-------|------|-------------|
| admin | boolean | Bypass published check for preview |

**Success Response** (200): Full blog post object with content_en, content_ar

---

#### POST /api/blog
Create a new blog post.

**Headers**: Authorization: Bearer \<token\>

**Request Body**:
```json
{
  "title_en": "Post Title",
  "title_ar": "عنوان المقال",
  "slug": "post-title",
  "excerpt_en": "Summary in English",
  "excerpt_ar": "ملخص بالعربية",
  "content_en": "Full article content...",
  "content_ar": "محتوى المقال كاملاً...",
  "cover_image": "/uploads/cover.jpg",
  "tags": ["JavaScript", "React"],
  "published": true
}
```

---

#### PUT /api/blog/:id
Update blog post.

**Headers**: Authorization: Bearer \<token\>

---

#### DELETE /api/blog/:id
Delete blog post.

**Headers**: Authorization: Bearer \<token\>

---

### 4. Messages

#### GET /api/messages
List all contact messages (newest first).

**Headers**: Authorization: Bearer \<token\>

---

#### GET /api/messages/unread/count
Get count of unread messages.

**Headers**: Authorization: Bearer \<token\>

**Response**:
```json
{
  "count": 5
}
```

---

#### POST /api/messages
Submit a contact form message (public).

**Request Body**:
```json
{
  "name": "Ahmed",
  "email": "ahmed@example.com",
  "subject": "Project Inquiry",
  "message": "I'd like to hire you..."
}
```

**Validation**: name (required), email (valid email), message (required)

---

#### PUT /api/messages/:id/read
Mark message as read.

**Headers**: Authorization: Bearer \<token\>

---

#### DELETE /api/messages/:id
Delete a message.

**Headers**: Authorization: Bearer \<token\>

---

### 5. Skills

#### GET /api/skills
List all skills ordered by display_order.

**Response**:
```json
[
  { "id": "uuid", "name": ".NET (C#)", "category": "language", "proficiency": 4, "display_order": 0 },
  { "id": "uuid", "name": "Django", "category": "language", "proficiency": 4, "display_order": 1 }
]
```

---

#### POST /api/skills
Create a new skill.

**Headers**: Authorization: Bearer \<token\>

---

#### PUT /api/skills/:id
Update a skill.

**Headers**: Authorization: Bearer \<token\>

---

#### DELETE /api/skills/:id
Delete a skill.

**Headers**: Authorization: Bearer \<token\>

---

### 6. Settings

#### GET /api/settings
Get all site settings as key-value object.

**Response**:
```json
{
  "site_title": "طارق العمري",
  "site_description": "موقع طارق العمري الشخصي",
  "email": "tareq@tareqalomari.dev",
  "social_github": "https://github.com/tareq",
  "social_linkedin": "https://linkedin.com/in/tareq"
}
```

---

#### PUT /api/settings
Update a setting.

**Headers**: Authorization: Bearer \<token\>

**Request Body**:
```json
{
  "key": "social_github",
  "value": "https://github.com/tareq"
}
```

---

### 7. File Upload

#### POST /api/upload
Upload a file (image/PDF).

**Headers**: Authorization: Bearer \<token\>
**Content-Type**: multipart/form-data

**Form Field**: `file` (binary)

**Success Response**:
```json
{
  "url": "/uploads/abc123.jpg",
  "filename": "abc123.jpg",
  "size": 102400
}
```

---

#### DELETE /api/upload/:filename
Delete an uploaded file.

**Headers**: Authorization: Bearer \<token\>

---

### 8. Health Check

#### GET /api/health
Server health check (public).

**Response**:
```json
{
  "status": "ok",
  "timestamp": "2026-07-03T12:00:00.000Z"
}
```

---

## Error Codes Summary

| Code | Meaning | Common Causes |
|------|---------|---------------|
| 200 | OK | Successful GET, PUT |
| 201 | Created | Successful POST |
| 204 | No Content | Successful DELETE (alternative) |
| 400 | Bad Request | Missing required fields, validation error |
| 401 | Unauthorized | Missing/invalid/expired JWT |
| 403 | Forbidden | Valid JWT but insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate slug, email |
| 413 | Payload Too Large | File exceeds 5MB limit |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Server Error | Unexpected error |

## Response Conventions

### List Endpoints
- Always return an array (even if empty: `[]`)
- Sort by created_at DESC unless specified
- Support filters via query parameters

### Detail Endpoints
- Return full object with all fields
- Return 404 if not found
- Include related data (e.g., images in project detail)

### Mutation Endpoints
- Return created/updated object on success
- Return 400 with validation errors on failure
- Use 201 for creation, 200 for updates

## Frontend Integration

### Next.js Server Component Pattern
```typescript
// Fetch projects at build/request time
async function getProjects() {
  const res = await fetch('http://localhost:5000/api/projects', {
    next: { revalidate: 3600 } // ISR every hour
  });
  return res.json();
}
```

### Dashboard Client Component Pattern
```typescript
// Using Axios with auth
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Fetch projects (protected)
const { data } = await api.get('/projects');
```

## Recommendations

1. **Use environment variables** for API URL in frontend (`NEXT_PUBLIC_API_URL`)
2. **Implement error boundaries** on dashboard for API failures
3. **Add request retry logic** with exponential backoff
4. **Cache frequently accessed data** (settings, skills) in frontend
5. **Version the API** (`/api/v1/`) from the start for future changes
6. **Document API changes** when they happen
7. **Add API usage monitoring** to detect abuse
