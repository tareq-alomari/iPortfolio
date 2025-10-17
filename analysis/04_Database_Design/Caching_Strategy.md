# تحليل قاعدة البيانات — استراتيجية التخزين المؤقت (Caching)

> **المرحلة**: 4 — تصميم قاعدة البيانات  
> **المشروع**: Tareq Al-Omari Portfolio  
> **التاريخ**: يوليو 2026  
> **المنصة**: Vercel (Edge Network) + Next.js 14+ App Router  

---

## 1. نظرة عامة على طبقات التخزين المؤقت

```mermaid
graph TB
    subgraph "المستخدم (Browser)"
        A1[Cache HTTP: Cache-Control]
        A2[localStorage: theme, locale]
        A3[SWR/stale-while-revalidate]
    end

    subgraph "CDN (Vercel Edge)"
        B1[Vercel Edge Network]
        B2[Next.js ISR Cache]
        B3[Static Assets Cache]
    end

    subgraph "التطبيق (Next.js)"
        C1[React Server Components]
        C2[In-memory Map: settings, skills]
        C3[API Route Cache]
    end

    subgraph "قاعدة البيانات (PostgreSQL)"
        D1[Supabase / PostgreSQL]
    end

    A1 --> B1
    A2 --> C2
    A3 --> B2
    B1 --> C1
    B2 --> C1
    C1 --> C2
    C2 --> D1
    C3 --> D1

    style A1 fill:#4CAF50,color:#fff
    style B1 fill:#2196F3,color:#fff
    style C2 fill:#FF9800,color:#fff
    style D1 fill:#f44336,color:#fff
```

---

## 2. تخزين مؤقت على مستوى التطبيق (Application-Level)

### 2.1. الإعدادات والمهارات — بيانات نادرة التغيير

**المبرر**: `settings` و `skills` تتغير نادرًا (مرات قليلة في السنة).  
استعلامها في كل طلب يهدر موارد قاعدة البيانات.

**الاستراتيجية**: Cache in-memory داخل Next.js مع فترة صلاحية ممتدة.

```typescript
// lib/cache/app-cache.ts
interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

class AppCache {
  private static store = new Map<string, CacheEntry<unknown>>();
  private static defaultTTL = 1000 * 60 * 60; // 1 hour

  static get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.data as T;
  }

  static set<T>(key: string, data: T, ttl = this.defaultTTL): void {
    this.store.set(key, { data, expiresAt: Date.now() + ttl });
  }

  static invalidate(key: string): void {
    this.store.delete(key);
  }

  static invalidateAll(): void {
    this.store.clear();
  }
}

export { AppCache };
```

**استخدام الإعدادات:**
```typescript
// lib/services/settings-service.ts
import { AppCache } from '@/lib/cache/app-cache';
import { db } from '@/lib/db';

const CACHE_KEY = 'settings:global';

export async function getSiteSettings() {
  const cached = AppCache.get(CACHE_KEY);
  if (cached) return cached;

  const settings = await db.settings.findFirst();
  AppCache.set(CACHE_KEY, settings, 1000 * 60 * 60 * 24); // 24h TTL

  return settings;
}
```

### 2.2. الفرق بين TTLs حسب نوع البيانات

| نوع البيانات | TTL | مبرر |
|-------------|-----|------|
| `settings` | 24 ساعة | تتغير يدويًا عبر لوحة الإدارة فقط |
| `skills` | 6 ساعات | تتغير مع إضافة مهارات جديدة |
| `projects:list` | ساعة واحدة | تحتاج توازن بين الحداثة والأداء |
| `blog:list` | 30 دقيقة | قائمة المقالات قد تتغير أسبوعيًا |
| `blog:detail` | ساعة واحدة | المحتوى المنشور نادر التغيير |
| `messages:count` | 5 دقائق | عداد الرسائل غير المقروءة |

### 2.3. آلية الإبطال اليدوي (Manual Invalidation)

```typescript
// app/api/admin/revalidate/route.ts
import { revalidateTag } from 'next/cache';
import { AppCache } from '@/lib/cache/app-cache';

export async function POST(request: Request) {
  const body = await request.json();
  const { type, id } = body; // type: 'project' | 'blog' | 'settings' | 'skills'

  // إبطال ISR cache (Next.js)
  revalidateTag(type);

  // إبطال App Cache
  AppCache.invalidateAll();

  return Response.json({ revalidated: true, type, id });
}
```

---

## 3. Next.js ISR (Incremental Static Regeneration)

```mermaid
sequenceDiagram
    participant Z as زائر
    participant V as Vercel Edge
    participant N as Next.js Server
    participant DB as PostgreSQL

    Z->>V: طلب /projects/1
    V->>N: استعلام

    alt الصفحة في Cache
        N-->>V: رد من ISR Cache
        V-->>Z: HTML جاهز
    else غير موجودة أو منتهية
        N->>DB: استعلام البيانات
        DB-->>N: بيانات المشروع
        N->>N: توليد HTML (SSR)
        N-->>V: تخزين في ISR Cache (revalidate: 3600)
        V-->>Z: HTML + Cache-Control
    end
```

### 3.1. تنفيذ ISR للصفحات

```typescript
// app/projects/[slug]/page.tsx
interface Props {
  params: { slug: string };
}

export const revalidate = 3600; // إعادة توليد كل ساعة

export async function generateStaticParams() {
  const projects = await db.projects.findMany({
    where: { status: 'published' },
    select: { slug_en: true },
  });
  return projects.map((p) => ({ slug: p.slug_en }));
}

export default async function ProjectPage({ params }: Props) {
  const project = await db.projects.findUnique({
    where: { slug_en: params.slug },
    include: { images: true },
  });

  return <ProjectView project={project} />;
}
```

### 3.2. قيم `revalidate` المقترحة

| المسار | إستراتيجية | `revalidate` | Cache-Control |
|--------|-----------|-------------|---------------|
| `/` (الصفحة الرئيسية) | ISR | 3600 (1 ساعة) | `public, s-maxage=3600` |
| `/projects` | ISR | 3600 | `public, s-maxage=3600` |
| `/projects/[slug]` | ISR | 3600 | `public, s-maxage=3600, stale-while-revalidate=86400` |
| `/blog` | ISR | 3600 | `public, s-maxage=3600` |
| `/blog/[slug]` | ISR | 3600 | `public, s-maxage=3600, stale-while-revalidate=86400` |
| `/api/messages` | SSR (بدون Cache) | — | `private, no-cache` |
| `/api/admin/*` | SSR | — | `private, no-store` |

### 3.3. On-Demand Revalidation (إبطال عند الطلب)

```typescript
// app/admin/projects/[id]/page.tsx (بعد تعديل المشروع)
'use client';

import { useRouter } from 'next/navigation';

export function ProjectForm({ projectId }: { projectId: string }) {
  const router = useRouter();

  async function handleSave() {
    // حفظ البيانات...
    await saveProject();

    // إبطال ISR Cache
    await fetch('/api/admin/revalidate', {
      method: 'POST',
      body: JSON.stringify({
        type: 'project',
        id: projectId,
      }),
    });

    router.refresh(); // تحديث الصفحة الحالية
  }

  return (
    <form onSubmit={handleSave}>
      {/* حقول النموذج */}
    </form>
  );
}
```

---

## 4. التخزين المؤقت في المتصفح (Browser Caching)

### 4.1. Cache-Control للأصول الثابتة

```typescript
// next.config.ts
import type { NextConfig } from 'next';

const config: NextConfig = {
  async headers() {
    return [
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/fonts/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/favicon.ico',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400',
          },
        ],
      },
      {
        source: '/(.*).(js|css)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

export default config;
```

### 4.2. SWR (Stale-While-Revalidate) للصفحات

```typescript
// lib/fetch/with-swr.ts
export async function fetchWithSWR<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    next: {
      revalidate: 3600, // ISR — ساعة واحدة
    },
    headers: {
      ...options?.headers,
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });

  return response.json();
}
```

**شرح**: `stale-while-revalidate=86400` يعني أن المتصفح يمكنه استخدام نسخة منتهية الصلاحية (حتى 24 ساعة) بينما يتم تحديث النسخة الجديدة في الخلفية. هذا يحسن تجربة المستخدم بشكل كبير.

---

## 5. استراتيجية CDN (Vercel Edge Network)

### 5.1. كيف يعمل Vercel Edge تلقائيًا

```
طلب زائر
   │
   ▼
┌─────────────────────────────────────┐
│   Vercel Edge Network (PoP)          │
│   • 100+ موقع حول العالم             │
│   • تلقائي — لا حاجة لإعداد          │
│   • Edge Cache: HTML, JS, CSS, IMG   │
│   • Static Immutable Files: 1 سنة    │
│   • Dynamic Content: حسب Cache-      │
│     Control و revalidate             │
└─────────────────────────────────────┘
   │
   ▼
┌─────────────────────────────────────┐
│   Origin Server (Vercel Serverless) │
│   • فقط للطلبات غير المخزنة          │
│   • Cold start < 50ms               │
└─────────────────────────────────────┘
```

### 5.2. صور المشاريع — CDN خارجي (Vercel Blob / Cloudinary)

```typescript
// lib/images/image-loader.ts
export function imageLoader({ src, width, quality }: {
  src: string;
  width: number;
  quality?: number;
}) {
  // استخدام Cloudinary أو Vercel Blob لتحسين الصور
  const baseUrl = process.env.NEXT_PUBLIC_CDN_URL;

  return `${baseUrl}/w_${width},q_${quality || 75}/${src}`;
}
```

**فوائد CDN للصور:**
- تحويل WebP/AVIF تلقائيًا
- تغيير حجم الصورة حسب الجهاز
- تخزين مؤقت لمدة سنة (`immutable`)
- تحميل أسرع بفضل PoPs الموزعة عالميًا

---

## 6. لماذا لا نحتاج Redis في هذه المرحلة؟

| العامل | التقييم | الشرح |
|--------|---------|-------|
| **عدد الزوار** | < 1K/يوم | حمل منخفض جدًا لا يستدعي Redis |
| **عدد الصفحات** | 10-20 صفحة ثابتة + 50 مقالة | كلها تنشأ مسبقًا (ISR) |
| **تغير البيانات** | نادر (يدوي عبر لوحة الإدارة) | لا حاجة لإبطال فوري |
| **جلسات المستخدم** | مسؤول واحد فقط | JWT في الـ cookie كافٍ |
| **معدل الكتابة** | 2-5 رسائل/أسبوع + تعديلات نادرة | PostgreSQL يتحمل هذا بسهولة |
| **التكلفة** | Redis إضافي = $15-50/شهر | غير مبرر لحجم المشروع |

### 6.1. متى سنحتاج Redis؟

```mermaid
graph LR
    A[حاليًا: لا حاجة] --> B[100K+ زائر/شهر]
    B --> C[Redis للجلسات]
    A --> D[50+ رسالة/يوم]
    D --> E[Redis لقائمة الانتظار]
    A --> F[مشاريع متعددة + مستخدمين]
    F --> G[Redis لـ rate limiting]
    A --> H[10+ استعلام/ثانية]
    H --> I[Redis Cache Layer]

    style A fill:#4CAF50,color:#fff
    style B fill:#FF9800,color:#fff
    style F fill:#FF9800,color:#fff
```

**الخلاصة**: إضافة Redis الآن تزيد من التعقيد والتكلفة دون فائدة ملموسة.  
Next.js ISR + App Cache + CDN Edge يكفي تمامًا لموقع portfolio بمستوى حركة مرور منخفض.

---

## 7. استراتيجية الإبطال (Invalidation Strategy)

```mermaid
flowchart TD
    A[تعديل في لوحة الإدارة] --> B{نوع التعديل}
    B -->|إعدادات/مهارات| C[AppCache.invalidateAll]
    B -->|مقالة/مشروع| D[revalidateTag(type)]
    C --> E[(تحديث عند أول طلب)]
    D --> E
    E --> F[الزوار يرون المحتوى الجديد]

    style A fill:#2196F3,color:#fff
    style F fill:#4CAF50,color:#fff
```

### 7.1. جدول الإبطال حسب الإجراء

| الإجراء | الإبطال | الطريقة |
|---------|---------|---------|
| تعديل `settings` | App Cache + ISR `/` | `revalidatePath('/')` |
| إضافة/تعديل/حذف مشروع | ISR `/projects`, `/` | `revalidateTag('project')` |
| إضافة/تعديل/حذف مقالة | ISR `/blog`, `/`, RSS | `revalidateTag('blog')` |
| تحديث مهارة | App Cache (skills) | `AppCache.invalidate('skills:*')` |
| قراءة رسالة | لا حاجة | — |
| تغيير الثيم/اللغة | localStorage (المستخدم) | — |

### 7.2. تنفيذ زر الإبطال في لوحة الإدارة

```tsx
// components/admin/RevalidateButton.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function RevalidateButton() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleRevalidate() {
    setLoading(true);
    await fetch('/api/admin/revalidate', {
      method: 'POST',
      body: JSON.stringify({ type: 'all' }),
    });
    setLoading(false);
    router.refresh();
  }

  return (
    <button
      onClick={handleRevalidate}
      disabled={loading}
      className="btn btn-secondary"
    >
      {loading ? 'جاري التحديث...' : '🔄 تحديث ذاكرة التخزين المؤقت'}
    </button>
  );
}
```

---

## 8. ملخص الاستراتيجية

```
┌────────────────────────────────────────────────────────┐
│               استراتيجية التخزين المؤقت                  │
├────────────────────────────────────────────────────────┤
│                                                        │
│  🏠  المتصفح                                           │
│   ├── Cache-Control: أصول ثابتة → 1 سنة                │
│   ├── SWR: صفحات → 1 ساعة + 24 ساعة stale             │
│   └── localStorage: الثيم واللغة                        │
│                                                        │
│  ☁️  CDN (Vercel Edge)                                 │
│   ├── تلقائي — 100+ PoP حول العالم                      │
│   ├── Edge Cache: الصفحات الثابتة                       │
│   └── تحسين الصور تلقائي (WebP, AVIF)                  │
│                                                        │
│  🚀  التطبيق (Next.js)                                  │
│   ├── ISR: إعادة توليد كل ساعة                          │
│   ├── App Cache: إعدادات/مهارات → 24 ساعة               │
│   └── On-Demand Revalidation من لوحة الإدارة            │
│                                                        │
│  🗄️  قاعدة البيانات                                    │
│   └── استعلامات مباشرة فقط للبيانات غير المخزنة          │
│                                                        │
├────────────────────────────────────────────────────────┤
│  ❌  Redis: غير مطلوب في المرحلة الحالية                 │
│  ✅  إبطال يدوي عبر API محمي                            │
│  ✅  Zero-config مع Vercel + Next.js                    │
│  ✅  < 50ms TTFB للصفحات المخزنة                        │
└────────────────────────────────────────────────────────┘
```
