# 14 - Project Roadmap (Full-Stack Edition)

## Executive Summary

Phased development roadmap for the Tareq Al-Omari **Full-Stack Portfolio System** (Public Site + Backend API + Admin Dashboard + Database). Organized into 5 phases from foundation to growth.

## Roadmap Overview

```
Phase 0: Pre-Development (Week 0)        → Infrastructure + Design + Content
Phase 1: Build Core (Weeks 1-3)          → Public Site + Backend API + Database
Phase 2: Dashboard (Weeks 4-6)           → Admin Dashboard + Content Management
Phase 3: Content Depth (Weeks 7-10)      → Blog + Case Studies + Polish
Phase 4: Launch & Growth (Month 3+)      → SEO, Optimization, Regular Content
```

## Parallel Development Model

```
Week 1    Week 2    Week 3    Week 4    Week 5    Week 6    Week 7-10   Month 3+
┌─────────┬─────────┬─────────┬─────────┬─────────┬─────────┬──────────┬──────────┐
│  P1A: Public Site (Frontend)                      │         │          │          │
├─────────┼─────────┼─────────┤         │         │         │          │          │
│  P1B: Backend API + Database        │         │         │          │          │
├─────────┴─────────┴─────────┴─────────┼─────────┼─────────┤          │          │
│         P0: Foundation (Pre-Dev)      │  P2: Admin Dashboard │  P3: Content │  P4     │
└───────────────────────────────────────┴─────────┴─────────┴──────────┴──────────┘
```

---

## Phase 0: Pre-Development (Week 0)

**Goal**: Establish foundation — everything needed before writing application code.

### Tasks

#### Infrastructure Setup
| Task | Effort | Owner |
|------|--------|-------|
| Register domain (tareqalomari.dev) | 1 day | Admin |
| Create GitHub repository | 1 hour | Admin |
| Initialize Next.js frontend project | 2 hours | Dev |
| Initialize Express backend project | 1 hour | Dev |
| Set up PostgreSQL database (local) | 2 hours | Dev |
| Set up ESLint, Prettier, TypeScript | 2 hours | Dev |
| Configure Vercel deployment (frontend) | 1 hour | Dev |
| Configure Railway/Render (backend) | 1 hour | Dev |
| Set up CI/CD (GitHub Actions) | 2 hours | Dev |

#### Design
| Task | Effort | Owner |
|------|--------|-------|
| Finalize design tokens (colors, fonts) | 3 hours | Designer |
| Create wireframes (public site) | 8 hours | Designer |
| Create wireframes (dashboard) | 6 hours | Designer |
| Design logo/wordmark | 4 hours | Designer |

#### Content Preparation
| Task | Effort | Owner |
|------|--------|-------|
| Write all public site content (En + Ar) | 16 hours | Content |
| Collect project screenshots (top 8) | 4 hours | Admin |
| Prepare downloadable CV (PDF) | 3 hours | Admin |
| Create professional headshot | 2 hours | Admin |

**Total Effort**: ~52 hours
**Parallelizable**: Yes (design + content + infrastructure can run simultaneously)
**Milestone**: ✅ Development environment ready + design system + all content

---

## Phase 1: Build Core (Weeks 1-3)

**Goal**: Public site MVP live + complete backend API + database seeded.

### Track A: Public Site Frontend (Week 1-3)

#### Week 1: Foundation Pages
| Task | Hours |
|------|-------|
| Layout shell (Header, Footer, Navigation) | 8 |
| Theme toggle (dark/light) | 3 |
| Language toggle (Ar/En) with RTL | 6 |
| **Homepage**: Hero + Stats + Featured Projects + Blog | 12 |
| SEO meta tags + OG per page | 3 |

#### Week 2: Core Pages
| Task | Hours |
|------|-------|
| **About**: Narrative + Skills (API) + Timeline + Education | 12 |
| **Projects**: Grid with filter (API-driven) | 6 |
| **Projects**: Detail page (dynamic route) | 8 |
| **Contact**: Form + validation + submission | 8 |
| **Resume/CV**: Online view + PDF | 4 |

#### Week 3: Blog, Polish & Launch
| Task | Hours |
|------|-------|
| **Blog**: Listing (API) + Detail (MDX) | 10 |
| Animations (Framer Motion) | 4 |
| Performance optimization | 4 |
| Accessibility audit + fixes | 4 |
| Deploy to Vercel + domain | 2 |

**Frontend Total**: ~110 hours

### Track B: Backend API + Database (Week 1-3, runs parallel)

#### Week 1: Database + Auth
| Task | Hours |
|------|-------|
| Database schema (migration script) | 3 |
| Database seeding script | 2 |
| Express server setup + middleware | 3 |
| Auth API (login, me, password) | 4 |
| JWT middleware | 2 |
| Validation + error handling | 2 |

#### Week 2: Core CRUD APIs
| Task | Hours |
|------|-------|
| Projects API (CRUD + reorder) | 8 |
| Blog API (CRUD) | 6 |
| Messages API (public submit + admin) | 4 |
| Skills API (CRUD) | 3 |
| Settings API (get/update) | 2 |

#### Week 3: File Upload + Deploy
| Task | Hours |
|------|-------|
| File upload API (multer) | 3 |
| Static file serving | 1 |
| API testing + bug fixes | 4 |
| Deploy to Railway + env config | 2 |

**Backend Total**: ~50 hours

### Phase 1 Deliverables

#### Public Site (Live)
| Page | Status | Data Source |
|------|--------|-------------|
| Homepage | ✅ | API (projects, blog) |
| About | ✅ | API (skills) + static |
| Projects | ✅ | API |
| Project Detail | ✅ | API |
| Blog Listing | ✅ | API |
| Blog Post | ✅ | API + MDX |
| Contact | ✅ | API (form submit) |
| Resume/CV | ✅ | Static + PDF |
| 404 | ✅ | Static |

#### Backend API (Live)
| Endpoint Group | Status |
|----------------|--------|
| Auth (login, me, password) | ✅ |
| Projects (CRUD + reorder) | ✅ |
| Blog (CRUD) | ✅ |
| Messages (create + manage) | ✅ |
| Skills (CRUD) | ✅ |
| Settings (get/update) | ✅ |
| File Upload | ✅ |

#### Database (Seeded)
| Table | Status | Sample Data |
|-------|--------|-------------|
| users | ✅ | 1 admin user |
| projects | ✅ | 1 sample project |
| project_images | ✅ | Empty |
| blog_posts | ✅ | Empty |
| messages | ✅ | Empty |
| skills | ✅ | 10 skills |
| settings | ✅ | 10 defaults |

**Total Effort**: ~160 hours (110 frontend + 50 backend)
**Milestone**: ✅ Public portfolio site live at tareqalomari.dev + REST API running

---

## Phase 2: Admin Dashboard (Weeks 4-6)

**Goal**: Full-featured admin dashboard for content management.

### Week 4: Dashboard Infrastructure
| Task | Hours |
|------|-------|
| Dashboard layout (sidebar + content) | 6 |
| Login page | 4 |
| Auth context + protected routes | 3 |
| Axios instance with interceptor | 2 |
| Toast notification system | 3 |
| Confirmation dialogs | 2 |

### Week 5: Core Dashboard Pages
| Task | Hours |
|------|-------|
| Dashboard home (stats + recent) | 4 |
| Projects list + search | 6 |
| Project create/edit form (bilingual) | 10 |
| Blog posts list | 4 |
| Blog create/edit form | 8 |

### Week 6: Remaining Dashboard Pages
| Task | Hours |
|------|-------|
| Messages inbox | 6 |
| Skills management | 6 |
| Settings page | 4 |
| Image upload in forms | 3 |
| Responsive dashboard fixes | 3 |
| Dashboard accessibility | 3 |
| Final testing + bug fixes | 4 |

**Total Effort**: ~90 hours
**Milestone**: ✅ Full dashboard functional — manage all content without code

### Dashboard Pages Delivered
| Page | Features |
|------|----------|
| /admin/login | JWT authentication |
| /admin | Stats overview, recent messages, quick actions |
| /admin/projects | List, create, edit, delete, reorder, filter |
| /admin/blog | List, create, edit, delete, publish/unpublish |
| /admin/messages | Inbox, read, delete, reply (mailto) |
| /admin/skills | List, create, edit, delete, categorize, reorder |
| /admin/settings | Site info, social links, text content |

---

## Phase 3: Content Depth (Weeks 7-10)

**Goal**: Build content authority — blog posts, case studies, Arabic content.

| Task | Hours | Priority |
|------|-------|----------|
| Write 6 blog posts (backend + AI focus) | 36 | P1 |
| Write 3 detailed case studies | 18 | P1 |
| Translate all blog posts to Arabic | 24 | P2 |
| Add blog table of contents | 3 | P2 |
| Add social share buttons | 3 | P2 |
| Add related posts section | 4 | P2 |
| Add blog search functionality | 6 | P2 |
| Create RSS feed | 2 | P2 |
| Add reading progress bar | 2 | P3 |
| Print-friendly stylesheet | 2 | P3 |
| Add custom 404 illustration | 3 | P3 |

**Total Effort**: ~135 hours
**Milestone**: ✅ 6 blog posts + 3 case studies + full Arabic content

---

## Phase 4: Launch & Growth (Month 3+)

**Goal**: Optimize, promote, and maintain.

### Month 3
| Task | Priority |
|------|----------|
| Submit sitemap to Google Search Console | P0 |
| Set up Plausible analytics dashboard | P1 |
| Performance audit + optimization | P1 |
| Lighthouse score >95 | P1 |
| Core Web Vitals all green | P1 |
| Gather testimonials | P2 |

### Month 4
| Task | Priority |
|------|----------|
| Regular blog posting (2/month) | P1 |
| Guest posts on dev blogs | P2 |
| GitHub profile optimization | P1 |
| LinkedIn content strategy | P1 |

### Months 5-6
| Task | Priority |
|------|----------|
| Open source contributions | P2 |
| Backlink building | P2 |
| Google Analytics review + SEO tune | P1 |
| Add new projects as completed | P1 |
| Newsletter signup (optional) | P3 |

---

## Effort Summary

| Phase | Hours | Timeline | Cost (if paid) |
|-------|-------|----------|----------------|
| Phase 0: Pre-Development | ~52h | 1 week | — |
| Phase 1: Public Site + Backend | ~160h | 3 weeks | — |
| Phase 2: Admin Dashboard | ~90h | 3 weeks | — |
| Phase 3: Content Depth | ~135h | 4 weeks | — |
| Phase 4: Growth | ~60h+ | Ongoing | — |
| **Total (System)** | **~500h** | **~11 weeks** | — |

## Public Launch Milestone

End of **Phase 2** (Week 6) = complete system ready for public launch with:
- ✅ Professional portfolio website (Ar/En)
- ✅ Full backend API with all CRUD operations
- ✅ Admin dashboard for content management
- ✅ Contact form with message inbox
- ✅ SEO optimized

## Success Criteria

### Phase 1
- ✅ Public site loads <1.5s LCP
- ✅ All API endpoints respond correctly
- ✅ Contact form saves to database
- ✅ Dark/Light mode + RTL work
- ✅ Lighthouse >90
- ✅ Mobile responsive

### Phase 2
- ✅ Dashboard login works
- ✅ All CRUD operations functional
- ✅ File upload works
- ✅ Messages inbox shows unread count
- ✅ Dashboard responsive on mobile

### Phase 3
- ✅ 6+ published blog posts
- ✅ Arabic content for all pages
- ✅ Blog has search + categories
- ✅ Core Web Vitals all green

### Phase 4
- ✅ 500+ monthly visitors
- ✅ Consistent blog posting
- ✅ First inbound contact via website
- ✅ Domain authority improving

## Recommendation

**Start Phase 0 tasks immediately** (domain, repo, content, design). Then run Phase 1A (frontend) and Phase 1B (backend) in parallel — they can be developed independently as long as API contracts are agreed. Phase 2 (dashboard) follows naturally once the API is stable. Content can start in Phase 1 using direct database inserts, but Phase 3 makes it efficient.
