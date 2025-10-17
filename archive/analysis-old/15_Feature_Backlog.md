# 15 - Feature Backlog (Full-Stack Edition)

## Executive Summary

Prioritized feature backlog for the Tareq Al-Omari Full-Stack Portfolio System covering **138 features** across frontend, backend, database, and admin dashboard. Organized by the MoSCoW method.

## Backlog Priority Legend

| Priority | Label | Meaning |
|----------|-------|---------|
| **P0** | Must-have | Critical. System doesn't function without these. |
| **P1** | Should-have | Important but can launch with manual workaround. |
| **P2** | Could-have | Nice to have. Adds delight or efficiency. |
| **P3** | Won't-have (yet) | Future consideration. |

## Phase Legend

| Phase | Timeline | Focus |
|-------|----------|-------|
| P0 | Pre-Dev | Setup, architecture |
| P1 | Weeks 1-3 | Public site MVP |
| P2 | Weeks 4-6 | Dashboard + API |
| P3 | Weeks 7-10 | Content depth |
| P4 | Month 3+ | Growth & optimization |

---

## P0 — FOUNDATION & SETUP (Pre-Development)

### Infrastructure
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-001 | Initialize Next.js + TypeScript project | 2h | P0 |
| F-002 | Initialize Express backend project | 2h | P0 |
| F-003 | Set up PostgreSQL database (migrations) | 3h | P0 |
| F-004 | Set up Tailwind CSS + design tokens | 4h | P0 |
| F-005 | Configure ESLint + Prettier | 2h | P0 |
| F-006 | Create GitHub repository + branch structure | 1h | P0 |
| F-007 | Set up Vercel deployment (frontend) | 1h | P0 |
| F-008 | Set up Railway/Render deployment (backend) | 1h | P0 |
| F-009 | Register domain + configure DNS | 2h | P0 |
| F-010 | Create .env files for all environments | 1h | P0 |
| F-011 | Set up CORS configuration | 1h | P0 |
| F-012 | Create project directory structure | 1h | P0 |

### Design
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-013 | Finalize color palette + typography | 3h | P0 |
| F-014 | Design logo / wordmark | 4h | P0 |
| F-015 | Design wireframes (public site) | 8h | P0 |
| F-016 | Design wireframes (dashboard) | 6h | P0 |
| F-017 | Design responsive breakpoints | 2h | P0 |

### Content
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-018 | Write all public site content (Ar + En) | 16h | P0 |
| F-019 | Collect project screenshots (top 8) | 4h | P0 |
| F-020 | Create professional headshot | 2h | P0 |
| F-021 | Prepare downloadable CV (PDF) | 3h | P0 |

---

## P1 — PUBLIC PORTFOLIO SITE MVP (Weeks 1-3)

### Core Pages
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-101 | Layout shell: Header + Footer + Navigation | 8h | P1 |
| F-102 | Responsive theme toggle (dark/light) | 3h | P1 |
| F-103 | Language toggle (Ar/En) with RTL support | 6h | P1 |
| F-104 | **Homepage**: Hero section | 4h | P1 |
| F-105 | **Homepage**: Stats bar (API-driven) | 3h | P1 |
| F-106 | **Homepage**: Featured projects (API-driven) | 4h | P1 |
| F-107 | **Homepage**: Latest blog posts (API-driven) | 3h | P1 |
| F-108 | **Homepage**: CTA section | 2h | P1 |
| F-109 | **About**: Professional narrative | 4h | P1 |
| F-110 | **About**: Skills matrix (API-driven) | 4h | P1 |
| F-111 | **About**: Experience timeline | 6h | P1 |
| F-112 | **About**: Education + CV download | 2h | P1 |
| F-113 | **Projects**: Grid with filter | 6h | P1 |
| F-114 | **Projects**: Detail page (dynamic route) | 8h | P1 |
| F-115 | **Projects**: Tech tags + GitHub link | 2h | P1 |
| F-116 | **Projects**: Image gallery in detail | 4h | P1 |
| F-117 | **Blog**: Listing page (API-driven) | 4h | P1 |
| F-118 | **Blog**: Detail page (MDX rendering) | 6h | P1 |
| F-119 | **Blog**: Code syntax highlighting | 2h | P1 |
| F-120 | **Contact**: Form with validation | 4h | P1 |
| F-121 | **Contact**: Form submission (→ API) | 3h | P1 |
| F-122 | **Contact**: Social links section | 1h | P1 |
| F-123 | **Resume/CV**: Online view + PDF download | 4h | P1 |
| F-124 | 404 page with navigation | 2h | P1 |

### Performance & SEO
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-125 | Image optimization (Next.js Image) | 4h | P1 |
| F-126 | Font optimization (self-hosted) | 3h | P1 |
| F-127 | SEO meta tags + OG per page | 3h | P1 |
| F-128 | JSON-LD structured data (Person) | 2h | P1 |
| F-129 | XML sitemap generation | 1h | P1 |
| F-130 | robots.txt | 0.5h | P1 |
| F-131 | Google Search Console setup | 0.5h | P1 |
| F-132 | Plausible/Umami analytics | 2h | P1 |

### Animations & UX
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-133 | Scroll reveal animations | 4h | P1 |
| F-134 | Page transitions | 3h | P1 |
| F-135 | Loading skeletons | 3h | P1 |
| F-136 | Back-to-top button | 1h | P1 |
| F-137 | Active nav indicator | 1h | P1 |

---

## P1 — BACKEND API MVP (Weeks 1-3, parallel with frontend)

### Authentication
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-201 | POST /api/auth/login | 2h | P1 |
| F-202 | GET /api/auth/me | 1h | P1 |
| F-203 | PUT /api/auth/password | 1h | P1 |
| F-204 | JWT token generation + verification | 2h | P1 |
| F-205 | Auth middleware | 1h | P1 |

### Projects API
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-206 | GET /api/projects (list + filter) | 2h | P1 |
| F-207 | GET /api/projects/:slug (detail + images) | 2h | P1 |
| F-208 | POST /api/projects (create) | 2h | P1 |
| F-209 | PUT /api/projects/:id (update) | 2h | P1 |
| F-210 | DELETE /api/projects/:id (delete) | 1h | P1 |
| F-211 | PUT /api/projects/reorder/batch | 1h | P1 |

### Blog API
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-212 | GET /api/blog (list) | 2h | P1 |
| F-213 | GET /api/blog/:slug (detail) | 2h | P1 |
| F-214 | POST /api/blog (create) | 2h | P1 |
| F-215 | PUT /api/blog/:id (update) | 2h | P1 |
| F-216 | DELETE /api/blog/:id (delete) | 1h | P1 |

### Messages API
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-217 | POST /api/messages (public submit) | 2h | P1 |
| F-218 | GET /api/messages (admin list) | 1h | P1 |
| F-219 | GET /api/messages/unread/count | 0.5h | P1 |
| F-220 | PUT /api/messages/:id/read | 0.5h | P1 |
| F-221 | DELETE /api/messages/:id | 0.5h | P1 |

### Skills & Settings API
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-222 | GET /api/skills (list) | 1h | P1 |
| F-223 | POST /api/skills (create) | 1h | P1 |
| F-224 | PUT /api/skills/:id (update) | 1h | P1 |
| F-225 | DELETE /api/skills/:id (delete) | 0.5h | P1 |
| F-226 | GET /api/settings (all) | 0.5h | P1 |
| F-227 | PUT /api/settings (update) | 1h | P1 |

### File Upload
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-228 | POST /api/upload (file upload) | 2h | P1 |
| F-229 | DELETE /api/upload/:filename | 0.5h | P1 |
| F-230 | Static file serving (express.static) | 0.5h | P1 |

### API Utilities
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-231 | POST /api/health (health check) | 0.5h | P1 |
| F-232 | Input validation middleware | 1h | P1 |
| F-233 | Global error handler | 1h | P1 |
| F-234 | CORS middleware | 0.5h | P1 |

---

## P2 — ADMIN DASHBOARD (Weeks 4-6)

### Authentication UI
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-301 | Login page with form + validation | 4h | P2 |
| F-302 | Auth context (token management) | 2h | P2 |
| F-303 | Protected route wrapper | 1h | P2 |
| F-304 | Axios interceptor (auto-auth) | 2h | P2 |
| F-305 | Logout functionality | 1h | P2 |

### Dashboard Layout
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-306 | Dashboard layout (sidebar + content) | 4h | P2 |
| F-307 | Responsive sidebar (collapsible on mobile) | 3h | P2 |
| F-308 | Dashboard navigation menu | 2h | P2 |
| F-309 | Breadcrumb navigation | 2h | P2 |
| F-310 | Loading states (skeletons) | 3h | P2 |
| F-311 | Toast notification system | 3h | P2 |
| F-312 | Confirmation dialogs | 2h | P2 |

### Dashboard Home
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-313 | Statistics cards (projects, blog, messages, skills) | 3h | P2 |
| F-314 | Recent messages widget | 2h | P2 |
| F-315 | Quick action buttons | 1h | P2 |

### Projects Management
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-316 | Projects list table | 4h | P2 |
| F-317 | Create project form (bilingual) | 6h | P2 |
| F-318 | Edit project form | 4h | P2 |
| F-319 | Tech stack tags input | 2h | P2 |
| F-320 | Image upload + gallery management | 4h | P2 |
| F-321 | Drag-to-reorder projects | 3h | P2 |
| F-322 | Delete project with confirmation | 1h | P2 |
| F-323 | Featured toggle | 1h | P2 |
| F-324 | Category filter | 1h | P2 |
| F-325 | Search/filter projects | 2h | P2 |

### Blog Management
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-326 | Blog posts list table | 3h | P2 |
| F-327 | Create post form (bilingual + MDX) | 6h | P2 |
| F-328 | Edit post form | 4h | P2 |
| F-329 | Publish/unpublish toggle | 1h | P2 |
| F-330 | Tags input | 1h | P2 |
| F-331 | Cover image upload | 2h | P2 |
| F-332 | Delete post | 1h | P2 |
| F-333 | Blog post preview | 3h | P2 |

### Messages Inbox
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-334 | Messages list (unread indicator) | 3h | P2 |
| F-335 | Message detail view | 2h | P2 |
| F-336 | Mark as read/unread | 1h | P2 |
| F-337 | Delete message | 1h | P2 |
| F-338 | Reply via mailto link | 0.5h | P2 |
| F-339 | Unread count badge in sidebar | 1h | P2 |

### Skills Management
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-340 | Skills categorized list | 3h | P2 |
| F-341 | Add skill form (inline) | 2h | P2 |
| F-342 | Edit skill (name, category, proficiency) | 2h | P2 |
| F-343 | Delete skill | 1h | P2 |
| F-344 | Proficiency star rating input | 1h | P2 |
| F-345 | Reorder skills | 2h | P2 |

### Settings Page
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-346 | Site info settings form | 3h | P2 |
| F-347 | Social links settings | 1h | P2 |
| F-348 | Hero/about text editor | 3h | P2 |
| F-349 | Save settings button | 0.5h | P2 |

---

## P3 — CONTENT & ENHANCEMENT (Weeks 7-10)

### Content Depth
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-401 | 6 blog posts (backend + AI topics) | 36h | P3 |
| F-402 | 3 detailed project case studies | 18h | P3 |
| F-403 | Arabic translations of all blog posts | 24h | P3 |
| F-404 | Blog table of contents | 3h | P3 |
| F-405 | Social share buttons | 3h | P3 |
| F-406 | Related posts section | 4h | P3 |
| F-407 | RSS feed generation | 2h | P3 |
| F-408 | Blog search functionality | 6h | P3 |

### Dashboard Enhancements
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-409 | Blog post rich text editor (TipTap) | 8h | P3 |
| F-410 | Image compression on upload | 3h | P3 |
| F-411 | Auto-save drafts | 4h | P3 |
| F-412 | Bulk delete messages | 2h | P3 |
| F-413 | Export messages as CSV | 3h | P3 |
| F-414 | Activity log (audit trail) | 4h | P3 |

### UX Polish
| ID | Feature | Effort | Phase |
|----|---------|--------|-------|
| F-415 | Print-friendly stylesheet | 2h | P3 |
| F-416 | Reading progress bar on blog | 2h | P3 |
| F-417 | Breadcrumb on all public pages | 3h | P3 |
| F-418 | Custom 404 illustration | 3h | P3 |
| F-419 | Smooth page transitions (public) | 3h | P3 |

---

## P4 — GROWTH & OPTIMIZATION (Month 3+)

| ID | Feature | Effort | Phase | Priority |
|----|---------|--------|-------|----------|
| F-501 | GitHub stars live integration | 4h | P4 | P2 |
| F-502 | Newsletter signup (Buttondown) | 4h | P4 | P3 |
| F-503 | Interactive project demos | 16h | P4 | P2 |
| F-504 | Testimonials section | 3h | P4 | P2 |
| F-505 | "Now" page (current focus) | 3h | P4 | P3 |
| F-506 | Open Graph image generation | 4h | P4 | P2 |
| F-507 | Service worker (offline support) | 4h | P4 | P3 |
| F-508 | Keyboard shortcuts (dashboard) | 3h | P4 | P3 |
| F-509 | Dashboard analytics view | 8h | P4 | P3 |
| F-510 | Export projects as portfolio PDF | 6h | P4 | P3 |
| F-511 | Two-factor authentication | 8h | P4 | P3 |
| F-512 | Blog comments (GitHub Discussions) | 4h | P4 | P3 |
| F-513 | Lighthouse score >95 | 4h | P4 | P1 |
| F-514 | Core Web Vitals all green | 4h | P4 | P1 |
| F-515 | Regular blog posting (2/month) | Ongoing | P4 | P1 |

---

## Feature Summary

| Priority | Count | Effort (Hours) |
|----------|-------|----------------|
| P0 (Foundation) | 21 | ~52h |
| P1 (Public Site MVP) | 80 | ~150h |
| P1 (Backend API MVP) | 34 | ~40h |
| P2 (Admin Dashboard) | 46 | ~90h |
| P3 (Content + Polish) | 19 | ~130h |
| P4 (Growth) | 15 | ~60h |
| **Total** | **~138 features** | **~520h** |

## Total Development Effort (Estimated)

| Phase | Hours | Timeline | Working Days |
|-------|-------|----------|--------------|
| P0: Pre-Development | 52h | 1 week | 5 days |
| P1: Public Site + Backend | 190h | 3-4 weeks | 19 days |
| P2: Dashboard | 90h | 2 weeks | 9 days |
| P3: Content + Polish | 130h | 3 weeks | 13 days |
| P4: Growth | 60h | Ongoing | — |
| **Total** | **~520h** | **~10 weeks** | **50 days** |

## Dependency Graph

```
P0 (Foundation)
└── P1 (Public Site + Backend API)
    ├── Runs in parallel (frontend ↔ backend via API)
    ├── Public site depends on API for dynamic content
    └── API depends on database
        └── P2 (Admin Dashboard)
            ├── Depends on P1 API
            └── Depends on JWT auth
                └── P3 (Content + Polish)
                    ├── Depends on dashboard (blog editor)
                    └── Depends on public site rendering
                        └── P4 (Growth)
                            └── All previous phases
```

## Recommendation

**Build in strict order**: P0 → P1 (parallel frontend + backend) → P2 → P3 → P4. Do not start a phase until the previous phase is complete and tested. The system can launch after P1 (public site + API) with manual content management via direct database updates. Dashboard in P2 makes content management efficient.
