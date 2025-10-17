# 08 - Code Review

## Executive Summary

**Not applicable — greenfield project.** This document defines the code quality standards, architecture principles, and development practices for the new portfolio build.

## Architecture Principles

### Clean Architecture Layers
```
┌─────────────────────────────┐
│         Presentation        │  ← React Components, Pages, Hooks
├─────────────────────────────┤
│       Application Layer     │  ← Custom Hooks, State Management, Services
├─────────────────────────────┤
│         Domain Layer        │  ← Types, Interfaces, Constants
├─────────────────────────────┤
│        Infrastructure       │  ← API Clients, CMS Adapters, Utilities
└─────────────────────────────┘
```

### Component Architecture

**Atomic Design Pattern**:
```
atoms/      → Button, Input, Badge, Icon
molecules/  → Card, FormField, SkillTag, NavItem
organisms/  → Header, Footer, ProjectGrid, BlogList
templates/  → PageLayout, BlogLayout
pages/      → Home, About, Projects, Blog, Contact
```

### SOLID Principles Applied

| Principle | Application in Portfolio |
|-----------|-------------------------|
| **S** Single Responsibility | Each component does one thing. Cards handle display, not data fetching. |
| **O** Open/Closed | Components extend via composition (`children`, props), not modification. |
| **L** Liskov Substitution | Polymorphic components (Button, Link) follow same interface contract. |
| **I** Interface Segregation | Props interfaces are minimal per component, not monolithic. |
| **D** Dependency Inversion | Data fetching abstracted behind hooks, components depend on interfaces, not implementations. |

## Coding Standards

### TypeScript
| Rule | Standard |
|------|----------|
| Strict mode | `strict: true` in tsconfig |
| Explicit types | No `any` (use `unknown` if needed) |
| File naming | `kebab-case.tsx` for pages, `PascalCase.tsx` for components |
| Interface naming | `I` prefix optional — use `Props` suffixed for component props |
| Import ordering | React → Libraries → Components → Utils → Types → Styles |

### React / Next.js
| Rule | Standard |
|------|----------|
| Components | Functional components only |
| Hooks | Custom hooks in `hooks/` directory |
| State management | React context + hooks (no Redux for portfolio) |
| Data fetching | SWR or TanStack Query for client-side; `getStaticProps` for SSG |
| Forms | React Hook Form + Zod validation |
| Styling | Tailwind CSS utility classes + CSS modules for complex animations |

### Git Workflow
| Practice | Standard |
|----------|----------|
| Branching | `main` → `develop` → `feature/*` |
| Commits | Conventional commits: `feat:`, `fix:`, `docs:`, `refactor:`, `style:` |
| PR size | <300 lines per PR |
| Code review | Self-review checklist before PR |

### File Structure
```
src/
├── app/                 # Next.js App Router pages
│   ├── page.tsx         # Home
│   ├── about/page.tsx
│   ├── projects/page.tsx
│   ├── projects/[slug]/page.tsx
│   ├── blog/page.tsx
│   ├── blog/[slug]/page.tsx
│   └── contact/page.tsx
├── components/          # React components
│   ├── atoms/
│   ├── molecules/
│   └── organisms/
├── hooks/              # Custom React hooks
├── lib/                # Utilities, helpers, constants
├── types/              # TypeScript type definitions
├── data/               # Static data (projects, skills, etc.)
├── styles/             # Global styles, CSS variables
├── content/            # MDX blog posts
│   ├── en/
│   └── ar/
└── i18n/               # Internationalization config
```

## ESLint & Prettier Configuration

### ESLint extends
```json
{
  "extends": [
    "next/core-web-vitals",
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:jsx-a11y/recommended",
    "prettier"
  ],
  "plugins": ["@typescript-eslint", "jsx-a11y"],
  "rules": {
    "no-console": "warn",
    "no-unused-vars": "off",
    "@typescript-eslint/no-unused-vars": ["error"],
    "@typescript-eslint/explicit-function-return-type": "off",
    "react/self-closing-comp": "error"
  }
}
```

### Prettier
```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100,
  "bracketSpacing": true,
  "arrowParens": "always"
}
```

## Testing Strategy

| Test Type | Tool | Coverage Target |
|-----------|------|-----------------|
| Unit tests | Jest + Testing Library | 80%+ for utility functions, hooks |
| Component tests | Jest + Testing Library | Key interactive components |
| Integration tests | Jest + Testing Library | Form submission, project filtering |
| E2E tests | Playwright or Cypress | Critical user journeys |
| Visual regression | Percy or Chromatic | Optional, if budget allows |

### Critical User Journeys to Test
1. Landing on homepage → Navigating to Projects → Filtering → Clicking project
2. Landing on homepage → Navigating to Contact → Filling form → Submitting
3. Landing on homepage → Navigating to Blog → Reading post
4. Toggle dark mode → Verify persistence
5. Toggle Arabic/English → Verify RTL/LTR switch
6. Keyboard navigation through entire site
7. Screen reader flow through homepage

## Dependencies Management

### Keep dependencies minimal
- No jQuery, Bootstrap, or heavy UI libraries
- Tailwind CSS (utility-first, purged in production)
- Framer Motion (animations, tree-shakable)
- next-mdx-remote (blog content)
- react-hook-form + zod (forms + validation)
- react-icons or lucide-react (icons)

## Code Quality Gates (CI Pipeline)

1. ✅ TypeScript compilation (no errors)
2. ✅ ESLint (no errors, warnings reviewed)
3. ✅ Prettier formatting
4. ✅ Unit tests pass (80%+ coverage)
5. ✅ Lighthouse CI (scores >95)
6. ✅ Bundle size check (no regression)
7. ✅ Accessibility (axe-core, no violations)

## Recommendations

1. **Start with minimal dependencies** — Add only when needed
2. **Maintain ADR (Architecture Decision Records)** — Document significant decisions
3. **Keep components small** — If a component exceeds 200 lines, split it
4. **Self-review before PR** — Read your own diff before pushing
5. **Test behavior, not implementation** — Avoid testing internal state
6. **Use TypeScript strictly** — Leverage the type system to prevent bugs
7. **Regular dependency audits** — `npm audit`, `npx taze` for updates
