# 00 - Project Overview (Full-Stack Edition)

## Executive Summary

This document serves as the master reference for the **Tareq Al-Omari Full-Stack Portfolio System**. The project consists of three interconnected subsystems:

1. **Public Portfolio Site** — Bilingual (Ar/En) personal portfolio showcasing skills, projects, and blog
2. **Admin Dashboard** — Password-protected control panel for managing all site content
3. **Backend API + Database** — RESTful API (Node.js/Express) with PostgreSQL for data persistence

This is a ground-up build with no existing codebase.

## System Architecture

```
┌─────────────────────────────────────────────────┐
│                  Frontend (Next.js)              │
│  ┌──────────────────────┐ ┌──────────────────┐  │
│  │   Public Portfolio   │ │ Admin Dashboard  │  │
│  │   (7 pages, public)  │ │ (6 sections,     │  │
│  │                      │ │  auth required)  │  │
│  └──────────┬───────────┘ └────────┬─────────┘  │
└─────────────┼──────────────────────┼────────────┘
              │ HTTP/REST            │ HTTP/REST
              ▼                      ▼
┌─────────────────────────────────────────────────┐
│              Backend API (Express)               │
│  ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │
│  │ Auth API │ │ CRUD API │ │ File Upload API  │  │
│  │ JWT Auth │ │ Projects │ │ (Multer)         │  │
│  │ Login/   │ │ Blog     │ └──────────────────┘  │
│  │ Logout   │ │ Messages │                      │
│  │ Profile  │ │ Skills   │                      │
│  └──────────┘ │ Settings │                      │
│               └────┬─────┘                      │
└────────────────────┼────────────────────────────┘
                     │ SQL
                     ▼
┌─────────────────────────────────────────────────┐
│           PostgreSQL Database                    │
│  ┌─────────┐┌──────────┐┌──────┐┌────────┐     │
│  │ users   ││ projects ││blog ││messages│ ...  │
│  │ (auth)  ││+ images  ││posts││        │     │
│  └─────────┘└──────────┘└──────┘└────────┘     │
└─────────────────────────────────────────────────┘
```

## Project Identity

| Attribute | Value |
|-----------|-------|
| **Project Name** | Tareq Al-Omari Full-Stack Portfolio System |
| **Project Type** | Full-Stack Web Application (Portfolio + CMS) |
| **Target Audience** | Tech recruiters, hiring managers, freelance clients, site owner (admin) |
| **Primary Goal** | Secure job opportunities and freelance clients |
| **Secondary Goal** | Provide owner with full control over content via admin dashboard |
| **Languages** | Arabic (primary) + English (secondary) |
| **Domain** | tareqalomari.dev (recommended) |

## Tech Stack

### Frontend (Next.js 14+)
| Technology | Purpose |
|------------|---------|
| Next.js 14 (App Router) | React framework with SSR/SSG/ISR |
| TypeScript (strict) | Type safety |
| Tailwind CSS | Utility-first styling |
| next-intl | Internationalization (Ar/En + RTL) |
| Framer Motion | Animations |
| React Hook Form + Zod | Form handling + validation |
| Axios | HTTP client for API calls |
| lucide-react | Icon library |

### Backend (Node.js + Express)
| Technology | Purpose |
|------------|---------|
| Node.js + Express | REST API framework |
| TypeScript | Type safety (optional, JS used for faster dev) |
| PostgreSQL (pg) | Relational database |
| JSON Web Token (JWT) | Authentication |
| bcryptjs | Password hashing |
| multer | File uploads |
| express-validator | Request validation |
| cors | Cross-origin support |
| dotenv | Environment variables |

### Database (PostgreSQL 16)
| Feature | Implementation |
|---------|---------------|
| Schema | 8 tables (users, projects, project_images, blog_posts, messages, skills, settings, portfolio_settings) |
| Extensions | uuid-ossp for UUID generation |
| Migrations | Manual SQL scripts (node src/config/migrate.js) |
| Seeding | Initial data script (node src/config/seed.js) |

### DevOps & Deployment
| Tool | Purpose |
|------|---------|
| Vercel | Frontend hosting |
| Railway / Render / VPS | Backend API hosting |
| Neon.tech / Supabase | PostgreSQL hosting (serverless) |
| GitHub | Version control |
| GitHub Actions | CI/CD |

## Core Pages & Routes

### Public Site (7 pages)
| Route | Page | Description |
|-------|------|-------------|
| `/` | Home | Hero, stats, featured projects, latest blog |
| `/about` | About | Narrative, skills, timeline, education |
| `/projects` | Projects | Filterable project grid |
| `/projects/[slug]` | Project Detail | Full case study |
| `/blog` | Blog | Article listing with search |
| `/blog/[slug]` | Blog Post | Full article with code highlighting |
| `/contact` | Contact | Form + social links |
| `/resume` | Resume/CV | Online CV + PDF download |

### Admin Dashboard (protected, 6 sections)
| Route | Page | Description |
|-------|------|-------------|
| `/admin/login` | Login | JWT authentication |
| `/admin` | Dashboard | Stats overview |
| `/admin/projects` | Manage Projects | CRUD + reorder + featured |
| `/admin/blog` | Manage Blog | CRUD + publish/unpublish |
| `/admin/messages` | Messages | Inbox, read, delete |
| `/admin/skills` | Manage Skills | CRUD + reorder |
| `/admin/settings` | Settings | Site info, social links |

## API Endpoints (RESTful)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/login` | No | Admin login |
| GET | `/api/auth/me` | Yes | Get current user |
| PUT | `/api/auth/password` | Yes | Change password |
| GET | `/api/projects` | No | List all projects |
| GET | `/api/projects/:slug` | No | Get project by slug |
| POST | `/api/projects` | Yes | Create project |
| PUT | `/api/projects/:id` | Yes | Update project |
| DELETE | `/api/projects/:id` | Yes | Delete project |
| PUT | `/api/projects/reorder/batch` | Yes | Reorder projects |
| GET | `/api/blog` | No | List blog posts |
| GET | `/api/blog/:slug` | No | Get post by slug |
| POST | `/api/blog` | Yes | Create blog post |
| PUT | `/api/blog/:id` | Yes | Update blog post |
| DELETE | `/api/blog/:id` | Yes | Delete blog post |
| GET | `/api/messages` | Yes | List messages |
| GET | `/api/messages/unread/count` | Yes | Unread count |
| POST | `/api/messages` | No | Submit contact form |
| PUT | `/api/messages/:id/read` | Yes | Mark as read |
| DELETE | `/api/messages/:id` | Yes | Delete message |
| GET | `/api/skills` | No | List skills |
| POST | `/api/skills` | Yes | Create skill |
| PUT | `/api/skills/:id` | Yes | Update skill |
| DELETE | `/api/skills/:id` | Yes | Delete skill |
| GET | `/api/settings` | No | Get all settings |
| PUT | `/api/settings` | Yes | Update setting |
| POST | `/api/upload` | Yes | Upload file |
| DELETE | `/api/upload/:filename` | Yes | Delete file |
| GET | `/api/health` | No | Health check |

## Database Schema (8 tables)

| Table | Key Fields | Relationships |
|-------|------------|---------------|
| users | id, email, password_hash, name, role | — |
| projects | id, title_en/ar, slug, description_en/ar, tech_stack, category, featured, display_order | 1→many with project_images |
| project_images | id, project_id, url, alt_text | many→1 with projects |
| blog_posts | id, title_en/ar, slug, content_en/ar, tags, published, published_at | — |
| messages | id, name, email, subject, message, is_read | — |
| skills | id, name, category, proficiency, display_order | — |
| settings | key (PK), value (JSONB) | — |
| portfolio_settings | (merged into settings) | — |

## Design Principles

- **Mobile-first responsive design** — All pages work perfectly on phone, tablet, desktop
- **Dashboard-first UX** — Admin panel is intuitive and efficient for quick content management
- **Dark/Light mode** — Both public site and dashboard support theme switching
- **Accessibility-first** — WCAG 2.2 AA minimum across both sites
- **Performance-first** — Core Web Vitals for public site, instant loading for dashboard
- **Bilingual (RTL/LTR)** — Public site is fully bilingual; dashboard defaults to Arabic
- **Security-first** — JWT auth, input validation, SQL injection prevention, XSS protection

## Interface Design Patterns

### Public Site → API
- Next.js Server Components fetch data via API at build/request time
- Client Components use SWR or React Query for dynamic data (contact form, search)
- Static pages use ISR with revalidation for blog/projects
- Contact form submits directly to API endpoint

### Dashboard → API
- All dashboard pages are Client Components
- API calls use Axios with JWT Bearer token in Authorization header
- Token stored in localStorage, verified on each request
- Optimistic updates for better UX (CRUD operations)

### API → Database
- Parameterized SQL queries (prevent SQL injection)
- UUID primary keys (prevent ID enumeration)
- JSONB for flexible data (tech_stack, tags)
- Timestamps for all records (created_at, updated_at)

## Project Constraints

| Constraint | Details |
|------------|---------|
| **Timeline** | Detailed in Project Roadmap (14) |
| **Budget** | Self-funded (domain ~$10/yr, hosting ~$0-20/mo) |
| **Team** | Solo developer (Tareq) |
| **Maintenance** | Ongoing: content updates via dashboard, code updates via Git |
| **Scalability** | Should handle thousands of visitors + hundreds of blog posts |

## Success Metrics

### Public Site
| Metric | Target |
|--------|--------|
| Lighthouse Performance | >95 |
| Lighthouse Accessibility | 100 |
| Lighthouse SEO | 100 |
| Page Load Time | <1.5s |
| Mobile Friendliness | Perfect |
| Contact Form Conversion | >5% |
| Blog Readership | Organic growth |

### Admin Dashboard
| Metric | Target |
|--------|--------|
| Login to Dashboard | <2s |
| CRUD Operation Response | <500ms |
| File Upload (5MB) | <3s |
| Dashboard Page Load | <1s |
| Uptime (API) | 99.9% |

### System Health
| Metric | Target |
|--------|--------|
| API Response Time (avg) | <200ms |
| Database Query Time | <50ms |
| Error Rate | <0.1% |
| Auth Token Validity | 7 days |

## Related Documents

| # | Document | Description |
|---|----------|-------------|
| 00 | Project Overview | This document |
| 01 | Project Audit | Pre-development baseline |
| 02 | CV Analysis | CV content breakdown |
| 03 | Gap Analysis | CV-to-website mapping |
| 04 | UI/UX Analysis | Design and experience |
| 05 | SEO Analysis | Search optimization |
| 06 | Accessibility Report | WCAG compliance plan |
| 07 | Performance Report | Performance budget |
| 08 | Code Review | Code standards |
| 09 | Content Strategy | Content plan |
| 10 | Personal Branding | Brand identity |
| 11 | Information Architecture | Site structure |
| 12 | User Personas | Target user profiles |
| 13 | Competitor Analysis | Market comparison |
| 14 | Project Roadmap | Development timeline |
| 15 | Feature Backlog | Feature priority list |
| 16 | Design System | Visual design tokens |
| 17 | Content Improvements | Content optimization |
| 18 | Project Recommendations | Final recommendations |
| 19 | Final Report | Comprehensive summary |
| **20** | **Backend Architecture** | **API design, auth, file handling** |
| **21** | **Database Schema** | **Tables, relationships, indexes** |
| **22** | **API Design & Contracts** | **Endpoint specifications** |
| **23** | **Admin Dashboard** | **Dashboard features and UX** |
| **24** | **Security Analysis** | **Auth, data protection, threats** |
| **25** | **System Integration & Deployment** | **CI/CD, hosting, monitoring** |
