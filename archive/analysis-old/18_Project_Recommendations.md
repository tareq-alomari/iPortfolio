# 18 - Project Recommendations

## Executive Summary

This document synthesizes findings from all 19 analysis documents into actionable, prioritized recommendations for the Tareq Al-Omari portfolio website. Recommendations are organized by category and priority level, with implementation guidance.

## Critical Recommendations (Must Implement Before Launch)

### R-001: Fix Email Address
| Field | Detail |
|-------|--------|
| **Issue** | Current email has typo: "devloper" instead of "developer" |
| **Severity** | Critical — first impression for recruiters |
| **Action** | Create: `tareq@tareqalomari.dev` or `tareq.alomari@proton.me` |
| **Impact on CV** | Update immediately on all platforms |
| **Impact on Website** | Primary contact email |

### R-002: Set Up GitHub & LinkedIn Presence
| Field | Detail |
|-------|--------|
| **Issue** | No links available in CV; profiles may need updating |
| **Severity** | Critical — recruiters always check these |
| **Action** | Update GitHub profile (photo, bio, pinned repos). Update LinkedIn (headline, about, experience, skills). |
| **Verification** | Ask: "Can I find your profiles? Are they up to date?" |

### R-003: Collect Project Visuals & Links
| Field | Detail |
|-------|--------|
| **Issue** | Projects listed in CV without screenshots, GitHub links, or live demos |
| **Severity** | Critical — website needs visual proof |
| **Action** | For each of the top 8 projects: take screenshots, upload to GitHub, deploy demo if possible |
| **Priority** | Smart Shopping Agent, Al-Hajjaji Real Estate, Malath Clinic, Sunbul Coffee, Yaqeen AI, AI Tools Hub, Arabic Programming Language, Ratel App |

### R-004: Write Metric-Rich Project Descriptions
| Field | Detail |
|-------|--------|
| **Issue** | CV lists names only, no details |
| **Severity** | Critical — website must show impact |
| **Action** | Use the template in 17_Content_Improvements.md. Add metrics: users served, requests handled, performance improvements, team size, timeline. |

### R-005: Choose and Register Domain
| Field | Detail |
|-------|--------|
| **Recommendations** | `tareqalomari.dev` (recommended), `tareq.dev` (if available), `tareqalomari.com` |
| **Action** | Register before development starts to avoid last-minute decisions |

## High Priority Recommendations (MVP Phase)

### R-006: Implement Bilingual Support Natively
- **Hack**: The biggest differentiator from competitor portfolios
- **Action**: Use `next-intl` or custom i18n. Design for RTL from day one.
- **Content**: English primary, Arabic as toggle. Both must be complete at launch.
- **Priority**: P0

### R-007: Dark/Light Mode
- **Expectation**: Standard for developer portfolios in 2026
- **Action**: Implement CSS custom properties + toggle with localStorage persistence
- **Accessibility**: Must pass contrast checks in both modes
- **Priority**: P0

### R-008: Performance Budget
- **Target**: LCP <1.5s, TBT <100ms, CLS <0.05
- **Action**: Implement from day one. Image optimization, font subsetting, code splitting.
- **CI**: Fail builds that exceed budget
- **Priority**: P0

### R-009: Mobile-First Responsive Design
- **Reality**: 50%+ of recruiter traffic will be mobile
- **Action**: Design mobile layouts first, then progressively enhance for desktop. Touch targets ≥44px.
- **Priority**: P0

### R-010: Accessibility Compliance (WCAG 2.2 AA)
- **Legal/Best Practice**: Required for professional sites
- **Action**: Semantic HTML, proper ARIA, keyboard navigation, skip-to-content, focus indicators
- **Priority**: P0

### R-011: SEO Foundation
- **Action**: Meta tags, JSON-LD structured data, sitemap, Open Graph tags, robots.txt
- **Priority**: P0

### R-012: Content Quality
- **Action**: Proofread all copy. No typos. Every claim has evidence.
- **Priority**: P0

## Medium Priority Recommendations (Post-MVP, Phase 2)

### R-013: Blog Launch (4 Initial Posts)
- **Topics**: Backend architecture, AI integration, Arabic programming language story, development workflow
- **Frequency**: 2 per month minimum
- **SEO Benefit**: Long-tail organic traffic

### R-014: Detailed Case Studies (3 from 8 projects)
- **Select**: Smart Shopping Agent, Yaqeen AI Model, Arabic Programming Language
- **Format**: Problem → Solution → Architecture → Code → Results
- **Benefit**: Deep technical credibility

### R-015: GitHub Integration
- **Feature**: Live stars/forks count on project cards
- **Action**: GitHub API calls with caching

### R-016: Resume/CV Page
- **Content**: Online-rendered CV matching PDF version
- **Feature**: Download as PDF button

### R-017: PDF Resume
- **Design**: Match website branding
- **Content**: Optimized for ATS (no columns, standard sections)

### R-018: Analytics Setup
- **Tool**: Plausible or Umami (privacy-focused, lightweight)
- **Metric**: Focus on page views, bounce rate, contact form conversions

## Lower Priority Recommendations (Phase 3+)

### R-019: Interactive Demos
- **For**: Arabic Programming Language, Algorithm Visualization
- **Tech**: Embedded iframes or interactive React components

### R-020: Testimonials Section
- **Source**: DemoSoft team, freelance clients, Fekker Baramji members
- **Format**: Quote + Name + Title + Photo

### R-021: "Now" Page
- **Trend**: Developer portfolios showing current focus areas
- **Content**: Current projects, learning goals, available for hire status

### R-022: Guest Blogging
- **Platforms**: Dev.to, Medium, freeCodeCamp
- **Benefit**: Backlinks + audience reach
- **Strategy**: Cross-post with canonical link to personal site

### R-023: Video Content
- **Format**: Project walkthroughs, coding tutorials (Arabic/English)
- **Platform**: YouTube + embedded on website

### R-024: Newsletter
- **Platform**: Buttondown or ConvertKit
- **Content**: Monthly digest of blog posts and projects

### R-025: Open Source Contributions
- **Action**: Contribute to 3-5 popular open source projects in .NET/Django/Node.js ecosystem
- **Benefit**: GitHub activity + community credibility

## Tech Stack Recommendations

### Primary Recommendation: Next.js (App Router)
| Consideration | Verdict |
|---------------|---------|
| **SSG/SSR/ISR** | All needed features supported |
| **Performance** | Excellent out of box |
| **Image optimization** | Built-in |
| **Internationalization** | Good support (next-intl) |
| **RTL** | Fully supported |
| **SEO** | Built-in meta, sitemap |
| **Deployment** | Vercel (optimal), Netlify |
| **Community** | Largest React meta-framework |
| **Learning curve** | Moderate (Tareq knows React) |

### Alternative: Astro
| Consideration | Verdict |
|---------------|---------|
| **Performance** | Best-in-class (zero JS by default) |
| **Content focus** | Excellent for blogs |
| **Islands architecture** | Great for partial interactivity |
| **Learning curve** | Lower than Next.js |
| **Ecosystem** | Smaller but growing |

**Recommendation**: Go with **Next.js App Router** — it's the industry standard for developer portfolios in 2026, and Tareq's React experience reduces learning curve.

## Recommended Dependencies

### Core
- `next`, `react`, `react-dom`, `typescript`

### Styling
- `tailwindcss`, `tailwindcss-rtl`

### Internationalization
- `next-intl`

### Forms
- `react-hook-form`, `zod`, `@hookform/resolvers`

### Content
- `next-mdx-remote`, `rehype-highlight`, `rehype-slug`

### Animation
- `framer-motion` (lightweight usage)

### Icons
- `lucide-react`

### Analytics
- `@plausible/analytics` or `umami`

### Email
- `resend` (send emails via API)

## Development Workflow Recommendations

### Git Workflow
```bash
main ← develop ← feature/feature-name
```

### Commit Convention
```
feat: add project filter functionality
fix: correct RTL layout on contact form
docs: update README with setup instructions
refactor: extract timeline into reusable component
style: adjust card hover animation duration
```

### CI/CD Pipeline
1. Push → GitHub
2. Vercel preview deployment
3. Run tests + lint
4. Lighthouse CI check
5. Auto-deploy to production (if all checks pass)

## Risk Mitigation Checklist

| Risk | Mitigation |
|------|------------|
| Content not ready by launch | Write all content before development |
| RTL layout bugs | Test Arabic on every component during development |
| Performance degradation | CI performance budget check |
| Accessibility violations | CI axe-core check |
| SEO issues | Pre-submit sitemap to Google Search Console |
| Email deliverability | Use Resend (high deliverability) vs. DIY SMTP |
| Domain issues | Register domain as early as possible |
| GitHub API rate limiting | Implement caching + fallback |

## Final Priority Summary

### Phase 0 (Pre-Dev) — This Week
1. ✅ Register domain
2. ✅ Set up GitHub repo
3. ✅ Write all content (En + Ar)
4. ✅ Collect project screenshots/links
5. ✅ Create design system
6. ✅ Fix email address
7. ✅ Update LinkedIn + GitHub profiles

### Phase 1 (MVP) — Weeks 1-3
1. ✅ Core pages: Home, About, Projects, Contact
2. ✅ Bilingual (Ar/En) with RTL
3. ✅ Dark/Light mode
4. ✅ 8 project descriptions
5. ✅ Contact form functional
6. ✅ Performance optimization
7. ✅ Accessibility compliance
8. ✅ SEO foundation
9. ✅ Analytics

### Phase 2 — Weeks 4-6
1. ⏸️ Blog with 4 posts
2. ⏸️ 3 detailed case studies
3. ⏸️ Resume page + PDF
4. ⏸️ GitHub integration
5. ⏸️ Extra animations

### Phase 3 — Month 3+
1. ⏸️ Regular blog posting
2. ⏸️ Guest posts
3. ⏸️ Open source contributions
4. ⏸️ Video content
5. ⏸️ Newsletter

## Get Started Now

**Today's action items** (in order):
1. Fix the email address (create tareq@tareqalomari.dev)
2. Update GitHub profile (photo, bio, pinned repos)
3. Update LinkedIn profile (all sections)
4. Register domain
5. Write professional summary (English + Arabic)
6. Write tech stack decision (Next.js vs Astro)
7. Gather screenshots from top 3 projects
8. Create the GitHub repository

These 8 steps can be completed in a single day and will establish the foundation for everything that follows.
