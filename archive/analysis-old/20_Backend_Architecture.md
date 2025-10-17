# 20 - Backend Architecture

## Executive Summary

The backend architecture for the Tareq Al-Omari Portfolio System is built with **Node.js + Express.js** and follows a **layered architecture pattern**. It provides a RESTful API consumed by both the public portfolio site and the admin dashboard.

## Architecture Layers

```
┌──────────────────────────────────────────────────┐
│                 HTTP Layer                        │
│         Express Router + Middleware               │
│  (CORS, JSON parsing, Auth check, Validation)    │
├──────────────────────────────────────────────────┤
│               Route Layer                         │
│   Defines endpoints, applies middleware chains    │
├──────────────────────────────────────────────────┤
│             Controller Layer                      │
│   Request/response handling, business logic       │
├──────────────────────────────────────────────────┤
│              Data Access Layer                    │
│       Raw SQL queries via pg (node-postgres)      │
├──────────────────────────────────────────────────┤
│              PostgreSQL Database                  │
│               8 tables, UUID PKs                  │
└──────────────────────────────────────────────────┘
```

## File Structure

```
backend/
├── .env                          # Environment variables
├── package.json                  # Dependencies
├── src/
│   ├── index.js                  # Express app entry
│   ├── config/
│   │   ├── database.js           # PostgreSQL pool connection
│   │   ├── migrate.js            # Schema migration script
│   │   └── seed.js               # Initial data seeding
│   ├── controllers/
│   │   ├── authController.js     # Login, profile, password
│   │   ├── projectController.js  # CRUD + reorder projects
│   │   ├── blogController.js     # CRUD blog posts
│   │   ├── messageController.js  # Messages inbox
│   │   ├── skillController.js    # CRUD skills
│   │   └── settingController.js  # Site settings
│   ├── middleware/
│   │   ├── auth.js               # JWT verification
│   │   ├── validate.js           # Express-validator handler
│   │   └── upload.js             # Multer file upload config
│   └── routes/
│       ├── auth.js               # /api/auth/*
│       ├── projects.js           # /api/projects/*
│       ├── blog.js               # /api/blog/*
│       ├── messages.js           # /api/messages/*
│       ├── skills.js             # /api/skills/*
│       ├── settings.js           # /api/settings/*
│       └── upload.js             # /api/upload/*
└── uploads/                      # Uploaded files directory
```

## Authentication System

### Flow
```
Client                          Server
  │                                │
  │  POST /api/auth/login          │
  │  {email, password}             │
  │ ─────────────────────────►     │
  │                                │── Verify credentials
  │                                │── Generate JWT (7d expiry)
  │  {token, user}                 │
  │ ◄─────────────────────────     │
  │                                │
  │  GET /api/auth/me              │
  │  Authorization: Bearer <token> │
  │ ─────────────────────────►     │
  │                                │── Verify JWT signature
  │  {id, email, name, role}       │
  │ ◄─────────────────────────     │
```

### JWT Token Payload
```json
{
  "id": "uuid",
  "email": "admin@tareqalomari.dev",
  "role": "admin",
  "iat": 1700000000,
  "exp": 1700604800
}
```

### Security Measures
| Measure | Implementation |
|---------|---------------|
| Password hashing | bcryptjs with 10 salt rounds |
| Token expiry | 7 days (configurable) |
| Token storage | localStorage on client, verified on every request |
| Rate limiting | Recommended: express-rate-limit on /api/auth/login |
| Brute force protection | Max 5 failed attempts → 15min lockout (recommended) |

## Request/Response Patterns

### Success Response
```json
{
  "id": "uuid",
  "title_en": "Smart Shopping Agent",
  "title_ar": "نظام الوكيل الذكي للتسوق",
  "...": "..."
}
```

### Error Response
```json
{
  "error": "Project not found"
}
```

### Validation Error Response
```json
{
  "errors": [
    { "msg": "Title is required", "param": "title_en", "location": "body" }
  ]
}
```

### Pagination (Future)
```json
{
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5
  }
}
```

## Error Handling Strategy

| Error Type | HTTP Code | Response | Handling |
|-----------|-----------|----------|----------|
| Validation Error | 400 | `{ errors: [...] }` | express-validator |
| Authentication Error | 401 | `{ error: "Invalid token" }` | auth middleware |
| Not Found | 404 | `{ error: "Resource not found" }` | Controller check |
| Conflict | 409 | `{ error: "Slug already exists" }` | Database unique check |
| Server Error | 500 | `{ error: err.message }` | Global error handler |

## File Upload System

### Configuration
| Parameter | Value |
|-----------|-------|
| Storage engine | Disk storage (multer) |
| Upload directory | `./uploads/` |
| Allowed types | jpg, jpeg, png, gif, webp, svg, pdf |
| Max file size | 5MB |
| File naming | UUID-based (prevents overwrites) |

### Flow
```
Client                    Server
  │                         │
  │ POST /api/upload        │
  │ FormData: file=<binary> │
  │ Authorization: Bearer   │
  │ ───────────────────►    │
  │                         │── Validate file type & size
  │                         │── Save to uploads/
  │ { url, filename, size } │
  │ ◄───────────────────    │
```

### Serving Files
- Static file serving via `express.static('uploads')`
- Accessible at `/uploads/filename.ext`
- Production: Use CDN or cloud storage (S3, Cloudinary)

## Rate Limiting (Recommended)

```
npm install express-rate-limit
```

```javascript
const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
  message: { error: 'Too many attempts, try again later' }
});

app.use('/api/auth/login', loginLimiter);
```

## CORS Configuration

```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | API server port | 5000 |
| DATABASE_URL | PostgreSQL connection string | postgresql://... |
| JWT_SECRET | JWT signing secret | (random string) |
| UPLOAD_DIR | File upload directory | uploads |
| FRONTEND_URL | Frontend URL for CORS | http://localhost:3000 |

## Logging (Recommended)

```javascript
// Morgan for HTTP request logging
npm install morgan
app.use(morgan('combined'));
```

- **Development**: `morgan('dev')` — concise colored output
- **Production**: `morgan('combined')` — Apache-style logs

## Testing Strategy

| Test Type | Tool | Scope |
|-----------|------|-------|
| Unit tests | Jest | Controllers, utilities |
| Integration tests | Supertest | API endpoints |
| Database tests | Testcontainers | Query logic |

## Performance Considerations

| Concern | Solution |
|---------|----------|
| Database connection pooling | pg Pool (not Client) |
| Large JSON fields | JSONB with appropriate indexing |
| File upload memory | multer disk storage (not memory) |
| Static file serving | CDN in production |
| API response time | Indexed queries, limited response size |

## API Versioning (Future)

```
/api/v1/projects
/api/v2/projects
```

Implement via Express Router:
```javascript
app.use('/api/v1', v1Router);
app.use('/api/v2', v2Router);
```

## Recommendations

1. **Start with the existing JS implementation** — No need to add TypeScript complexity from the start
2. **Add rate limiting before production** — Prevent brute force attacks on login
3. **Use environment-specific config** — .env.development, .env.production
4. **Implement health checks** — `/api/health` endpoint for monitoring
5. **Add logging middleware** — Morgan for request logging
6. **Plan for pagination** — All list endpoints should support `?page=1&limit=10`
7. **Use database transactions** — For operations that modify multiple tables
8. **Add request logging** — Track admin actions (audit trail)
