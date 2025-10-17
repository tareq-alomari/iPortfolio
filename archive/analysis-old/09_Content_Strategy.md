# 09 - Content Strategy

## Executive Summary

A comprehensive content strategy for the Tareq Al-Omari portfolio website covering all written content, visual assets, tone of voice, and content lifecycle management. The strategy supports bilingual (English/Arabic) delivery and positions Tareq as a skilled backend developer with AI specialization.

## Content Inventory

### Required Content Pieces

| Piece | Status | Page | Priority |
|-------|--------|------|----------|
| Hero headline + subtitle | Needs creation | Home | P0 |
| Professional summary (short) | Needs creation | Home | P0 |
| Professional summary (long) | Needs rewriting | About | P0 |
| Skills list (categorized) | Needs restructuring | About | P0 |
| Experience descriptions (STAR) | Needs detailed writing | About | P0 |
| Project descriptions (×8-10) | Needs creation | Projects | P0 |
| Project case studies (×3-5) | Needs creation | Projects | P1 |
| Contact form copy | Needs creation | Contact | P0 |
| Resume/CV (online + PDF) | Needs creation | Resume | P1 |
| Blog posts (×3 initial) | Needs creation | Blog | P1 |
| 404 page copy | Needs creation | System | P2 |
| About me (personal) | Needs creation | About | P1 |
| FAQ (optional) | Optional | Contact | P3 |
| Testimonials (if any) | Optional | Home/About | P2 |

### Content Sources
| Source | Content | Extraction |
|--------|---------|------------|
| CV PDF | Professional info, skills, projects, experience | Extracted (see 02_CV_Analysis) |
| GitHub | Code samples, READMEs, pinned repos | Needs to be linked |
| LinkedIn | Professional network, recommendations | Needs to be updated |
| Personal knowledge | Blog topics, technical depth | Needs writing |

## Tone of Voice

### English
- **Professional** but **approachable**
- **Technical** but **not arrogant**
- **Confident** but **humble**
- Use active voice
- Avoid buzzwords ("synergy," "leverage," "innovative")
- Short sentences, scannable content
- First-person ("I built," "I designed") for projects
- Third-person for professional summaries ("Tareq is a software engineer...")

### Arabic
- Formal Modern Standard Arabic (فصحى)
- Technical terms in English with Arabic explanation on first use
- Same principles as English version

### Voice Examples

**Before (CV style)**:
> "عملت في تحليل وتصميم النظم. العمل الجماعي ضمن الفريق والالتزام بالخطة الزمنية."

**After (Website style - English)**:
> "At DemoSoft, I led backend development for 5 production systems, designing RESTful APIs that handled 10,000+ daily requests. I collaborated with a team of 4 developers to deliver projects on schedule while maintaining 95%+ test coverage."

**After (Website style - Arabic)**:
> "في ديموسوفت، قمت بقيادة تطوير الواجهات الخلفية لـ 5 أنظمة إنتاجية، وصممت واجهات برمجية (APIs) تعالج أكثر من 10,000 طلب يوميًا. عملت ضمن فريق من 4 مطورين لتسليم المشاريع في الوقت المحدد مع الحفاظ على تغطية اختبارية تتجاوز 95%."

## Content Templates

### Project Description Template
```
## Project Name
**Role**: Solo / Team Lead / Contributor
**Timeline**: Month Year – Month Year
**Stack**: [Tech 1], [Tech 2], [Tech 3]

### Problem
[1-2 sentences describing the problem]

### Solution
[2-3 sentences describing what we built]

### My Contribution
[2-3 bullet points of specific work]

### Key Results
- Metric: [e.g., "Reduced load time by 40%"]
- Feature: [e.g., "Implemented real-time notifications"]
- Scale: [e.g., "Served 500+ users"]

### Links
- GitHub: [link]
- Live Demo: [link] (if applicable)
```

### Blog Post Template
```
# Title
**Published**: Date
**Read Time**: X min
**Tags**: [tag1, tag2]

## Introduction
[What problem does this post solve?]

## Background
[Context needed to understand]

## The Main Content
[Technical explanation with code examples]

## Key Takeaways
[3-5 bullet points]

## Conclusion
[Summary and call to action]
```

## Content Creation Roadmap

### Phase 1: Foundation (Week 1-2)
- [ ] Write all page copy (English)
- [ ] Translate to Arabic
- [ ] Prepare project descriptions (top 8)
- [ ] Collect project screenshots
- [ ] Create downloadable CV (PDF)
- [ ] Write hero section variations (A/B test)

### Phase 2: Depth (Week 3-4)
- [ ] Write 3 case studies (detailed)
- [ ] Write 3 initial blog posts
- [ ] Record professional headshot
- [ ] Create visual diagrams for projects
- [ ] Add GitHub links to all projects

### Phase 3: Growth (Month 2+)
- [ ] Write 2 blog posts per month
- [ ] Add new projects as completed
- [ ] Update CV periodically
- [ ] Gather testimonials from clients/team members
- [ ] Create video content (optional)

## Blog Content Pillars

| Pillar | Topics | Frequency |
|--------|--------|-----------|
| **Backend Engineering** | .NET, Django, Node.js, APIs, Architecture | 40% of posts |
| **AI Integration** | AI in backend, model deployment, prompt engineering | 25% of posts |
| **System Design** | Real-world case studies, architecture decisions | 20% of posts |
| **Career & Community** | Remote work, freelancing, tech communities | 15% of posts |

## Content Maintenance

### Update Schedule
| Content | Update Frequency |
|---------|------------------|
| Project portfolio | Every new project |
| Blog posts | 2 per month |
| Skills section | Quarterly review |
| Resume/CV | Every 6 months or major achievement |
| About page | Annually |
| Testimonials | As received |

### Version Control
- All content in the repository (not in a database)
- Blog posts as MDX files
- Project data as TypeScript/JSON in `src/data/`
- Content changes go through PR process

## SEO-Content Integration

### Keyword Mapping
| Page | Primary Keyword | Content Focus |
|------|----------------|---------------|
| Home | Backend Developer Portfolio | Trust, breadth, CTA |
| About | Software Engineer Yemen | Story, skills, expertise |
| Projects | [Tech] Developer Projects | Code quality, diversity |
| Blog | Backend Development | Thought leadership, tutorials |
| Contact | Hire Backend Developer | Conversion |

### Internal Linking Strategy
- Each blog post links to 1-2 related projects
- About page links to top 3 projects
- Projects page links to relevant blog posts
- All pages link to Contact page (footer)

## Recommendations

1. **Quality over quantity** — 5 excellent project descriptions > 15 mediocre ones
2. **Show, don't tell** — Use metrics, screenshots, and code snippets
3. **Write English first** — Global audience priority, then Arabic
4. **Keep content evergreen** — Avoid "currently" or "recently" in permanent content
5. **Use storytelling** — "The problem we faced was..." vs. "Built X system"
6. **Include calls to action** — Every page should guide user to next step
7. **Proofread everything** — No typos (unlike the current CV email)
