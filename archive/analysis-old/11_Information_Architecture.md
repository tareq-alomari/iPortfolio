# 11 - Information Architecture

## Executive Summary

The information architecture (IA) for the Tareq Al-Omari portfolio website organizes content into a clear, intuitive structure that serves both English and Arabic-speaking visitors. The architecture prioritizes **findability**, **scannability**, and **progressive disclosure** — users find what they need quickly and can dive deeper when desired.

## Site Map

```
Home (/)
├── Hero Section
│   ├── Name + Title
│   ├── Tagline
│   ├── CTA: View Projects
│   └── CTA: Contact Me
├── Stats Bar (years, projects, technologies)
├── Featured Projects (3)
├── Latest Blog Posts (2)
├── Skills Overview
└── CTA Section (Contact/Resume)

About (/about)
├── Professional Story
├── Skills Matrix
│   ├── Backend
│   ├── Frontend
│   ├── AI/ML
│   ├── DevOps & Cloud
│   └── Tools
├── Experience Timeline
│   ├── DemoSoft (2023-2026)
│   ├── Freelancer
│   └── Fekker Baramji (2023)
├── Education
├── Certifications
├── Languages
└── Download CV

Projects (/projects)
├── Filter Bar
│   ├── All
│   ├── Backend
│   ├── Full-Stack
│   ├── AI/ML
│   ├── Mobile/Desktop
│   └── Innovative
├── Project Grid
│   └── Project Card × N
│       ├── Thumbnail
│       ├── Title
│       ├── Tech Tags
│       ├── Brief Description
│       └── Links (GitHub, Demo)
└── → Project Detail (/projects/[slug])
    ├── Hero (Title, Role, Timeline, Stack)
    ├── Problem Statement
    ├── Solution Overview
    ├── Architecture Diagram
    ├── Key Features
    ├── Technical Details
    ├── Results & Impact
    ├── Screenshots/Gallery
    ├── Links (GitHub, Demo)
    └── Related Projects

Blog (/blog)
├── Blog Listing
│   ├── Category Filter
│   ├── Search
│   └── Blog Card × N
│       ├── Image
│       ├── Title
│       ├── Excerpt
│       ├── Date
│       ├── Read Time
│       └── Tags
└── → Blog Post (/blog/[slug])
    ├── Header (Title, Date, Author, Read Time)
    ├── Table of Contents
    ├── Content (MDX)
    ├── Code Blocks (with syntax highlighting + copy)
    ├── Share Buttons
    ├── Related Posts
    └── Comments (optional)

Contact (/contact)
├── Contact Form
│   ├── Name
│   ├── Email
│   ├── Subject
│   └── Message
├── Direct Contact Info
│   ├── Email (fixed)
│   └── Phone
├── Social Links
│   ├── GitHub
│   ├── LinkedIn
│   └── Twitter/X
└── Location

Resume (/resume)
├── Online CV View
└── Download PDF

System Pages
├── 404 (/404)
├── Offline (/offline)
└── Privacy (/privacy)
```

## Navigation Structure

### Primary Navigation (Desktop)
```
[Logo]  Home  About  Projects  Blog  Contact  [Resume ↓]  [🌙/☀️]  [AR/EN]
```

### Primary Navigation (Mobile)
```
[Logo] [Hamburger ☰] [🌙/☀️] [AR/EN]
```

### Breadcrumb Navigation
```
Home > Projects > Smart Shopping Agent
Home > Blog > Building Scalable APIs
Home > About
```

### Footer Navigation
```
[Logo + Tagline]
[Social Links: GitHub, LinkedIn, Twitter/X, Email]
[Quick Links: Home | About | Projects | Blog | Contact]
[Copyright © 2026 Tareq Al-Omari. All rights reserved.]
[Back to Top ↑]
```

## Content Hierarchy

### Global Elements (Present on Every Page)
| Element | Location | Priority |
|---------|----------|----------|
| Logo/Name | Header (top-left) | Primary |
| Navigation | Header | Primary |
| Language toggle | Header | Primary |
| Theme toggle | Header | Secondary |
| Social links | Footer | Secondary |
| Copyright | Footer | Tertiary |
| Back to top | Footer | Tertiary |

### Page-Specific Hierarchy

**Homepage**:
1. Hero (name, title, tagline, CTAs) → Primary action
2. Stats (social proof) → Trust building
3. Featured projects → Proof of work
4. Blog preview → Thought leadership
5. Skills summary → Quick qualification check
6. Final CTA → Conversion

**About Page**:
1. Professional narrative → Story
2. Skills matrix → Qualification
3. Experience timeline → Credibility
4. Education + Certifications → Background
5. Download CV → Conversion

**Projects Page**:
1. Filter bar → Discovery aid
2. Project cards → Browse
3. Project detail → Deep evaluation

**Blog Page**:
1. Filter/Search → Discovery
2. Blog cards → Browse
3. Full article → Deep reading

**Contact Page**:
1. Form → Primary action
2. Alternative contact → Backup
3. Social links → Extended connection

## User Flows

### Flow 1: Recruiter Evaluation
```
Homepage (→ Impressed) → About (→ Skills check) → Projects (→ Quality check) → Contact (→ Hire)
```

### Flow 2: Technical Lead Assessment
```
Projects (→ Filter by tech) → Project Detail (→ Code quality) → GitHub (→ Code review) → Blog (→ Technical depth)
```

### Flow 3: Freelance Client
```
Homepage (→ Service understanding) → Projects (→ Relevant examples) → About (→ Reliability check) → Contact (→ Inquiry)
```

### Flow 4: Fellow Developer
```
Blog (→ Technical post) → Projects (→ Similar tech) → GitHub (→ Collaboration) → About (→ Community connection)
```

## Search Strategy

### Site Search
- **Implementation**: Client-side search with Fuse.js or similar
- **Scope**: All pages, blog posts, projects
- **UI**: Search icon in header → expands to input
- **Results**: In-page overlay with pagination

### External Search (Google)
- **Sitemap**: XML sitemap auto-generated
- **Robots.txt**: Properly configured
- **Indexing**: All pages indexed
- **Search snippets**: Custom meta descriptions

## Content Labeling

### Navigation Labels
| English | Arabic | Reasoning |
|---------|--------|-----------|
| Home | الرئيسية | Standard |
| About | عني | Personal |
| Projects | المشاريع | Work samples |
| Blog | المقالات | (Articles, not "blog" slang) |
| Contact | تواصل | Action-oriented |
| Resume | السيرة الذاتية | Formal |

### CTA Labels
| Context | English | Arabic |
|---------|---------|--------|
| Home hero | View My Work | شاهد أعمالي |
| Home hero | Get in Touch | تواصل معي |
| Projects | View Project | عرض المشروع |
| Projects | Live Demo | تجربة مباشرة |
| Projects | Source Code | الكود المصدري |
| About | Download Resume | تحميل السيرة الذاتية |
| Blog | Read More | اقرأ المزيد |
| Contact | Send Message | إرسال الرسالة |
| Contact | Email Me Directly | راسلني مباشرة |

## Multi-Language Architecture

### URL Structure
```
/                            → English Home
/ar/                         → Arabic Home
/about                       → English About
/ar/about                    → Arabic About
/blog/building-scalable-apis → English Blog Post
/ar/blog/...                 → Arabic Blog Post
```

### Language Switching
- **Toggle location**: Top navigation bar (persistent)
- **Behavior**: Stay on same page, switch language
- **On first visit**: Detect browser language, redirect if Arabic preferred
- **Persistence**: Store preference in localStorage

### Content Management
- English is default content source
- Arabic is translation
- Both stored as MDX or JSON with language key
- Missing translations fall back to English

## Accessibility in IA

- Skip to main content link (first tab stop)
- Clear heading hierarchy (H1 → H2 → H3)
- Descriptive link text (not "click here")
- Breadcrumbs for orientation
- ARIA landmarks for screen reader navigation
- Consistent navigation order

## Recommendations

1. **Test IA with card sorting** — Ask 5 people to organize content, compare with proposed structure
2. **Keep navigation simple** — No more than 5-7 primary nav items
3. **Breadcrumbs on all content pages** — User orientation aid
4. **Search for blog** — Once blog exceeds 20 posts
5. **Monitor user flows** — Use analytics to see where users go, optimize
6. **Progressive disclosure** — Show overview first, then let users dive deep
7. **Mobile-first IA** — Flat hierarchy works better on small screens
