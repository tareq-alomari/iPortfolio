# أفضل ممارسات تحسين محركات البحث (SEO) لمشاريع Next.js

هذا الدليل يعتبر مرجعاً رسمياً مبنياً على إرشادات Google لمحركات البحث وأفضل ممارسات Next.js (App Router). يرجى العودة إليه عند تطوير ميزات جديدة في التطبيق.

## 1. البيانات الوصفية (Metadata) والعناوين (Meta Tags)
يجب أن تحتوي كل صفحة عامة (مثل الصفحة الرئيسية، حول، قائمة المشاريع) على عنوان فريد ووصف دقيق. في `Next.js` يتم ذلك باستخدام `Metadata` المُصدَّر من الـ Server Components.

### الصفحات الثابتة (Static Pages):
```typescript
// src/app/about/page.tsx
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'عن طارق العمري | About Tareq',
  description: 'تعرف على السيرة الذاتية، الخبرات، والمهارات البرمجية للمهندس طارق العمري.',
}
```

### الصفحات الديناميكية (Dynamic Pages مثل تفاصيل المقال):
نستخدم `generateMetadata` لجلب البيانات من الخادم (API) قبل تصيير الصفحة.
```typescript
export async function generateMetadata({ params }): Promise<Metadata> {
  const data = await fetch(`.../api/blog/${params.slug}`).then(r => r.json())
  
  return {
    title: data.title_ar,
    description: data.excerpt_ar,
    openGraph: {
      images: [data.cover_image], // هام جداً لمشاركة الروابط في السوشال ميديا
    }
  }
}
```
> **ملاحظة:** مكونات الـ Client (`'use client'`) لا يمكنها استخدام `generateMetadata`، لذلك نفصل واجهة العرض في `ClientPage.tsx` ونترك الـ Metadata في `page.tsx` كسيرفر.

## 2. تحسين الصور (Image Optimization)
لا تستخدم أبداً وسم الـ HTML التقليدي `<img />` في الصفحات العامة لأن ذلك يعيق أداء الـ LCP (أكبر جزء مرئي) ويزيد من وقت تحميل الصفحة.
- استخدم دائماً `<Image />` من `next/image`.
- **المزايا:** يقوم بضغط الصورة تلقائياً (WebP)، وتفعيل الـ Lazy Loading، ومنع القفزات في تصميم الصفحة (Layout Shift).

```tsx
import Image from 'next/image'

// الطريقة الصحيحة
<Image 
  src={project.cover_image} 
  alt={project.title_ar} 
  width={800} 
  height={600} 
  className="object-cover"
/>
```
> لا تنسَ إضافة أي نطاق خارجي للصور (مثل الرابط الخاص بالـ API) في مصفوفة `remotePatterns` بملف `next.config.ts`.

## 3. خريطة الموقع الذكية (Dynamic Sitemap)
يحتاج Google إلى مسار `/sitemap.xml` لمعرفة الروابط الموجودة بموقعك ومعدل تحديثها.
- تم إعداد `src/app/sitemap.ts` للعمل ديناميكياً.
- أي كيان جديد (مثل مشروع جديد أو مقال) يجب أن يُجلب برمجياً ويُضاف للخريطة مع تحديد `priority` (مثلاً `0.9` للمشاريع و `0.8` للمقالات).

## 4. الروابط التوضيحية (Canonical URLs) & النصوص البديلة (Alt Text)
- **الروابط:** يُفضّل تحديد `metadataBase` في ملف `layout.tsx` الجذري لكي يعرف محرك البحث النطاق الأساسي (الـ Canonical URL).
- **النصوص البديلة:** احرص دائماً على إضافة نص بديل حقيقي وواضح (`alt`) للصور لأنه يساعد محركات البحث في فهم محتوى الصورة، ويفيد المستخدمين الذين يعتمدون على قارئات الشاشة.

## 5. استخدام الـ Semantic HTML
تأكد من استخدام الوسوم الدلالية مثل:
- `<main>` للمحتوى الأساسي.
- `<article>` للمقالات.
- `<section>` لأقسام الصفحة.
- لا تستخدم أكثر من وسم `<h1>` واحد لكل صفحة (يجب أن يحتوي على الكلمة المفتاحية الرئيسية).
- التزم بالتدرج الهرمي (Heading Hierarchy) من `<h2>` إلى `<h6>`.

## 6. البيانات المنظمة (Structured Data / JSON-LD)
يساعد تضمين Schema Markup محرك بحث Google على عرض ميزات متقدمة في نتائج البحث (Rich Snippets).
تم تضمينها برمجياً في `<script type="application/ld+json">` في الصفحة الرئيسية (من نوع `Person`) وفي صفحة المشاريع (من نوع `SoftwareSourceCode`).
