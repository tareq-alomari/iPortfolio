# 16 - Design System

## Executive Summary

A comprehensive design system for the Tareq Al-Omari portfolio website. This document defines all visual tokens, component patterns, and usage guidelines to ensure consistency across the entire site. The system supports both Light and Dark modes as well as RTL (Arabic) layouts.

## Design Tokens

### Colors

#### Light Mode
```css
:root {
  /* Primary */
  --color-primary: #2563EB;           /* Blue 600 */
  --color-primary-hover: #1D4ED8;     /* Blue 700 */
  --color-primary-light: #DBEAFE;     /* Blue 100 */
  --color-primary-dark: #1E3A5F;      /* Blue 900 for text on light */

  /* Secondary */
  --color-secondary: #7C3AED;         /* Purple 600 */
  --color-secondary-hover: #6D28D9;   /* Purple 700 */
  --color-secondary-light: #EDE9FE;   /* Purple 100 */

  /* Surfaces */
  --color-surface: #FFFFFF;
  --color-surface-secondary: #F8FAFC; /* Slate 50 */
  --color-surface-tertiary: #F1F5F9;  /* Slate 100 */
  --color-surface-elevated: #FFFFFF;

  /* Text */
  --color-text-primary: #0F172A;      /* Slate 900 */
  --color-text-secondary: #475569;    /* Slate 600 */
  --color-text-tertiary: #94A3B8;     /* Slate 400 */
  --color-text-inverse: #FFFFFF;
  --color-text-link: #2563EB;

  /* Borders */
  --color-border: #E2E8F0;            /* Slate 200 */
  --color-border-hover: #CBD5E1;      /* Slate 300 */
  --color-border-focus: #2563EB;

  /* Semantic */
  --color-success: #16A34A;
  --color-warning: #D97706;
  --color-error: #DC2626;
  --color-info: #2563EB;

  /* Overlay */
  --color-overlay: rgba(15, 23, 42, 0.5);
}
```

#### Dark Mode
```css
[data-theme="dark"] {
  /* Primary */
  --color-primary: #60A5FA;           /* Blue 400 */
  --color-primary-hover: #93C5FD;     /* Blue 300 */
  --color-primary-light: #1E3A5F;     /* Blue 900 */
  --color-primary-dark: #DBEAFE;      /* Blue 100 for text on dark */

  /* Secondary */
  --color-secondary: #A78BFA;         /* Purple 400 */
  --color-secondary-hover: #C4B5FD;   /* Purple 300 */
  --color-secondary-light: #4C1D95;   /* Purple 900 */

  /* Surfaces */
  --color-surface: #0F172A;           /* Slate 900 */
  --color-surface-secondary: #1E293B; /* Slate 800 */
  --color-surface-tertiary: #334155;  /* Slate 700 */
  --color-surface-elevated: #1E293B;

  /* Text */
  --color-text-primary: #F1F5F9;      /* Slate 100 */
  --color-text-secondary: #CBD5E1;    /* Slate 300 */
  --color-text-tertiary: #64748B;     /* Slate 500 */
  --color-text-inverse: #0F172A;
  --color-text-link: #60A5FA;

  /* Borders */
  --color-border: #334155;            /* Slate 700 */
  --color-border-hover: #475569;      /* Slate 600 */
  --color-border-focus: #60A5FA;

  /* Overlay */
  --color-overlay: rgba(0, 0, 0, 0.7);
}
```

### Typography

#### Font Families
```css
:root {
  --font-sans: 'Inter', 'Tajawal', system-ui, -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', monospace;
  --font-arabic: 'Tajawal', 'Noto Sans Arabic', sans-serif;
}
```

#### Type Scale
```css
:root {
  /* Fluid type (clamp) — mobile → desktop */
  --text-xs: clamp(0.75rem, 0.7rem + 0.25vw, 0.875rem);       /* 12-14px */
  --text-sm: clamp(0.875rem, 0.825rem + 0.25vw, 1rem);        /* 14-16px */
  --text-base: clamp(1rem, 0.95rem + 0.25vw, 1.125rem);       /* 16-18px */
  --text-lg: clamp(1.125rem, 1.05rem + 0.375vw, 1.25rem);     /* 18-20px */
  --text-xl: clamp(1.25rem, 1.1rem + 0.5vw, 1.5rem);          /* 20-24px */
  --text-2xl: clamp(1.5rem, 1.25rem + 0.75vw, 1.875rem);      /* 24-30px */
  --text-3xl: clamp(1.875rem, 1.5rem + 1vw, 2.25rem);         /* 30-36px */
  --text-4xl: clamp(2.25rem, 1.75rem + 1.5vw, 3rem);          /* 36-48px */
  --text-5xl: clamp(3rem, 2.25rem + 2vw, 4rem);               /* 48-64px */

  /* Line heights */
  --leading-tight: 1.1;
  --leading-normal: 1.5;
  --leading-relaxed: 1.625;

  /* Font weights */
  --weight-normal: 400;
  --weight-medium: 500;
  --weight-semibold: 600;
  --weight-bold: 700;
  --weight-extrabold: 800;
}
```

#### Heading Styles
```css
h1 {
  font-size: var(--text-5xl);
  font-weight: var(--weight-extrabold);
  line-height: var(--leading-tight);
  letter-spacing: -0.02em;
}

h2 {
  font-size: var(--text-3xl);
  font-weight: var(--weight-bold);
  line-height: var(--leading-tight);
}

h3 {
  font-size: var(--text-2xl);
  font-weight: var(--weight-semibold);
  line-height: var(--leading-tight);
}

/* Arabic adjustments */
[dir="rtl"] h1,
[dir="rtl"] h2,
[dir="rtl"] h3 {
  letter-spacing: normal;
  font-family: var(--font-arabic);
}
```

### Spacing

```css
:root {
  --space-0: 0;
  --space-1: 0.25rem;    /* 4px */
  --space-2: 0.5rem;     /* 8px */
  --space-3: 0.75rem;    /* 12px */
  --space-4: 1rem;       /* 16px */
  --space-5: 1.25rem;    /* 20px */
  --space-6: 1.5rem;     /* 24px */
  --space-8: 2rem;       /* 32px */
  --space-10: 2.5rem;    /* 40px */
  --space-12: 3rem;      /* 48px */
  --space-16: 4rem;      /* 64px */
  --space-20: 5rem;      /* 80px */
  --space-24: 6rem;      /* 96px */
}
```

### Border Radius

```css
:root {
  --radius-sm: 0.25rem;  /* 4px */
  --radius-md: 0.5rem;   /* 8px */
  --radius-lg: 0.75rem;  /* 12px */
  --radius-xl: 1rem;     /* 16px */
  --radius-full: 9999px;
}
```

### Shadows

```css
/* Light mode */
--shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
--shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1);
--shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1);
--shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);

/* Dark mode shadows are more subtle */
[data-theme="dark"] {
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.4);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.4);
  --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.5);
}
```

### Transitions & Animations

```css
:root {
  --transition-fast: 150ms ease;
  --transition-base: 200ms ease;
  --transition-slow: 300ms ease;
  --transition-theme: 500ms ease; /* For dark/light mode switch */
}

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

## Component Library

### Atoms

#### Button
| Prop | Values | Default |
|------|--------|---------|
| variant | `primary`, `secondary`, `ghost`, `outline` | `primary` |
| size | `sm`, `md`, `lg` | `md` |
| as | `button`, `a` | `button` |
| disabled | `boolean` | `false` |
| loading | `boolean` | `false` |
| fullWidth | `boolean` | `false` |

```tsx
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'ghost' | 'outline';
  size: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
}
```

**States**: default, hover, active, focus-visible, disabled, loading

#### Link
| Prop | Values | Default |
|------|--------|---------|
| variant | `inline`, `button`, `icon` | `inline` |
| external | `boolean` | `false` |
| underline | `boolean` | `true` (for inline) |

#### Badge / Tag
Used for tech tags on project cards, skill tags.

| Prop | Values | Default |
|------|--------|---------|
| variant | `default`, `primary`, `secondary` | `default` |
| size | `sm`, `md` | `sm` |

#### Icon
- Using lucide-react for consistency
- All icons have `aria-hidden="true"` unless they're the sole content of an interactive element

#### Avatar
- Size: `sm` (32px), `md` (48px), `lg` (96px), `xl` (160px)
- Shape: `circle` (default)
- Fallback: Initials when image not loaded

### Molecules

#### Card
Used for projects and blog posts.

| Slot | Description |
|------|-------------|
| `image` | Thumbnail (16:9 aspect ratio) |
| `badges` | Tech tags or categories |
| `title` | Card title |
| `description` | 1-2 line summary |
| `footer` | Links, date, author |

**Variants**: `default` (elevated), `bordered`, `flat`

**States**: default, hover (subtle lift), focus-visible

#### FormField
| Slot | Description |
|------|-------------|
| `label` | Field label |
| `input` | Input, textarea, or select |
| `helpText` | Helper text below field |
| `error` | Error message |

**States**: default, focused, filled, error, disabled

#### SkillBar
- Animated on scroll into view
- Shows technology name + proficiency level (Beginner / Intermediate / Advanced / Expert)
- Visual bar or dot indicators

#### TimelineItem
- Used in About page experience timeline
- Contains: Date, title, organization, description bullets

### Organisms

#### Header
| Element | Description |
|---------|-------------|
| Logo | Site name/logo, links to Home |
| Nav | Desktop horizontal nav |
| MobileMenu | Hamburger → slide-out navigation |
| ThemeToggle | Dark/Light mode switch |
| LangToggle | AR/EN language switch |

**States**: scrolled (adds shadow), transparent (at top of homepage)

#### Footer
| Element | Description |
|---------|-------------|
| Logo + Tagline | Site identity |
| Quick Links | 4-5 nav items |
| Social Links | GitHub, LinkedIn, Email icons |
| Copyright | © Year + Name |
| BackToTop | Scroll to top button |

#### ProjectGrid
- Responsive grid (1 col mobile, 2 col tablet, 3 col desktop)
- Filter bar at top (horizontal chips)
- Optional: "Load more" pagination or infinite scroll

#### BlogCard
- Image (16:9)
- Category badge
- Title
- Excerpt (2 lines max)
- Date + Read time
- Tags (optional)

### Templates

#### PageLayout
```
+------------------------------------------+
|  Header (sticky)                          |
+------------------------------------------+
|  <main>                                   |
|    {children}                             |
|  </main>                                  |
+------------------------------------------+
|  Footer                                   |
+------------------------------------------+
```

#### BlogLayout
Same as PageLayout + optional sidebar (Table of Contents on desktop).

## Icon System

- **Library**: lucide-react (consistent, tree-shakable, accessible)
- **Size convention**: 20px (sm), 24px (md), 32px (lg)
- **All icons**: `strokeWidth={1.5}` for consistency
- **Decorative icons**: `aria-hidden="true"`
- **Interactive icons**: label via `aria-label`

## Responsive Breakpoints

```css
/* Tailwind defaults */
sm: 640px   /* Mobile landscape */
md: 768px   /* Tablet */
lg: 1024px  /* Desktop */
xl: 1280px  /* Wide desktop */
2xl: 1536px /* Ultra-wide */
```

## Theme Implementation

### CSS Custom Properties Strategy
- All colors as CSS custom properties
- Dark mode via `[data-theme="dark"]` attribute on `<html>`
- Theme toggle updates attribute + persists to localStorage
- System preference via `prefers-color-scheme` media query (initial load)

### Code Implementation
```tsx
// ThemeProvider component
const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  
  useEffect(() => {
    const stored = localStorage.getItem('theme');
    if (stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setTheme('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }, []);
  
  const toggle = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  };
  
  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
};
```

## RTL Implementation

### CSS Logical Properties
Use logical properties wherever possible:
```css
/* ❌ Instead of: */
margin-left: var(--space-4);
padding-right: var(--space-2);

/* ✅ Use: */
margin-inline-start: var(--space-4);
padding-inline-end: var(--space-2);
```

### Dir-Specific Adjustments
```css
[dir="rtl"] {
  /* Flip flex directions where needed */
  --direction: row-reverse;
  
  /* Adjust text alignment */
  text-align: start;
  
  /* Adjust icon rotations */
  .icon-arrow { transform: scaleX(-1); }
}
```

## Usage Guidelines

### Do
- Use semantic HTML (prefer `<button>` over `<div onClick>`)
- Use CSS custom properties, not hard-coded values
- Keep components small and focused (Single Responsibility)
- Use React composition over props for complex variations
- Add `aria-*` attributes for accessibility
- Use Tailwind utility classes for spacing, typography, color

### Don't
- Don't use inline styles (except for dynamic values)
- Don't create new colors for one-off usage
- Don't use magic numbers — use the spacing scale
- Don't forget hover, focus, active, and disabled states
- Don't ignore RTL — test in both directions
- Don't break responsive design — always consider mobile

## File Organization

```
styles/
├── globals.css          # CSS custom properties, reset, base styles
├── theme.css            # Theme tokens (light/dark)
└── utilities.css        # Utility classes

components/
├── atoms/
│   ├── Button.tsx
│   ├── Badge.tsx
│   ├── Icon.tsx
│   ├── Avatar.tsx
│   └── Link.tsx
├── molecules/
│   ├── Card.tsx
│   ├── FormField.tsx
│   ├── SkillBar.tsx
│   └── TimelineItem.tsx
└── organisms/
    ├── Header.tsx
    ├── Footer.tsx
    ├── ProjectGrid.tsx
    ├── BlogCard.tsx
    ├── ContactForm.tsx
    └── ThemeToggle.tsx
```

## Design System Maintenance

- Version the design system alongside the code
- Document component changes in PRs
- Review design system quarterly for consistency
- Add new components as needed, update existing when patterns emerge
- Keep token values consistent; change tokens at root, not in components
