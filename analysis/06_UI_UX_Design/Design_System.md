# نظام التصميم - Design System

> **المرحلة**: 06 - تصميم تجربة المستخدم وواجهات الاستخدام (UI/UX Design)
> **التاريخ**: 2026-07-03
> **النسخة**: 1.0

---

## 1. الألوان (Colors Palette)

### الألوان الأساسية

```mermaid
quadrantChart
  title لوحة الألوان الأساسية
  x-axis منخفض التباين --> عالي التباين
  y-axis بارد --> دافئ
  quadrant-1 الألوان المحايدة
  quadrant-2 الألوان الأساسية
  quadrant-3 ألوان الخلفية
  quadrant-4 ألوان التأكيد
  Primary: [0.75, 0.7]
  Secondary: [0.3, 0.8]
  Dark: [0.9, 0.2]
  Accent: [0.4, 0.9]
  Neutral: [0.6, 0.3]
```

| الاسم | القيمة HEX | الاستخدام | التباين |
|-------|-----------|-----------|---------|
| **Primary** | `#2563EB` (blue-600) | الأزرار، الروابط، العناوين الرئيسية | عالي |
| **Primary Light** | `#3B82F6` (blue-500) | حالات التحويم (Hover) | عالي |
| **Primary Dark** | `#1D4ED8` (blue-700) | النقر (Active/Pressed) | عالي جدًا |
| **Secondary** | `#10B981` (emerald-500) | أزرار ثانوية، شارات، نجاح | عالي |
| **Secondary Light** | `#34D399` (emerald-400) | تحويم ثانوي | عالي |
| **Dark** | `#0F172A` (slate-900) | النصوص الأساسية، الخلفيات الداكنة | عالي جدًا |
| **Dark Medium** | `#1E293B` (slate-800) | بطاقات داكنة، أقسام | عالي |
| **Background** | `#F8FAFC` (slate-50) | خلفية الصفحة | منخفض |
| **Card BG** | `#FFFFFF` | بطاقات المحتوى | منخفض |
| **Border** | `#E2E8F0` (slate-200) | الحدود والفواصل | متوسط |
| **Text Primary** | `#0F172A` | النص الرئيسي | عالي جدًا |
| **Text Secondary** | `#475569` (slate-600) | النص الثانوي | متوسط |
| **Text Muted** | `#94A3B8` (slate-400) | نصوص مساعدة، عناوين فرعية | منخفض |
| **Error** | `#EF4444` (red-500) | أخطاء، تنبيهات | عالي |
| **Warning** | `#F59E0B` (amber-500) | تحذيرات | عالي |
| **Success** | `#10B981` | نجاح، تأكيد | عالي |
| **Info** | `#3B82F6` | معلومات | عالي |

---

## 2. الخطوط (Typography)

### الإنجليزية (English)

| العنصر | نوع الخط | الوزن | الحجم | ارتفاع السطر |
|--------|---------|-------|-------|-------------|
| H1 | `Inter` | Bold (700) | 3rem (48px) | 1.2 |
| H2 | `Inter` | SemiBold (600) | 2.25rem (36px) | 1.25 |
| H3 | `Inter` | SemiBold (600) | 1.5rem (24px) | 1.3 |
| H4 | `Inter` | Medium (500) | 1.25rem (20px) | 1.35 |
| Body | `Inter` | Regular (400) | 1rem (16px) | 1.6 |
| Small | `Inter` | Regular (400) | 0.875rem (14px) | 1.5 |
| Caption | `Inter` | Medium (500) | 0.75rem (12px) | 1.4 |
| Code | `JetBrains Mono` | Regular (400) | 0.875rem (14px) | 1.5 |

### العربية (Arabic)

| العنصر | نوع الخط | الوزن | الحجم | ارتفاع السطر |
|--------|---------|-------|-------|-------------|
| H1 | `Tajawal` | Bold (700) | 3rem (48px) | 1.3 |
| H2 | `Tajawal` | Bold (700) | 2.25rem (36px) | 1.35 |
| H3 | `Cairo` | SemiBold (600) | 1.5rem (24px) | 1.4 |
| H4 | `Cairo` | Medium (500) | 1.25rem (20px) | 1.45 |
| Body | `Cairo` | Regular (400) | 1rem (16px) | 1.7 |
| Small | `Cairo` | Regular (400) | 0.875rem (14px) | 1.6 |
| Caption | `Tajawal` | Medium (500) | 0.75rem (12px) | 1.5 |

```css
/* @font-face example */
@font-face {
  font-family: 'Tajawal';
  src: url('/fonts/Tajawal-Regular.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

:root {
  --font-english: 'Inter', system-ui, -apple-system, sans-serif;
  --font-arabic: 'Tajawal', 'Cairo', system-ui, sans-serif;
}
```

---

## 3. المسافات (Spacing System)

| القيمة | البكسل | الاستخدام |
|--------|--------|-----------|
| `1` | 4px | أصغر فجوة |
| `2` | 8px | بين العناصر المتجاورة |
| `3` | 12px | تباعد داخلي صغير |
| `4` | 16px | تباعد افتراضي |
| `5` | 20px | تباعد متوسط |
| `6` | 24px | بين الأقسام الصغيرة |
| `8` | 32px | بين البطاقات |
| `10` | 40px | بين الأقسام |
| `12` | 48px | فواصل رئيسية |
| `16` | 64px | بين الصفحات الكبيرة |
| `20` | 80px | هوامش الصفحة |
| `24` | 96px | فواصل كبيرة جدًا |

```mermaid
graph LR
    subgraph "نظام المسافات (4px Base)"
        A["1 = 4px"] --> B["2 = 8px"]
        B --> C["3 = 12px"]
        C --> D["4 = 16px"]
        D --> E["6 = 24px"]
        E --> F["8 = 32px"]
        F --> G["12 = 48px"]
        G --> H["16 = 64px"]
    end
```

---

## 4. المكونات العشرة الأساسية (10 Core Components)

### 4.1 الزر (Button)

```mermaid
flowchart LR
    subgraph "حالات الزر"
        A["🟦 افتراضي<br/>bg-primary<br/>text-white"] --> B["🟦 تحويم<br/>bg-primary-dark<br/>shadow-md"]
        B --> C["🟦 نقر<br/>bg-primary-darker<br/>scale-95"]
        C --> D["🚫 معطل<br/>opacity-50<br/>cursor-not-allowed"]
        C --> E["⏳ تحميل<br/>spinner + text"]
    end
```

```css
.btn {
  @apply inline-flex items-center justify-center rounded-lg px-6 py-3 
         font-semibold text-base transition-all duration-200 ease-in-out
         focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2;
}
.btn-primary {
  @apply bg-primary text-white hover:bg-primary-dark active:scale-95 
         disabled:opacity-50 disabled:cursor-not-allowed;
}
.btn-secondary {
  @apply bg-secondary text-white hover:bg-secondary-light;
}
.btn-ghost {
  @apply bg-transparent text-primary hover:bg-slate-100;
}
```

### 4.2 البطاقة (Card)

| الخاصية | القيمة |
|---------|--------|
| الخلفية | white / dark-mobile |
| الزوايا | 12px (rounded-xl) |
| الظل | shadow-sm → hover: shadow-md |
| الحدود | border border-slate-200 |
| التباعد | p-6 (24px داخليًا) |
| الانتقال | 200ms ease |

### 4.3 حقل الإدخال (Input)

```mermaid
flowchart TD
    subgraph "حالات حقل الإدخال"
        A["📝 افتراضي<br/>border-slate-200"] --> B["📝 تركيز<br/>border-primary<br/>ring-2 ring-primary/20"]
        B --> C["❌ خطأ<br/>border-error<br/>text-error"]
        B --> D["✅ صحيح<br/>border-success<br/>text-success"]
        A --> E["🔒 معطل<br/>bg-slate-100<br/>opacity-60"]
    end
```

| المساحة (RTL) | يسار | يمين |
|--------------|------|------|
| padding-right | 16px | 16px |
| padding-left | 16px | 16px |
| icon-left | margin-right | margin-left |

### 4.4 القائمة المنسدلة (Select)

```css
.select {
  @apply w-full rounded-lg border border-slate-200 bg-white px-4 py-3 
         text-right text-base appearance-none transition-all duration-200
         focus:border-primary focus:ring-2 focus:ring-primary/20;
  background-image: url("data:image/svg+xml,...chevron-down...");
  background-position: left 16px center; /* RTL: left instead of right */
}
```

### 4.5 النافذة المنبثقة (Modal)

```css
.modal-overlay {
  @apply fixed inset-0 z-50 flex items-center justify-center 
         bg-black/50 backdrop-blur-sm;
}
.modal-content {
  @apply relative w-full max-w-lg rounded-2xl bg-white p-8 shadow-2xl 
         mx-4 rtl:text-right;
}
```

### 4.6 الإشعار (Toast)

| النوع | الأيقونة | لون الخلفية | المدة |
|-------|---------|-------------|-------|
| نجاح | ✅ | `bg-success` | 3s |
| خطأ | ❌ | `bg-error` | 5s |
| تحذير | ⚠️ | `bg-warning` | 4s |
| معلومات | ℹ️ | `bg-info` | 3s |

### 4.7 الشارة (Badge)

```css
.badge {
  @apply inline-flex items-center rounded-full px-3 py-1 text-xs font-medium;
}
.badge-primary {
  @apply bg-primary/10 text-primary;
}
.badge-secondary {
  @apply bg-secondary/10 text-secondary;
}
```

### 4.8 الصورة الرمزية (Avatar)

| الحجم | البكسل | الاستخدام |
|-------|--------|-----------|
| sm | 32px | تعليقات |
| md | 48px | بطاقات |
| lg | 64px | صفحة عنّي |
| xl | 96px | Hero section |

### 4.9 شريط التنقل (Navigation)

**موبايل (أسفل):**
```
┌──────────────────────────────────┐
│  🏠  │  📂  │  ✍️  │  👤  │  ✉️  │
│  الرئيسية │ المشاريع │ مدونة │ عنّي │ اتصل  │
└──────────────────────────────────┘
```

**ديسكتوب (أعلى):**
```
┌──────────────────────────────────────────────────────┐
│  [Logo]  │  المشاريع  │  المدونة  │  المهارات  │  عنّي  │  اتصل  │
│          │  [🔍 بحث]  │  [🌐 AR/EN]  │  [📄 CV]  │
└──────────────────────────────────────────────────────┘
```

### 4.10 الهيكل العظمي (Skeleton)

```css
.skeleton {
  @apply animate-pulse rounded-lg bg-slate-200;
}
.skeleton-text {
  @apply h-4 w-full mb-2;
}
.skeleton-circle {
  @apply h-12 w-12 rounded-full;
}
```

---

## 5. قواعد RTL (Right-to-Left Rules)

```css
/* المبادئ الأساسية */
[dir="rtl"] {
  --space-start: margin-right;
  --space-end: margin-left;
  --padding-start: padding-right;
  --padding-end: padding-left;
  text-align: right;
}

/* عكس المسافات */
.media-card {
  margin-right: 0;        /* LTR: margin-left: 16px */
  margin-left: 16px;      /* RTL يصبح */
}
[dir="rtl"] .media-card {
  margin-right: 16px;
  margin-left: 0;
}

/* الحفاظ على اتجاه الأيقونات */
.icon-arrow {
  transform: rotate(0deg);  /* RTL: لا نعكس الأيقونات */
}
.icon-chevron {
  transform: rotate(0deg);  /* الأسهم تبقى كما هي */
}

/* Flexbox مع RTL */
.flex-row {
  flex-direction: row;    /* LTR */
}
[dir="rtl"] .flex-row {
  flex-direction: row-reverse;
}

/* القوائم المنسدلة */
[dir="rtl"] .dropdown-menu {
  left: auto;
  right: 0;
}
```

### قائمة التحقق من RTL

- [ ] عكس `margin-left` ↔ `margin-right`
- [ ] عكس `padding-left` ↔ `padding-right`
- [ ] عكس `text-align`
- [ ] عكس `flex-direction` في القوائم
- [ ] عكس `border-radius` (يمين ↔ يسار)
- [ ] الحفاظ على اتجاه SVG/icons
- [ ] عكس `transform-origin`
- [ ] عكس `float`
- [ ] عكس `translateX` / `translate`
- [ ] اختبار مع شاشات 360px

---

## 6. الوضع الداكن (Dark Mode - اختياري مستقبلًا)

```css
:root {
  --bg-primary: #F8FAFC;
  --text-primary: #0F172A;
  --card-bg: #FFFFFF;
  --border: #E2E8F0;
}

[data-theme="dark"] {
  --bg-primary: #0F172A;
  --text-primary: #F1F5F9;
  --card-bg: #1E293B;
  --border: #334155;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg-primary: #0F172A;
    --text-primary: #F1F5F9;
    --card-bg: #1E293B;
    --border: #334155;
  }
}
```

---

## 7. الحركة والانتقالات (Motion & Transitions)

| الخاصية | المدة | المنحنى (Easing) | الاستخدام |
|---------|-------|-----------------|-----------|
| التحويم | 200ms | `ease-in-out` | أزرار، روابط، بطاقات |
| الظهور | 300ms | `ease-out` | Modal, Toast |
| الاختفاء | 200ms | `ease-in` | Modal, Toast |
| Scroll | 500ms | `ease-in-out` | Smooth Scroll |
| Skeleton | 1.5s | `ease-in-out` | Pulse animation |

```css
/* مثال على رسوم متحركة محسّنة */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in-up {
  animation: fadeInUp 300ms ease-out both;
}
```

### حالات التحويم (Hover States)

```mermaid
stateDiagram-v2
    [*] --> افتراضي
    افتراضي --> تحويم: mouseenter
    تحويم --> افتراضي: mouseleave
    تحويم --> نقر: mousedown
    نقر --> تحويم: mouseup
    افتراضي --> تركيز: focus
    تركيز --> افتراضي: blur
    افتراضي --> معطل: disabled
    معطل --> افتراضي: enabled
```
