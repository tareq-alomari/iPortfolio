# 07 - Performance Report

## Executive Summary

Performance strategy for the Tareq Al-Omari portfolio website targeting exceptional Core Web Vitals scores. Since this is a greenfield project, performance considerations are architected from the ground up.

## Performance Budget

| Metric | Target (Mobile) | Target (Desktop) |
|--------|-----------------|-------------------|
| **LCP** (Largest Contentful Paint) | <1.5s | <1.0s |
| **FID** (First Input Delay) | <50ms | <30ms |
| **CLS** (Cumulative Layout Shift) | <0.05 | <0.05 |
| **FCP** (First Contentful Paint) | <1.0s | <0.8s |
| **TTI** (Time to Interactive) | <2.0s | <1.5s |
| **TBT** (Total Blocking Time) | <100ms | <50ms |
| **SI** (Speed Index) | <2.0s | <1.5s |
| **Page Weight** | <500KB | <500KB |
| **HTTP Requests** | <20 | <25 |
| **Lighthouse Score** | >95 | >95 |

## Performance Architecture

### Rendering Strategy

| Page Type | Strategy | Rationale |
|-----------|----------|-----------|
| Home | SSG (Static Generation) | Content doesn't change per user |
| About | SSG | Static content |
| Projects | SSG + ISR (revalidate weekly) | New projects added infrequently |
| Project Detail | SSG (dynamic routes) | Pre-built at build time |
| Blog Listing | SSG + ISR | New posts added regularly |
| Blog Post | SSG (dynamic routes) | Pre-built at build time |
| Contact | SSG (client-side form) | Form logic is client-side |

### Code Splitting Strategy

| Technique | Application |
|-----------|-------------|
| Route-based splitting | Each page is a separate chunk |
| Component-based splitting | Heavy components (syntax highlighter, 3D animations) lazy-loaded |
| Dynamic imports | Blog post MDX content loaded on demand |
| Library splitting | Framer Motion, Three.js loaded only when used |

### Asset Optimization

#### Images
| Format | Use Case | Tool |
|--------|----------|------|
| WebP | All photos and screenshots (primary) | Next.js Image Optimization |
| AVIF | When browser supports (secondary) | Fallback in `<picture>` tag |
| SVG | Icons, logos, illustrations | Inline or optimized SVGs |
| Responsive images | `srcSet` with 3 breakpoints | Next.js `<Image>` component |

**Image Optimization Rules**:
- Maximum dimensions: 1920px width
- Quality: 80% (balance of quality and size)
- Lazy loading: `loading="lazy"` on all below-fold images
- Priority: `loading="eager"` on hero image only
- Preload: Hero image preloaded in `<head>`

#### Font Optimization
| Strategy | Implementation |
|----------|----------------|
| Subsetting | Remove unused glyphs |
| Variable fonts | Single file replaces multiple weights |
| Preload | Preload Latin fonts, lazy Arabic |
| Font display | `font-display: swap` |
| Self-host | No Google Fonts runtime dependency |
| Format | WOFF2 only |

### JavaScript Optimization

| Technique | Expected Savings |
|-----------|------------------|
| Tree shaking | Remove unused exports |
| Code splitting | 50-70% reduction per page |
| Dynamic imports | 80% of JS loaded on interaction |
| Minimize dependencies | Audit each dependency for value |
| No runtime bloat | No jQuery, no Bootstrap JS |

**Third-Party Script Strategy**:
- Analytics: Async loading, self-hosted (Plausible)
- No social media widgets (use static share links)
- No chat widgets (keep it clean)
- Fonts: Self-hosted, not Google Fonts CDN
- reCAPTCHA: Load on contact page only, after interaction

### CSS Optimization

| Technique | Implementation |
|-----------|----------------|
| Utility-first | Tailwind CSS (purged in production) |
| Critical CSS | Inline critical styles, defer the rest |
| No unused CSS | Purged by build tool |
| Minification | Built into Next.js build |
| CSS containment | `content-visibility: auto` on below-fold sections |

## Performance Testing

### Tools
| Tool | What It Tests | When |
|------|---------------|------|
| Lighthouse (CI) | Overall score, audits | Every PR |
| WebPageTest | Detailed waterfall, filmstrip | Weekly |
| PageSpeed Insights | Core Web Vitals, field data | Post-launch |
| Bundle Analyzer | JavaScript bundle composition | Every major dependency change |
| Impactor | CLS debugging | During development |

### Testing Conditions
- **Mobile**: Moto G4, 3G throttling, 4x CPU slowdown
- **Desktop**: Chrome DevTools defaults
- **Field data**: CrUX report (post-launch)

## Performance Killers to Avoid

| Issue | Impact | Mitigation |
|-------|--------|------------|
| Unoptimized images | High LCP | Next.js Image Optimization |
| Render-blocking resources | High FCP | Inline critical CSS, async JS |
| Large JavaScript bundles | High TBT, TTI | Code splitting, dynamic imports |
| Layout shifts | High CLS | Fixed dimensions, font preloading |
| Too many fonts | High FCP, LCP | Subsetting, `font-display: swap` |
| Third-party scripts | Blocking, TBT | Async, delay, audit |
| No caching | Repeat visits slow | CDN caching, SW caching |
| No compression | Large transfer | Brotli (must be on CDN) |

## Caching Strategy

| Asset Type | Cache Duration | Cache Location |
|------------|----------------|---------------|
| Static pages | CDN: 1 year | CDN (Vercel/Netlify edge) |
| Static assets (CSS, JS) | 1 year, content-hashed | CDN + Browser |
| Images | 1 year | CDN + Browser |
| Fonts | 1 year | CDN + Browser |
| Blog posts | CDN: 1 hour, SW: 7 days | CDN + Service Worker |
| API responses | 5 minutes | Client |

## Service Worker (Optional)

Consider implementing a service worker for:
- Offline support for visited pages
- Instant loading on repeat visits
- Background sync for contact form (queue)

**Trade-off**: Adds complexity. Only implement if offline UX adds significant value.

## Performance Monitoring (Post-Launch)

| Tool | Purpose | Budget |
|------|---------|--------|
| Lighthouse CI | Lighthouse score history | Pass/fail per PR |
| CrUX (Chrome UX Report) | Real user metrics | Monthly review |
| Web Vitals library | Real-user monitoring via analytics | Daily |
| Plausible Analytics | Traffic without performance cost | Ongoing |

## Recommendations

1. **Performance budget in CI** — Fail builds that exceed budget
2. **Audit before each major release** — Full WebPageTest run
3. **Progressive enhancement** — Core content works without JS
4. **Measure, then optimize** — Don't optimize without data
5. **Prefetch next pages** — `next/link` auto-prefetches in viewport
6. **Monitor real users** — Field data matters more than lab data
