# اختبار الأداء (Performance Testing)

## 📋 نظرة عامة

تهدف هذه الوثيقة إلى تحديد أهداف الأداء ومعايير القياس والأدوات المستخدمة لضمان أن مشروع **Tareq Al-Omari Portfolio** يقدم تجربة سريعة وسلسة للمستخدمين. ينقسم اختبار الأداء إلى ثلاثة محاور رئيسية: أداء الواجهة الأمامية، أداء الـ API، وأداء تحميل الخادم تحت الضغط.

---

## 🎯 أهداف الأداء (Performance Targets)

### مؤشرات أداء الويب الأساسية (Core Web Vitals)

| المؤشر | الاسم | الهدف | المقبول | السيئ |
|--------|-------|-------|---------|-------|
| **FCP** | First Contentful Paint | < 1.0s | < 1.8s | > 3.0s |
| **LCP** | Largest Contentful Paint | < 1.5s | < 2.5s | > 4.0s |
| **TTI** | Time to Interactive | < 2.0s | < 3.0s | > 4.5s |
| **TBT** | Total Blocking Time | < 50ms | < 200ms | > 500ms |
| **CLS** | Cumulative Layout Shift | < 0.05 | < 0.1 | > 0.25 |
| **INP** | Interaction to Next Paint | < 100ms | < 200ms | > 500ms |

### أهداف Lighthouse

| الفئة | هدف Desktop | هدف Mobile |
|-------|-------------|------------|
| **Performance** | ≥ 95 | ≥ 85 |
| **Accessibility** | ≥ 95 | ≥ 90 |
| **Best Practices** | ≥ 95 | ≥ 95 |
| **SEO** | ≥ 95 | ≥ 95 |
| **PWA** | — | ≥ 50 (إن وجد) |

### أوقات تحميل الصفحات

| الصفحة | الهدف | المقبول |
|--------|-------|---------|
| الصفحة الرئيسية (Home) | < 1.0s | < 2.0s |
| صفحة المشاريع (Projects) | < 1.2s | < 2.5s |
| صفحة تفاصيل المشروع | < 0.8s | < 1.5s |
| صفحة المدونة (Blog) | < 1.0s | < 2.0s |
| صفحة المقالة | < 0.8s | < 1.5s |
| صفحة الاتصال | < 0.8s | < 1.5s |
| لوحة التحكم (Dashboard) | < 1.5s | < 3.0s |

---

## 📦 حجم الحزم (Bundle Size)

### أهداف حجم الملفات

| النوع | الحجم الحالي (تقديري) | الهدف | الحد الأقصى |
|-------|----------------------|-------|-------------|
| **JavaScript (JS)** | — | < 200 KB | < 300 KB |
| **CSS** | — | < 30 KB | < 50 KB |
| **الخطوط (Fonts)** | — | < 100 KB | < 150 KB |
| **الصور المفردة** | — | < 100 KB | < 200 KB |
| **الإجمالي (First Load)** | — | < 400 KB | < 600 KB |

### تحليل حجم JS بالصفحة

```bash
# أمر تحليل حجم الحزم في Next.js
npm run analyze

# أو استخدام @next/bundle-analyzer
ANALYZE=true npm run build
```

| الصفحة | JS الأساسي | JS الإضافي | الإجمالي |
|--------|-----------|-----------|----------|
| / | ~50 KB | ~20 KB | ~70 KB |
| /projects | ~50 KB | ~30 KB | ~80 KB |
| /blog | ~50 KB | ~25 KB | ~75 KB |
| /dashboard | ~50 KB | ~80 KB | ~130 KB |

### استراتيجيات تقليل الحجم

```
□ Code Splitting — dynamic imports للمكونات الثقيلة
□ Tree Shaking — إزالة الكود غير المستخدم
□ Lazy Loading — تحميل الصور والمكونات عند الحاجة
□ Compression — استخدام gzip/brotli في الخادم
□ Font Subsetting — تحميل الأحرف المستخدمة فقط من الخطوط
□ SWC Minification — تصغير الكود باستخدام SWC (مدمج مع Next.js 13+)
```

---

## ⚡ أداء API (API Response Time)

### أهداف زمن الاستجابة

| نقطة API | العملية | الهدف (p95) | الحد الأقصى (p99) |
|----------|---------|-------------|-------------------|
| GET /api/projects | عرض المشاريع | < 150ms | < 300ms |
| GET /api/projects/:slug | تفاصيل مشروع | < 80ms | < 200ms |
| GET /api/blog | عرض المقالات | < 150ms | < 300ms |
| GET /api/blog/:slug | تفاصيل مقالة | < 80ms | < 200ms |
| GET /api/skills | عرض المهارات | < 100ms | < 200ms |
| GET /api/settings | الإعدادات | < 80ms | < 150ms |
| POST /api/messages | إرسال رسالة | < 200ms | < 500ms |
| GET /api/messages | عرض الرسائل (auth) | < 150ms | < 300ms |
| POST /api/auth/login | تسجيل الدخول | < 200ms | < 500ms |
| POST /api/upload | رفع صورة | < 1s | < 2s |

### تحسينات API

```
□ إضافة Caching للبيانات الثابتة (Redis)
□ Pagination لنقاط API التي تعيد قوائم (limit/offset)
□ استخدام Database Indexing على الحقول الأكثر بحثاً
□ تقليل N+1 Queries باستخدام Eager Loading
□ إضافة Compressed Responses (gzip)
□ استخدام HTTP/2 للاتصالات المتعددة
```

---

## 🏋️ اختبار التحمل (Load Testing) باستخدام K6

### متطلبات التحميل

| المقياس | الهدف |
|---------|-------|
| المستخدمون المتزامنون (Concurrent Users) | 50 |
| معدل الطلبات في الثانية (Req/s) | 100 |
| مدة الاختبار | 5 دقائق |
| الحد الأقصى المسموح للفشل | < 1% |
| زمن الاستجابة (p95) | < 500ms |

### سكريبت اختبار K6

```javascript
// k6-test.js — سكريبت اختبار تحميل K6
import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// تكوين الاختبار
export const options = {
  stages: [
    { duration: '1m', target: 20 },  // تسخين تدريجي (Ramp-up)
    { duration: '3m', target: 50 },  // حمل ثابت (Steady state)
    { duration: '1m', target: 0 },   // انخفاض تدريجي (Ramp-down)
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],          // 95% من الطلبات < 500ms
    http_req_failed: ['rate<0.01'],            // نسبة الفشل < 1%
    'group_duration{group:public_pages}': ['p(95)<300'],
    'group_duration{group:admin_pages}': ['p(95)<800'],
  },
  ext: {
    loadimpact: {
      projectID: 123456,
      name: 'Tareq Portfolio Load Test',
    },
  },
};

// مقاييس مخصصة
const apiTrend = new Trend('api_response_time');

// بيانات تجريبية
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
const TEST_EMAIL = 'test@example.com';
const TEST_PASSWORD = 'password123';

export default function () {
  // ====== المجموعة الأولى: الصفحات العامة ======
  group('public_pages', function () {
    // 1. الصفحة الرئيسية
    group('Home Page', function () {
      const res = http.get(`${BASE_URL}/api/settings`);
      check(res, {
        'home settings returned 200': (r) => r.status === 200,
        'response time < 300ms': (r) => r.timings.duration < 300,
      });
      apiTrend.add(res.timings.duration);
      sleep(1);
    });

    // 2. قائمة المشاريع
    group('Projects List', function () {
      const res = http.get(`${BASE_URL}/api/projects`);
      check(res, {
        'projects returned 200': (r) => r.status === 200,
        'response time < 200ms': (r) => r.timings.duration < 200,
      });
      apiTrend.add(res.timings.duration);
      sleep(1);
    });

    // 3. قائمة المدونة
    group('Blog List', function () {
      const res = http.get(`${BASE_URL}/api/blog?published=true`);
      check(res, {
        'blog returned 200': (r) => r.status === 200,
        'response time < 200ms': (r) => r.timings.duration < 200,
      });
      apiTrend.add(res.timings.duration);
      sleep(1);
    });

    // 4. المهارات
    group('Skills', function () {
      const res = http.get(`${BASE_URL}/api/skills`);
      check(res, {
        'skills returned 200': (r) => r.status === 200,
        'response time < 200ms': (r) => r.timings.duration < 200,
      });
      apiTrend.add(res.timings.duration);
      sleep(1);
    });

    // 5. إرسال رسالة (نموذج الاتصال)
    group('Contact Form', function () {
      const payload = JSON.stringify({
        name: 'مستخدم اختبار',
        email: 'test@example.com',
        subject: 'رسالة اختبار',
        message: 'هذه رسالة اختبار من سكريبت K6',
      });
      const res = http.post(`${BASE_URL}/api/messages`, payload, {
        headers: { 'Content-Type': 'application/json' },
      });
      check(res, {
        'message sent 201': (r) => r.status === 201,
        'response time < 500ms': (r) => r.timings.duration < 500,
      });
      apiTrend.add(res.timings.duration);
      sleep(2);
    });
  });

  // ====== المجموعة الثانية: لوحة التحكم (تتطلب توثيق) ======
  group('admin_pages', function () {
    // تسجيل الدخول أولاً
    const loginRes = http.post(`${BASE_URL}/api/auth/login`, JSON.stringify({
      email: TEST_EMAIL,
      password: TEST_PASSWORD,
    }), {
      headers: { 'Content-Type': 'application/json' },
    });

    if (loginRes.status === 200) {
      const token = loginRes.json('token');
      const params = {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      };

      // 6. جلب بيانات المستخدم
      group('Get Current User', function () {
        const res = http.get(`${BASE_URL}/api/auth/me`, params);
        check(res, {
          'user data returned 200': (r) => r.status === 200,
          'response time < 300ms': (r) => r.timings.duration < 300,
        });
        apiTrend.add(res.timings.duration);
        sleep(1);
      });

      // 7. إنشاء مشروع جديد
      group('Create Project', function () {
        const projectPayload = JSON.stringify({
          title: `مشروع اختبار ${Date.now()}`,
          description: 'وصف مشروع اختبار من K6',
          category: 'web',
          technologies: ['React', 'Node.js'],
          slug: `test-project-${Date.now()}`,
        });
        const res = http.post(`${BASE_URL}/api/projects`, projectPayload, params);
        check(res, {
          'project created 201': (r) => r.status === 201,
          'response time < 500ms': (r) => r.timings.duration < 500,
        });
        apiTrend.add(res.timings.duration);
        sleep(1);
      });

      // 8. جلب جميع الرسائل (للمدير)
      group('Get Messages', function () {
        const res = http.get(`${BASE_URL}/api/messages`, params);
        check(res, {
          'messages returned 200': (r) => r.status === 200,
          'response time < 300ms': (r) => r.timings.duration < 300,
        });
        apiTrend.add(res.timings.duration);
        sleep(1);
      });
    } else {
      console.log('⚠️ Login failed, skipping admin tests');
      sleep(3);
    }
  });
}

// تقارير ما بعد الاختبار
export function handleSummary(data) {
  return {
    'stdout': textSummary(data, { indent: '  ', enableColors: true }),
    'k6-report.json': JSON.stringify(data, null, 2),
  };
}
```

### تشغيل اختبار K6

```bash
# تثبيت K6
# macOS: brew install k6
# Linux: sudo apt install k6  أو تحميل من https://k6.io

# تشغيل الاختبار محلياً
K6_BROWSER_ENABLED=true k6 run k6-test.js

# تشغيل مع BASE_URL مخصص
BASE_URL=https://staging.tareqalomari.com k6 run k6-test.js

# تشغيل مع تقرير HTML
k6 run --out html=k6-report.html k6-test.js
```

### سيناريوهات اختبار التحمل

| السيناريو | الوصف | المستخدمون | المدة |
|-----------|-------|-----------|-------|
| **Smoke Test** | اختبار سريع للتحقق من أن API يعمل | 1-2 مستخدم | 30 ثانية |
| **Load Test** | اختبار الأداء تحت الحمل المتوقع | 50 مستخدم | 5 دقائق |
| **Stress Test** | اختبار حدود النظام | 200+ مستخدم | 10 دقائق |
| **Spike Test** | اختبار ارتفاع مفاجئ في الحركة | 0 → 100 مستخدم فجأة | 2 دقيقة |
| **Soak Test** | اختبار الاستقرار لفترة طويلة | 30-40 مستخدم | 60 دقيقة |

---

## 📊 المراقبة المستمرة (Monitoring)

### Vercel Analytics

```javascript
// تفعيل Vercel Analytics في Next.js
// next.config.js
module.exports = {
  analyticsId: process.env.VERCEL_ANALYTICS_ID,
  // أو استخدام @vercel/analytics
};
```

```jsx
// _app.jsx — إضافة Vercel Analytics
import { Analytics } from '@vercel/analytics/react';

export default function App({ Component, pageProps }) {
  return (
    <>
      <Component {...pageProps} />
      <Analytics />
    </>
  );
}
```

### Lighthouse CI

```yaml
# .github/workflows/lighthouse.yml
name: Lighthouse CI
on: [push, pull_request]

jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run Lighthouse CI
        uses: treosh/lighthouse-ci-action@v9
        with:
          urls: |
            https://tareqalomari.com
            https://tareqalomari.com/projects
            https://tareqalomari.com/blog
          budgetPath: ./lighthouse-budget.json
          uploadArtifacts: true
          temporaryPublicStorage: true
```

```json
// lighthouse-budget.json
[
  {
    "path": "/*",
    "timings": [
      {"metric": "first-contentful-paint", "maxNumericValue": 1500},
      {"metric": "largest-contentful-paint", "maxNumericValue": 2500},
      {"metric": "interactive", "maxNumericValue": 3000},
      {"metric": "cumulative-layout-shift", "maxNumericValue": 0.1}
    ],
    "resourceSizes": [
      {"resourceType": "total", "maxNumericValue": 600},
      {"resourceType": "script", "maxNumericValue": 300},
      {"resourceType": "stylesheet", "maxNumericValue": 50}
    ]
  }
]
```

### مقاييس المراقبة اليومية

| المقياس | الأداة | تكرار التحقق |
|---------|--------|-------------|
| Core Web Vitals | Vercel Analytics + CrUX Report | يومياً |
| زمن استجابة API | Vercel Analytics / Logs | كل ساعة |
| معدل الخطأ (Error Rate) | Sentry / Logtail | مستمر |
| توفر الخدمة (Uptime) | Better Uptime / Pingdom | كل دقيقة |
| حجم الزوار | Google Analytics 4 | يومياً |
| أداء الخادم | Vercel Dashboard | كل ساعة |

---

## 🐳 Docker لاختبار الأداء

### تشغيل بيئة اختبار الأداء

```yaml
# docker-compose.performance.yml
version: '3.8'
services:
  app:
    image: tareq-portfolio:latest
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      DB_HOST: db
      DB_PORT: 5432
      DB_NAME: portfolio_perf
      DB_USER: perf_user
      DB_PASSWORD: perf_password
    depends_on:
      - db

  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: portfolio_perf
      POSTGRES_USER: perf_user
      POSTGRES_PASSWORD: perf_password
    ports:
      - "5432:5432"

  k6:
    image: grafana/k6:latest
    volumes:
      - ./k6-test.js:/scripts/k6-test.js
    environment:
      BASE_URL: http://app:3000/api
    command: run /scripts/k6-test.js
    depends_on:
      - app
```

```bash
# تشغيل بيئة اختبار الأداء
docker-compose -f docker-compose.performance.yml up --build

# إيقاف وتنظيف
docker-compose -f docker-compose.performance.yml down -v
```

---

## 📈 تقرير نتائج الاختبار (نموذج)

```markdown
# تقرير اختبار الأداء
**التاريخ**: 2026-07-03
**البيئة**: Staging (staging.tareqalomari.com)

## ملخص
- ✅ Lighthouse Desktop: 96
- ✅ Lighthouse Mobile: 87
- ✅ FCP: 0.8s
- ✅ LCP: 1.2s
- ✅ CLS: 0.02
- ✅ TTI: 1.5s
- ✅ K6 (50 concurrent users): 98% passed, p95 = 320ms

## المشاكل
لا توجد مشاكل أداء حرجة.

## التوصيات
- تحسين حجم الخطوط العربية (حالياً 180KB → الهدف <100KB)
- إضافة preconnect لروابط الصور المستضافة خارجياً
```

---

## 🛠️ قائمة أدوات اختبار الأداء

| الأداة | الغرض | الرابط |
|--------|-------|--------|
| Lighthouse | تحليل أداء الصفحات | https://developer.chrome.com/docs/lighthouse |
| Lighthouse CI | أداء مستمر في CI/CD | https://github.com/GoogleChrome/lighthouse-ci |
| K6 | اختبار تحميل APIs | https://k6.io |
| WebPageTest | تحليل أداء متقدم | https://www.webpagetest.org |
| GTmetrix | تحليل أداء شامل | https://gtmetrix.com |
| Bundlephobia | تحليل حجم الحزم | https://bundlephobia.com |
| Next.js Bundle Analyzer | تحليل حزم Next.js | `@next/bundle-analyzer` |
| Chrome DevTools | أدوات المطورين | مدمجة مع Chrome |
| Sentry | مراقبة الأخطاء والأداء | https://sentry.io |
| Vercel Analytics | تحليلات Vercel المدمجة | https://vercel.com/analytics |
| Google PageSpeed Insights | تقارير أداء من Google | https://pagespeed.web.dev |
| CrUX (Chrome UX Report) | بيانات أداء حقيقية من المستخدمين | https://developer.chrome.com/docs/crux |

---

*آخر تحديث: يوليو 2026 | إعداد: فريق تطوير Tareq Al-Omari Portfolio*
