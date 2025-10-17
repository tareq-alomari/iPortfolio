# استراتيجية الموبايل أولاً - Mobile-First Strategy

> **المرحلة**: 06 - تصميم تجربة المستخدم وواجهات الاستخدام (UI/UX Design)
> **التاريخ**: 2026-07-03
> **النسخة**: 1.0

---

## 1. نقاط التوقف (Responsive Breakpoints)

```mermaid
graph LR
    subgraph "نقاط التوقف (Mobile-First)"
        A["📱 موبايل صغير<br/>360px+<br/>100%"] --> B["📱 موبايل كبير<br/>640px+<br/>100%"]
        B --> C["📟 تابلت<br/>768px+<br/>2 أعمدة"]
        C --> D["💻 ديسكتوب<br/>1024px+<br/>3 أعمدة"]
        D --> E["🖥️ شاشة عريضة<br/>1280px+<br/>3-4 أعمدة"]
    end
```

| نقطة التوقف | الاسم | العرض | الأعمدة | الجمهور المستهدف |
|-------------|-------|-------|---------|-----------------|
| `360px` | `xs` | موبايل صغير | 1 | 25% من المستخدمين (الهواتف القديمة) |
| `640px` | `sm` | موبايل كبير | 1-2 | 45% من المستخدمين (الهواتف الحديثة) |
| `768px` | `md` | تابلت | 2 | 15% من المستخدمين |
| `1024px` | `lg` | ديسكتوب | 3 | 10% من المستخدمين |
| `1280px` | `xl` | شاشة عريضة | 3-4 | 5% من المستخدمين |

### فلسفة Mobile-First مع Tailwind CSS v4

```css
/* Mobile First: الافتراضي للموبايل، ثم نضيف للشاشات الأكبر */
.skills-grid {
  display: grid;
  grid-template-columns: 1fr;             /* موبايل: عمود واحد */
  gap: 1rem;
}

@screen sm (640px) {
  .skills-grid {
    grid-template-columns: repeat(2, 1fr); /* تابلت: عمودين */
  }
}

@screen lg (1024px) {
  .skills-grid {
    grid-template-columns: repeat(3, 1fr); /* ديسكتوب: 3 أعمدة */
  }
}

@screen xl (1280px) {
  .skills-grid {
    grid-template-columns: repeat(4, 1fr); /* شاشة عريضة: 4 أعمدة */
  }
}
```

**مبدأ العمل:**
1. ابدأ بتصميم الشاشة الأصغر (360px)
2. أضف نقاط التوقف تصاعديًا (sm → md → lg → xl)
3. لا تستخدم `max-width` أبدًا - فقط `min-width`

### مثال: بطاقة المشروع (Mobile-First)

```mermaid
flowchart TD
    subgraph "360px - موبايل"
        A1["┌─────────────────┐<br/>│ 🖼️ صورة بعرض كامل │<br/>├─────────────────┤<br/>│ العنوان            │<br/>│ الوصف المختصر     │<br/>│ [React] [TS]      │<br/>└─────────────────┘"]
    end
    subgraph "640px - موبايل كبير"
        A2["┌────────────────────┐<br/>│ 🖼️ صورة | العنوان │<br/>│        | الوصف     │<br/>│        | [React]   │<br/>└────────────────────┘"]
    end
    subgraph "1024px - ديسكتوب"
        A3["┌──────────────────────────┐<br/>│ 🖼️ صورة | العنوان     │<br/>│         | الوصف الطويل │<br/>│         | التقنيات     │<br/>│         | [رابط]       │<br/>└──────────────────────────┘"]
    end
    A1 --> A2 --> A3
```

---

## 2. أهداف اللمس (Touch Targets)

| العنصر | الحد الأدنى | الموصى به | ملاحظات |
|--------|------------|-----------|---------|
| الأزرار | 44px × 44px | 48px × 48px | WCAG 2.2 |
| الروابط | 44px × 44px | 48px × 48px | تباعد 8px بينها |
| حقول الإدخال | 44px ارتفاع | 48px ارتفاع | عرض 100% |
| أيقونات | 44px × 44px | 48px × 48px | مع padding |
| القوائم المنسدلة | 44px | 48px | عناصر القائمة |
| زر الإغلاق (Modal) | 44px × 44px | 48px × 48px | الزاوية العليا |

```css
/* touch-target */
.touch-target {
  min-width: 48px;
  min-height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* المسافة بين عناصر القائمة في الموبايل */
.nav-item {
  padding: 12px 16px;    /* 12+12 = 24px ارتفاع كافٍ */
  min-height: 48px;
  touch-action: manipulation;
}

/* إزالة تأخير النقر على iOS */
* {
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}
```

### اختبار أهداف اللمس

```mermaid
graph TD
    Start["🔍 بدء الاختبار"] --> Check["📏 قياس أهداف اللمس"]
    Check --> Cond1{"هل الهدف ≥ 48px؟"}
    Cond1 -->|نعم| Pass["✅ اجتاز"]
    Cond1 -->|لا| Fix["🔧 زيادة الحجم + padding"]
    Fix --> Check
    Pass --> Cond2{"هل التباعد ≥ 8px؟"}
    Cond2 -->|نعم| Done["✅ مكتمل"]
    Cond2 -->|لا| Space["🔧 إضافة margin/padding"]
    Space --> Cond2
```

---

## 3. دعم PWA (تطبيق الويب التدريجي - مستقبلًا)

### حزمة التثبيت (Manifest)

```json
{
  "name": "Tareq Al-Omari - Portfolio",
  "short_name": "Tareq Dev",
  "description": "المحفظة الشخصية للمطور تارة العُمري",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#F8FAFC",
  "theme_color": "#2563EB",
  "dir": "rtl",
  "lang": "ar",
  "icons": [
    { "src": "/icons/icon-192x192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512x512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icons/icon-192x192-maskable.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable" }
  ]
}
```

### خدمة العامل (Service Worker - خطة مستقبلية)

```javascript
// service-worker.js (خطة للتطبيق المستقبلي)
const CACHE_NAME = 'tareq-portfolio-v1';
const STATIC_ASSETS = [
  '/',
  '/fonts/Inter.woff2',
  '/fonts/Tajawal.woff2',
  '/fonts/Cairo.woff2',
  '/icons/icon-192x192.png',
];

// استراتيجية التخزين المؤقت
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
});

self.addEventListener('fetch', (event) => {
  // Cache-First للملفات الثابتة
  // Network-First للمحتوى الديناميكي
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});
```

### خطة الترقية إلى PWA

| المرحلة | الميزة | الأولوية |
|---------|--------|----------|
| 🚀 المرحلة 1 | Manifest + icons | عالية |
| 📦 المرحلة 2 | Service worker للتخزين المؤقت | عالية |
| 🔄 المرحلة 3 | استراتيجيات Offline | متوسطة |
| 🔔 المرحلة 4 | Push notifications | منخفضة |
| 📱 المرحلة 5 | App Shell Architecture | منخفضة |

---

## 4. أداء شبكات الجيل الثالث (3G Performance)

### أهداف حجم الحزمة (Bundle Size Targets)

| المورد | الحجم الحالي (مستهدف) | الحالة |
|--------|----------------------|--------|
| JavaScript (الكل) | < 200KB (180KB) | ✅ |
| CSS (مع Tailwind) | < 50KB (35KB) | ✅ |
| الخطوط (WOFF2) | < 100KB | 🟡 |
| الصور (WebP) | < 100KB لكل صورة | ✅ |
| إجمالي الصفحة | < 500KB | ✅ |
| First Paint | < 1.5s | ✅ |
| Largest Content | < 2.5s | ✅ |
| Time to Interactive | < 3.5s | 🟡 |

### إستراتيجيات الأداء

```mermaid
flowchart TD
    subgraph "تحسين أداء 3G"
        A["📦 تصغير JS/CSS"] --> B["🖼️ تحويل الصور إلى WebP/AVIF"]
        B --> C["🔤 تحميل الخطوط بـ font-display: swap"]
        C --> D["🧩 Split chunks (code splitting)"]
        D --> E["⚡ Next.js Image Optimization"]
        E --> F["🗄️ تخزين مؤقت (CDN + Cache)"]
    end
```

#### التحميل الكسول (Lazy Loading)

```tsx
// استراتيجية التحميل الكسول للمشاريع
const ProjectsGrid = () => {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref}>
      {visible ? <ProjectList /> : <SkeletonGrid />}
    </div>
  );
};
```

#### تحسين الصور مع Next.js

```tsx
import Image from 'next/image';

// استخدام Image component مع priority للـ LCP
<Image
  src="/hero-image.webp"
  alt="تارة العُمري"
  width={400}
  height={400}
  priority              // للصورة الأولى فقط
  loading="lazy"         // لبقية الصور
  sizes="(max-width: 640px) 100vw,
         (max-width: 1024px) 50vw,
         33vw"
  quality={85}
/>
```

### قائمة تحقق أداء 3G

- [ ] تصغير JS/CSS (بنيويًا مع Next.js)
- [ ] تحويل جميع الصور إلى WebP (مع fallback PNG)
- [ ] `font-display: swap` لجميع الخطوط
- [ ] تقسيم الشيفرة: كل صفحة تحمل JS الخاص بها فقط
- [ ] `next/dynamic` للمكونات الثقيلة
- [ ] تخزين الصور في CDN
- [ ] استخدام SVG للأيقونات (بدلاً من PNG)
- [ ] إضافة `width` و `height` للصور (منع Layout Shift)
- [ ] استخدام `preload` للخطوط الحرجة
- [ ] تقليل عدد طلبات HTTP (bundling)

---

## 5. RTL على الموبايل (العربية)

### مبادئ RTL للموبايل

```css
/* المبادئ الأساسية لـ RTL على الشاشات الصغيرة */
[dir="rtl"] {
  /* عند 360px: لا تستخدم float أو absolute positioning */
  .container {
    display: flex;
    flex-direction: column;  /* دائمًا عمودي على الموبايل */
    align-items: stretch;
  }

  /* القوائم: من اليمين لليسار */
  .nav-list {
    display: flex;
    flex-direction: column;  /* عموديًا في الموبايل */
  }

  /* الحقول: النص يبدأ من اليمين */
  input, textarea, select {
    text-align: right;
    direction: rtl;
  }
}
```

### شروط RTL للموبايل

```mermaid
flowchart TD
    Start["📐 تصميم RTL"] --> Cond{"العرض < 640px؟"}
    Cond -->|نعم| Vertical["📏 ترتيب عمودي<br/>لا scroll أفقي"]
    Cond -->|لا| Grid["📐 Grid 2-3 أعمدة"]
    Vertical --> CheckScroll{"هل هناك<br/>scroll أفقي؟"}
    CheckScroll -->|نعم| FixScroll["🔧 overflow-x: hidden<br/>إعادة تنسيق العناصر"]
    FixScroll --> CheckScroll
    CheckScroll -->|لا| DoneRTL["✅ RTL صحيح"]
```

### اختبار الموبايل RTL

| الاختبار | النتيجة المتوقعة | طريقة الاختبار |
|----------|------------------|----------------|
| النصوص | تبدأ من اليمين | فحص بصري |
| القوائم | أيقونة ← نص ← سهم | فحص بصري |
| الأزرار | أيقونة ← نص | فحص بصري |
| حقول الإدخال | المؤشر يبدأ من اليمين | اختبار كتابة |
| البطاقات | صورة ← نص | فحص بصري |
| التمرير | لا يوجد أفقي | أدوات المطور |
| حشوة (padding) | right > left | CSS inspector |
| الأيقونات | لا تنعكس | فحص بصري |

### معالجة المشاكل الشائعة على الموبايل RTL

```css
/* 1. منع التمرير الأفقي */
html, body {
  overflow-x: hidden;
  max-width: 100vw;
}

/* 2. Fix للعناصر العائمة (float) */
[dir="rtl"] .float-element {
  float: right;
}

@media (max-width: 640px) {
  [dir="rtl"] .float-element {
    float: none;  /* لا نستخدم float على الموبايل */
  }
}

/* 3. Flexbox في RTL */
[dir="rtl"] .flex-row {
  flex-direction: row-reverse;
}

@media (max-width: 640px) {
  [dir="rtl"] .flex-row {
    flex-direction: column;  /* دائمًا عمودي على الموبايل بغض النظر عن RTL */
  }
}

/* 4. حشو أيقونات السهم */
[dir="rtl"] .icon-chevron-right {
  /* لا نعكس الأيقونة */
  transform: none;
}

/* 5. القوائم المنسدلة */
[dir="rtl"] .dropdown-content {
  left: auto;
  right: 0;
}

@media (max-width: 640px) {
  [dir="rtl"] .dropdown-content {
    left: 0;       /* على الموبايل: من الحافة للحافة */
    right: 0;
  }
}
```

---

## 6. مصفوفة التوافق عبر الأجهزة

| العنصر | 360px (موبايل) | 640px (كبير) | 768px (تابلت) | 1024px (ديسكتوب) | 1280px (واسع) |
|--------|---------------|--------------|---------------|------------------|---------------|
| التنقل | سفلي (Bottom Nav) | سفلي | علوي | علوي | علوي |
| Hero | عمودي | عمودي | أفقي | أفقي مع مساحة | أفقي مع مساحة |
| المشاريع | عمود واحد | عمودان | عمودان | 3 أعمدة | 3 أعمدة |
| المدونة | عمود واحد | عمود واحد | عمود + شريط | عمود + شريط | عمود + شريط |
| المهارات | عمود واحد | عمودان | 3 أعمدة | 3 أعمدة | 4 أعمدة |
| الاتصال | كامل العرض | كامل العرض | منتصف الشاشة | منتصف | منتصف |
| الصور | عرض كامل | عرض كامل | 50% | 33% | 33% |
| الخطوط | 16px أساسي | 16px | 18px | 18px | 20px |
| الهوامش | 16px | 24px | 32px | 40px | 48px |
| لوحة التحكم | قائمة جانبية مخفية | قائمة جانبية مخفية | قائمة جانبية مصغرة | قائمة جانبية ظاهرة | قائمة جانبية ظاهرة |

---

## 7. خطة الاختبار على الأجهزة (Device Testing Matrix)

```mermaid
graph TD
    subgraph "اختبار الأجهزة"
        iPhone["📱 iPhone SE (360px)<br/>Safari + Chrome"]
        Android["📱 Galaxy S22 (360px)<br/>Chrome + Samsung Internet"]
        iPad["📟 iPad Mini (768px)<br/>Safari"]
        Laptop["💻 MacBook 13 (1280px)<br/>Chrome + Safari"]
        Desktop["🖥️ 24 External (1920px)<br/>Chrome + Firefox"]
    end

    subgraph "نقاط الاختبار"
        RTL["📐 RTL Layout"]
        Touch["👆 Touch Targets"]
        Speed["⚡ 3G Simulation"]
        PWA["📦 Manifest + SW"]
    end

    iPhone --> RTL
    iPhone --> Touch
    iPhone --> Speed
    Android --> RTL
    Android --> Touch
    iPad --> RTL
    iPad --> Touch
    Laptop --> RTL
    Desktop --> RTL
```

---

## 8. توصيات نهائية

1. **ابدأ دائمًا بـ 360px** - كل التصميم يبدأ من الشاشة الأصغر
2. **اختبر RTL أولاً على الموبايل** - لأن المستخدمين العرب 70%+ يستخدمون الموبايل
3. **استخدم DevTools "3G Slow"** - لاختبار تجربة المستخدمين ذوي الاتصال الضعيف
4. **تجنب الـ horizontal scroll** - بإستخدام `overflow-x: hidden` ومراجعة التصميم
5. **قياس Performance بـ Lighthouse** - الهدف: 90+ في الأداء على الموبايل
6. **اختبار اللمس** - تأكد أن كل العناصر قابلة للنقر بالإصبع
