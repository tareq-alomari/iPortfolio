# 06 - Accessibility Report (WCAG 2.2)

## Executive Summary

This document outlines the accessibility strategy for the Tareq Al-Omari portfolio website, targeting **WCAG 2.2 Level AA** compliance as a minimum, with AAA where practical. All recommendations are proactive since this is a greenfield project.

## Standards Reference

| Standard | Version | Target Level | Status |
|----------|---------|--------------|--------|
| WCAG | 2.2 | AA (minimum) | Planned |
| EN 301 549 | European accessibility standard | Harmonized | Informational |
| ADA | Americans with Disabilities Act | Compliant | Informational |
| Section 508 | US federal accessibility | Compliant | Informational |

## WCAG 2.2 Principles Coverage

### 1. Perceivable (Principles 1.1–1.4)

#### 1.1 Text Alternatives
| Requirement | Implementation |
|-------------|---------------|
| All images have alt text | `alt` attribute required on every `<img>`, decorative images use `alt=""` |
| Complex images (diagrams) | Extended description via `aria-describedby` or adjacent text |
| Icons have labels | `aria-label` on icon-only buttons |
| Logo in header | Alt text: "Tareq Al-Omari Logo" |

#### 1.2 Time-based Media
- No video content planned initially
- If adding video: captions, transcripts, audio descriptions required

#### 1.3 Adaptable
| Requirement | Implementation |
|-------------|---------------|
| Info and relationships preserved | Semantic HTML (`<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`) |
| Meaningful sequence | DOM order matches visual order |
| Instructions not dependent on sensory characteristics | No "click the blue button" instructions |

#### 1.4 Distinguishable
| Requirement | Implementation |
|-------------|---------------|
| Color contrast (AA) | 4.5:1 for normal text, 3:1 for large text (18px+ bold / 24px+ regular) |
| Color not sole means of conveying info | Links have underline, error states have icons + text + color |
| Resize text to 200% | No loss of content or functionality |
| Dark mode support | Full dark theme with maintained contrast ratios |

**Color Contrast Checks**:
| Token | Light BG | Text Color | Ratio | Pass (AA) |
|-------|----------|------------|-------|-----------|
| Primary text | #FFFFFF | #0F172A | 19.7:1 | ✅ |
| Secondary text | #FFFFFF | #64748B | 8.3:1 | ✅ |
| Primary links | #FFFFFF | #2563EB | 5.8:1 | ✅ |
| White text on Primary | #2563EB | #FFFFFF | 5.8:1 | ✅ |
| Body on Surface (DM) | #0F172A | #F1F5F9 | 18.5:1 | ✅ |

### 2. Operable (Principles 2.1–2.5)

#### 2.1 Keyboard Accessible
| Requirement | Implementation |
|-------------|---------------|
| All functionality via keyboard | Tab through navigation, forms, project filters |
| No keyboard traps | Focusable elements are all reachable and escapable |
| Visible focus indicator | Custom focus ring: `outline: 2px solid #2563EB; outline-offset: 2px` |

#### 2.2 Enough Time
| Requirement | Implementation |
|-------------|---------------|
| No time limits on content | Static portfolio site, no timed interactions |
| Moving/animating content | `prefers-reduced-motion` media query respected |

#### 2.3 Seizures
- No flashing content
- Animations are subtle and brief
- Auto-playing animations require user initiation

#### 2.4 Navigable
| Requirement | Implementation |
|-------------|---------------|
| Skip to content link | First focusable element on page |
| Descriptive page titles | Unique `<title>` per page |
| Focus order | Logical tab order matching visual layout |
| Link purpose in context | Links describe destination (not "click here") |
| Multiple navigation methods | Main nav + sitemap in footer + breadcrumbs |

#### 2.5 Input Modalities
| Requirement | Implementation |
|-------------|---------------|
| Pointer gestures | All actions available via tap/click |
| Motion actuation | No functionality requires device motion |
| Target size (AA) | All interactive targets ≥ 24x24px |
| Target size (AAA) | All interactive targets ≥ 44x44px (preferred) |

### 3. Understandable (Principles 3.1–3.4)

#### 3.1 Readable
| Requirement | Implementation |
|-------------|---------------|
| Language of page | `<html lang="en">` or `<html lang="ar" dir="rtl">` |
| Language of parts | `lang` attribute on content that differs from page default |
| Unusual words | Glossary or inline explanations for technical terms |
| Abbreviations | `<abbr>` with `title` attribute |

#### 3.2 Predictable
| Requirement | Implementation |
|-------------|---------------|
| Consistent navigation | Same order and labeling across all pages |
| Consistent identification | Same icon/component behaves same way everywhere |
| No context changes on focus | No automatic form submissions or navigations |
| Change on request | Menu, modals, toggles only activate on user action |

#### 3.3 Input Assistance
| Requirement | Implementation |
|-------------|---------------|
| Error identification | Inline form validation with clear error messages |
| Labels/instructions | `<label>` for all form fields, `aria-describedby` for help text |
| Error suggestions | Suggest correct format (e.g., email format) |
| Error prevention (legal/financial) | Not applicable (no transactions) |

### 4. Robust (Principle 4.1)

#### 4.1 Compatible
| Requirement | Implementation |
|-------------|---------------|
| Valid HTML | W3C validation, no parse errors |
| ARIA usage | Use semantic HTML first, ARIA only where needed |
| Status messages | `role="status"` for form submission feedback, `role="alert"` for errors |

## ARIA Implementation Plan

| Component | ARIA Attributes |
|-----------|-----------------|
| Navigation | `role="navigation"`, `aria-label="Main navigation"` |
| Menu toggle | `aria-expanded`, `aria-controls` |
| Skip link | `href="#main-content"`, visible on focus |
| Form fields | `aria-required`, `aria-invalid`, `aria-describedby` |
| Error messages | `role="alert"`, `aria-live="polite"` |
| Loading states | `aria-busy="true"` |
| Project cards | `role="article"` |
| Dark mode toggle | `aria-pressed`, `aria-label="Toggle dark mode"` |
| Language toggle | `aria-label="Switch to Arabic"` |

## Testing Plan

### Automated Testing
| Tool | What It Tests | Frequency |
|------|---------------|-----------|
| axe-core (Deque) | ~57% of WCAG issues | CI pipeline, every PR |
| Lighthouse | Accessibility score (0-100) | CI pipeline, every build |
| WAVE (WebAIM) | Visual overlay of issues | Weekly manual check |
| Pa11y | CLI accessibility testing | CI pipeline |

### Manual Testing
| Test | Frequency | Tester |
|------|-----------|--------|
| Keyboard navigation | Every feature | Developer |
| Screen reader (NVDA, VoiceOver) | Major releases | Developer |
| Zoom to 200% | Every page | Developer |
| Color contrast verification | Every theme change | Developer |
| Mobile screen reader (TalkBack, VoiceOver) | Major releases | Developer |

### Screen Reader Compatibility
| Screen Reader | OS | Browser | Status |
|---------------|----|---------|--------|
| NVDA | Windows | Firefox, Chrome | Test |
| VoiceOver | macOS | Safari | Test |
| VoiceOver | iOS | Safari | Test |
| TalkBack | Android | Chrome | Test |
| JAWS | Windows | Chrome | Test (if available) |

## Accessibility Statement

Include on the website (footer or dedicated page):

> "Tareq Al-Omari is committed to ensuring digital accessibility for people with disabilities. We are continually improving the user experience for everyone and applying the relevant accessibility standards (WCAG 2.2 AA). If you encounter any accessibility barriers, please contact tareq@tareqalomari.dev."

## Priority Issue Prevention

| Issue | Prevention Strategy |
|-------|---------------------|
| Missing alt text | ESLint rule: `jsx-a11y/alt-text` |
| Low contrast | Design tokens enforce contrast ratios |
| No focus indicator | Global CSS: `:focus-visible` styles |
| Missing form labels | ESLint rule: `jsx-a11y/label-has-associated-control` |
| Non-semantic HTML | Code review checklist item |
| Keyboard trap | Test each interactive component |
| ARIA misuse | Use semantic HTML, ARIA only as supplement |

## Recommendations

1. **Accessibility-first development** — Write semantic HTML, then style, then add JS
2. **Include accessibility in definition of done** — Every feature must pass a11y review
3. **Create accessibility checklist** — For each pull request
4. **Test with real users** — If possible, include screen reader users
5. **Document known issues** — If any AAA criteria can't be met, document why
6. **Regular audits** — Quarterly automated + manual audit
