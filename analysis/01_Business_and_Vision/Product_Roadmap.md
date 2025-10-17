# 🗺️ خارطة طريق المنتج — Product Roadmap

**المرحلة**: 1 — Business & Vision  
**المستند**: Product_Roadmap.md  
**الإصدار**: 1.0  
**التاريخ**: 2026-07-03  

---

## 1. الرؤية العامة

موقع شخصي متكامل يعرض مشاريع ومهارات Tareq Al-Omari بطريقة احترافية، مع دعم كامل للغة العربية والإنجليزية، ونظام إدارة محتوى يمكّن من التحديث المستمر دون الحاجة لكتابة كود.

```mermaid
flowchart TD
    subgraph Phase0["🟢 Phase 0 — التأسيس<br/>الشهر 1"]
        P0A["Domain + DNS"]
        P0B["GitHub Repo"]
        P0C["Design System"]
        P0D["CI/CD Pipeline"]
    end
    
    subgraph Phase1["🔵 Phase 1 — الموقع العام<br/>الشهر 2"]
        P1A["Public Pages"]
        P1B["Projects Section"]
        P1C["Blog Engine"]
        P1D["Backend API"]
    end
    
    subgraph Phase2["🟡 Phase 2 — لوحة التحكم<br/>الشهر 3-4"]
        P2A["Admin Dashboard"]
        P2B["CRUD Operations"]
        P2C["Media Upload"]
        P2D["Auth System"]
    end
    
    subgraph Phase3["🟠 Phase 3 — العمق المحتوي<br/>الشهر 5-8"]
        P3A["6 Blog Articles"]
        P3B["3 Case Studies"]
        P3C["Skills Showcase"]
        P3D["Testimonials"]
    end
    
    subgraph Phase4["🔴 Phase 4 — الإطلاق + النمو<br/>الشهر 9-12"]
        P4A["Public Launch"]
        P4B["SEO Optimization"]
        P4C["Analytics"]
        P4D["Performance Tuning"]
    end
    
    Phase0 --> Phase1 --> Phase2 --> Phase3 --> Phase4
```

---

## 2. الجدول الزمني الإجمالي — 12 شهراً

```mermaid
gantt
    title Tareq Al-Omari Portfolio — 12 Month Roadmap
    dateFormat  YYYY-MM-DD
    axisFormat  %b %Y
    
    section Phase 0 — التأسيس
    إعداد Domain + DNS        :a1, 2026-07-01, 14d
    إنشاء GitHub + CI/CD      :a2, after a1, 7d
    Design System (Tailwind)   :a3, after a1, 21d
    
    section Phase 1 — الموقع العام
    الصفحات العامة            :b1, 2026-08-01, 21d
    قسم المشاريع + API        :b2, after b1, 14d
    محرك التدوين              :b3, after b2, 14d
    
    section Phase 2 — لوحة التحكم
    Admin Dashboard UI        :c1, 2026-10-01, 21d
    CRUD + Media Upload       :c2, after c1, 21d
    نظام الصلاحيات + Auth     :c3, after c2, 14d
    
    section Phase 3 — العمق المحتوي
    كتابة 6 مقالات            :d1, 2027-01-01, 60d
    3 دراسات حالة             :d2, after d1, 30d
    تحسين Skills + About      :d3, 2027-02-01, 30d
    
    section Phase 4 — الإطلاق
    Launch Public             :milestone, 2027-05-01, 1d
    SEO + Analytics           :e1, 2027-05-01, 45d
    تحسينات مستمرة            :e2, after e1, 120d
```

---

## 3. Phase 0 — التأسيس (الشهر 1: يوليو 2026)

### 3.1 المهام والتسليمات

| المهمة | الوصف | المدة | الأولوية |
|--------|-------|-------|----------|
| **النطاق (Domain)** | شراء tareqalomari.com أو tareq.dev | 3 أيام | 🥇 حرجة |
| **DNS + SSL** | Cloudflare + DNS records + SSL/TLS | 2 أيام | 🥇 حرجة |
| **GitHub Repository** | إنشاء repo + branch protection | 1 يوم | 🥇 حرجة |
| **CI/CD Pipeline** | GitHub Actions → Deploy to VPS | 5 أيام | 🥇 حرجة |
| **Design System** | Tailwind config + Colors + Typography | 10 أيام | 🥇 حرجة |
| **Database Schema** | PostgreSQL tables design + Migrations | 7 أيام | 🥇 حرجة |
| **Project Structure** | Folder structure + ESLint + Prettier | 3 أيام | 🥈 متوسطة |

### 3.2 التقنيات المختارة

| الطبقة | التقنية | السبب |
|--------|---------|-------|
| Frontend | Next.js 14 (App Router) | SSR + SEO + i18n |
| Styling | Tailwind CSS v4 | سرعة تطوير + نظام تصميم |
| Backend | Express.js + TypeScript | REST API سريع |
| Database | PostgreSQL + Prisma ORM | نوعي + قوي |
| Hosting | Hetzner VPS (CX22) | $4.15/شهر — أداء ممتاز |
| CI/CD | GitHub Actions + Docker | نشر آلي |

### 3.3 Milestone: ✅ Infrastructure Ready

> 📌 **تاريخ الاستحقاق**: 2026-07-31  
> 📌 **معيار النجاح**: الموقع يعمل على النطاق مع HTTPS ونشر تلقائي.

---

## 4. Phase 1 — الموقع العام (الشهر 2: أغسطس 2026)

### 4.1 المهام والتسليمات

| المهمة | الوصف | المدة |
|--------|-------|-------|
| **الصفحات العامة** | Home + About + Contact | 21 يوم |
| **قسم المشاريع** | عرض 19 مشروعاً مع Cards + Filters | 14 يوم |
| **محرك التدوين** | Blog list + Single post + Markdown | 14 يوم |
| **Backend API** | Express: Projects + Blog + Contact endpoints | 14 يوم |
| **ثنائية اللغة** | i18n (next-intl): EN/AR كامل | 10 أيام |
| **Responsive Design** | Mobile + Tablet + Desktop | 7 أيام |

### 4.2 التسليمات (Deliverables)

| القطعة | الوصف |
|--------|-------|
| 📄 **Home Page** | مقدمة + Skills + Highlighted Projects |
| 🗂️ **Projects Page** | Grid بعرض 19 مشروعاً مع بحث/تصفية |
| 📝 **Blog Page** | قائمة مقالات + صفحة مقال كامل |
| 📬 **Contact Form** | نموذج تواصل → API → Email |
| 🌐 **Arabic/English** | تبديل لغة تام مع URLs نظيفة |

### 4.3 Milestone: ✅ MVP Live

> 📌 **تاريخ الاستحقاق**: 2026-08-31  
> 📌 **معيار النجاح**: الموقع منشور ويعرض جميع المشاريع مع دعم اللغة.

---

## 5. Phase 2 — لوحة التحكم (الشهر 3-4: سبتمبر-أكتوبر 2026)

### 5.1 المهام والتسليمات

| المهمة | الوصف | المدة |
|--------|-------|-------|
| **Admin Dashboard UI** | Sidebar + Tables + Forms | 21 يوم |
| **CRUD Projects** | Create/Read/Update/Delete مشاريع | 14 يوم |
| **CRUD Blog** | محرر نصوص + نشر/تعديل/حذف مقالات | 14 يوم |
| **Media Upload** | رفع صور + ملفات → Cloudflare R2 | 7 أيام |
| **Auth System** | JWT + Login + Role-based access | 14 يوم |
| **Skills Management** | إضافة/تعديل/ترتيب المهارات | 7 أيام |

### 5.2 واجهة المستخدم للوحة التحكم

```mermaid
flowchart LR
    subgraph Admin["🖥️ Admin Dashboard"]
        direction TB
        Login["Seite Login"] --> Overview["Dashboard Overview"]
        Overview --> Projects["Projects CRUD"]
        Overview --> Blog["Blog Manager"]
        Overview --> Media["Media Library"]
        Overview --> Skills["Skills Settings"]
        Overview --> Analytics["Analytics (read-only)"]
    end
```

### 5.3 الأمان

| الطبقة | التقنية |
|--------|---------|
| المصادقة | JWT (access + refresh tokens) |
| كلمة المرور | bcrypt + Argon2 |
| الحماية | Rate Limiting + CORS + Helmet |
| الجلسات | HttpOnly cookies |
| الصلاحيات | Admin + Editor roles |

### 5.4 Milestone: ✅ Admin Features Complete

> 📌 **تاريخ الاستحقاق**: 2026-10-31  
> 📌 **معيار النجاح**: Tareq يستطيع إضافة/تعديل/حذف أي محتوى بدون كتابة كود.

---

## 6. Phase 3 — العمق المحتوي (الشهر 5-8: يناير-أبريل 2027)

### 6.1 خطة المحتوى

| الشهر | المقالات | دراسات الحالة | مواضيع مقترحة |
|-------|---------|---------------|---------------|
| يناير | مقالان | — | "كيف بنيت 19 مشروعاً برمجياً" + "مقارنة: REST vs GraphQL" |
| فبراير | مقالان | دراسة 1 | "تجربتي مع Next.js + Tailwind" + تحليل مشروع حقيقي |
| مارس | مقالان | دراسة 2 | "AI للمطورين: من أين تبدأ" + تحسين أداء API |
| أبريل | — | دراسة 3 | تحليل مشروع متكامل (System Design) |

### 6.2 أنواع المحتوى

| النوع | العدد | الوصف |
|-------|-------|-------|
| 📝 **مقالات تقنية** | 6 | تعليمية — Backend, AI, Tools |
| 📊 **دراسات حالة** | 3 | تحليل عميق لمشاريع منجزة |
| 🎥 **Screencasts** | 2-3 | فيديوهات قصيرة عن الكود |
| 📄 **Technical Writing** | 2 | منشورات على Medium/LinkedIn |
| 🛠️ **Open Source** | 1 | مكتبة أو أداة مفتوحة المصدر |

### 6.3 تحسين Skills Showcase

- إضافة قسم المهارات مع **مستويات التقدم** (Beginner → Expert)
- عرض شهادات ودورات مكتملة
- إضافة قسم **التوصيات (Testimonials)** من زملاء وأساتذة

### 6.4 Milestone: ✅ Content Deep

> 📌 **تاريخ الاستحقاق**: 2027-04-30  
> 📌 **معيار النجاح**: 6 مقالات منشورة + 3 دراسات حالة + 19 مشروعاً كاملاً بالمحتوى.

---

## 7. Phase 4 — الإطلاق + النمو (الشهر 9-12: مايو-أغسطس 2027)

### 7.1 المهام والتسليمات

| المهمة | الوصف | المدة |
|--------|-------|-------|
| **الإطلاق الرسمي** | Public Launch Announcement | يوم واحد |
| **SEO Optimization** | Meta tags + Structured Data + Sitemap | 21 يوم |
| **Analytics** | Plausible/Umami + Google Search Console | 7 أيام |
| **Performance** | Lighthouse 95+ scores + Image optimization | 14 يوم |
| **Accessibility** | WCAG 2.1 AA compliance | 21 يوم |
| **Open Graph** | Social previews + Twitter cards | 7 أيام |

### 7.2 تحسين SEO

| العنصر | الإجراء | التأثير المتوقع |
|--------|---------|-----------------|
| **Structured Data** | JSON-LD (Person, Article, Project) | Rich snippets |
| **Sitemap** | XML Sitemap + robots.txt | فهرسة كاملة |
| **Meta Tags** | Title + Description + OG لكل صفحة | CTR أعلى |
| **Page Speed** | SSG + ISR + Image optimization | ترتيب أفضل |
| **Backlinks** | من LinkedIn + GitHub + Medium | Authority |

### 7.3 التحسينات المستمرة

| الربع السنوي | النشاط |
|-------------|--------|
| Q1 (بعد الإطلاق) | إضافة 3-5 مشاريع جديدة + تحديث المحتوى |
| Q2 | تحسينات UX بناءً على Analytics + إضافة Testimonials |
| Q3 | إضافة Blog Series (4-6 مقالات) + Newsletter |
| Q4 | تقييم سنوي + تحديث التصميم |

### 7.4 Milestone: 🚀 Official Launch

> 📌 **تاريخ الإطلاق**: 2026-05-01  
> 📌 **معيار النجاح**: الموقع في أعلى 10 نتائج بحث باسم "Tareq Al-Omari" و Lighthouse 95+.

---

## 8. ملخص المراحل والتسليمات

| المرحلة | التاريخ | المدة | التسليمات الرئيسية |
|---------|---------|-------|-------------------|
| 🟢 **Phase 0** — التأسيس | يوليو 2026 | 4 أسابيع | Domain ✓ CI/CD ✓ Design System ✓ |
| 🔵 **Phase 1** — الموقع العام | أغسطس 2026 | 4 أسابيع | Public Pages ✓ API ✓ Bilingual ✓ |
| 🟡 **Phase 2** — لوحة التحكم | سبتمبر-أكتوبر 2026 | 8 أسابيع | Admin ✓ CRUD ✓ Auth ✓ |
| 🟠 **Phase 3** — العمق المحتوي | يناير-أبريل 2027 | 16 أسبوعاً | 6 Articles ✓ 3 Case Studies ✓ |
| 🔴 **Phase 4** — الإطلاق | مايو-أغسطس 2027 | 16 أسبوعاً | Launch ✓ SEO ✓ Analytics ✓ |

---

## 9. ملاحظات مهمة

| الملاحظة | التفاصيل |
|----------|---------|
| 📌 **MVP** | يمكن إطلاق موقع بسيط أسرع إذا دعت الحاجة (قبل الشهر الرابع) |
| 🔄 **Flexibility** | التواريخ تقديرية — يمكن تعديلها حسب الظروف الشخصية |
| 📈 **Iterative** | كل مرحلة تُنتج قيمة قائمة بذاتها (مبدأ vertical slice) |
| 🧪 **Testing** | اختبارات بعد كل مرحلة قبل الانتقال للتالية |
| 📝 **Documentation** | توثيق الكود + README لكل مرحلة |

---

## 10. المخاطر والتخفيف

| المخاطرة | التأثير | التخفيف |
|----------|---------|---------|
| ضيق الوقت الشخصي | عالي | تقليل Scope Phase 3 (4 مقالات بدل 6) |
| تغيير المتطلبات | متوسط | Agile methodology + مراجعات أسبوعية |
| مشاكل تقنية | متوسط | PoC قبل كل مرحلة + time buffer 20% |
| فقدان الحماس | عالي | تقسيم المهام لأجزاء صغيرة + celebrate milestones |

> **الخلاصة النهائية**: خارطة طريق واقعية على 12 شهراً، كل مرحلة تُنتج قيمة قابلة للعرض. الأولوية لـ Phase 0-1-2 لبناء المنتج الأساسي، ثم Phase 3 لإثراء المحتوى، وأخيراً Phase 4 للإطلاق الرسمي وتحسين الوصول.
