# 25 - تكامل النظام والنشر (System Integration & Deployment)

## ملخص تنفيذي

استراتيجية تكامل النظام والنشر الكاملة لنظام Portfolio طارق العمري Full-Stack. تغطي سير العمل التطويري، خط أنابيب CI/CD، بنية الاستضافة، المراقبة، والصيانة.

## بنية النظام (الإنتاج)

```
                           الإنترنت
                              │
                    ┌─────────▼─────────┐
                    │   CloudFlare DNS   │
                    │   tareqalomari.dev │
                    └─────────┬─────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
     ┌────────▼────────┐ ┌───▼────┐  ┌───────▼───────┐
     │   Vercel EDGE   │ │ Static │  │   API Proxy   │
     │ (شبكة توصيل     │ │ Assets │  │ /api/* → API  │
     │  المحتوى)       │ └────────┘  └───────┬───────┘
     └────────┬────────┘                     │
              │                              │
     ┌────────▼────────┐           ┌──────────▼─────────┐
     │   Next.js SSR   │           │   Express API      │
     │  (Vercel Lambda)│           │   (Railway/Render) │
     └────────┬────────┘           └──────────┬─────────┘
              │                               │
              └───────────┬───────────────────┘
                          │
                  ┌───────▼───────┐
                  │  PostgreSQL   │
                  │ (Neon/Supabase│
                  │  /Railway)   │
                  └───────────────┘
```

## خيارات الاستضافة

### الخيار أ: الكل في واحد (موصى به لـ MVP)

| المكون | المزود | التكلفة | المنطق |
|--------|--------|---------|--------|
| الواجهة الأمامية | Vercel (Hobby) | مجاني | أفضل دعم لـ Next.js، SSL تلقائي، CI/CD |
| الباك اند | Railway (Starter) | $5/شهر | نشر بسيط، إضافة PostgreSQL، SSL تلقائي |
| قاعدة البيانات | Railway PostgreSQL | مضمن | نفس منصة الباك اند، إعداد سهل |
| النطاق | Namecheap / Cloudflare | ~$10/سنة | نطاقات .dev |

**الإجمالي الشهري**: ~$5/شهر

### الخيار ب: Serverless ومُدار

| المكون | المزود | التكلفة | المنطق |
|--------|--------|---------|--------|
| الواجهة الأمامية | Vercel (Hobby) | مجاني | أفضل استضافة Next.js |
| الباك اند | Vercel Serverless Functions | مجاني | لا حاجة لخادم API منفصل (مسارات API في Next.js) |
| قاعدة البيانات | Neon.tech (المجاني) | مجاني | PostgreSQL Serverless، 500MB تخزين |
| تخزين الملفات | Cloudinary (المجاني) | مجاني | استضافة صور + تحويلات |
| النطاق | Cloudflare | ~$10/سنة | DNS + SSL |

**الإجمالي الشهري**: ~$0-1/شهر

### الخيار ج: VPS تقليدي

| المكون | المزود | التكلفة | المنطق |
|--------|--------|---------|--------|
| الكل في واحد | Hetzner CX22 | ~$5/شهر | 2 vCPU, 4GB RAM, 40GB SSD |
| النطاق | Cloudflare | ~$10/سنة | DNS + حماية DDoS |
| SSL | Let's Encrypt (Certbot) | مجاني | تجديد تلقائي |

**الإجمالي الشهري**: ~$5/شهر

**التوصية**: **الخيار أ** (Railway للباك اند) لسهولة النشر. الخيار ب إذا كانت الميزانية ضئيلة.

## سير عمل النشر

### التطوير
```
الجهاز المحلي
├── الواجهة الأمامية: http://localhost:3000
├── الباك اند: http://localhost:5000
└── قاعدة البيانات: PostgreSQL محلي
```

### التدريج (اختياري)
```
نشرات Vercel التجريبية (تلقائي لكل PR)
└── https://portfolio-git-feature-tareq.vercel.app
API: بيئة تدريج Railway
└── https://api-staging.up.railway.app
```

### الإنتاج
```
الواجهة الأمامية: https://tareqalomari.dev (Vercel)
الباك اند: https://api.tareqalomari.dev (Railway)
قاعدة البيانات: Railway PostgreSQL (إنتاج)
```

## خط أنابيب CI/CD (GitHub Actions)

### CI/CD الباك اند
```yaml
# .github/workflows/backend.yml
name: Backend CI/CD
on:
  push:
    branches: [main]
    paths: ['backend/**']

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm install
        working-directory: ./backend
      - run: npm test
        working-directory: ./backend
      - run: npx railway up
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
```

### CI/CD الواجهة الأمامية
Vercel ينشر تلقائيًا من GitHub عند الدفع إلى main. لا حاجة لسير عمل منفصل.

```yaml
# .github/workflows/frontend.yml
name: Frontend CI
on:
  pull_request:
    branches: [main]
    paths: ['frontend/**']

jobs:
  lint-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
        working-directory: ./frontend
      - run: npm run lint
        working-directory: ./frontend
      - run: npm test
        working-directory: ./frontend
```

## إعدادات البيئة

### الواجهة الأمامية (.env.local)
```
NEXT_PUBLIC_API_URL=https://api.tareqalomari.dev/api
NEXT_PUBLIC_SITE_URL=https://tareqalomari.dev
```

### الباك اند (.env)
```
PORT=5000
DATABASE_URL=postgresql://user:password@host:5432/tareq_portfolio
JWT_SECRET=your-production-secret
FRONTEND_URL=https://tareqalomari.dev
UPLOAD_DIR=uploads
```

### باك اند الإنتاج (Railway)
Railway يحقن متغيرات البيئة تلقائيًا من لوحة التحكم الخاصة بهم.

## استراتيجية تخزين الملفات

### التطوير
- نظام الملفات المحلي (`./uploads/`)
- يُقدّم عبر `express.static('uploads')`

### الإنتاج (موصى به)
| الخيار | الإيجابيات | السلبيات | التكلفة |
|--------|-----------|---------|---------|
| Railway Volumes | بسيط، نفس الخادم | فقدان البيانات عند إعادة النشر | مجاني |
| AWS S3 | موثوق، قابل للتوسع | إعداد معقد | ~$0.023/GB |
| Cloudinary | تحسين صور، CDN | تقييد بالمزود | مجاني (25GB) |
| Supabase Storage | مدمج مع قاعدة البيانات | طبقة مجانية محدودة | مجاني (1GB) |

**التوصية**: ابدأ بـ Railway Volumes للبساطة. انتقل إلى Cloudinary أو S3 إذا نمت احتياجات التخزين.

## استراتيجية ترحيل قاعدة البيانات

### التطوير المحلي
```bash
# الخطوة 1: إنشاء قاعدة البيانات
psql -d postgres -c "CREATE DATABASE tareq_portfolio;"

# الخطوة 2: تشغيل الترحيل
node backend/src/config/migrate.js

# الخطوة 3: تعبئة البيانات
node backend/src/config/seed.js
```

### ترحيل الإنتاج
Railway يوفر طرفية ويب. اتصل وشغّل:
```bash
cd backend
npm run migrate
npm run seed  # فقط للإعداد الأولي
```

### أمان الترحيل
- دائمًا نسخ احتياطي قبل الترحيل: `pg_dump DATABASE_URL > backup.sql`
- اختبار الترحيل على التدريج أولاً
- تشغيل الترحيل في أوقات قليلة الزوار

## المراقبة والتنبيهات

### صحة الباك اند
| الأداة | ما تراقبه | الإعداد |
|--------|-----------|---------|
| نقطة /api/health | قابلية الوصول للخادم | مدمجة |
| Uptime Kuma (مستضاف ذاتيًا) | مراقبة وقت التشغيل | اختياري |
| Better Stack (مجاني) | وقت التشغيل + تنبيهات | الطبقة المجانية متاحة |

### تتبع الأخطاء
| الأداة | ما تتبعه | الإعداد |
|--------|---------|---------|
| Sentry (المجاني) | أخطاء الواجهة الأمامية + الخلفية | npm install @sentry/nextjs |
| سجلات Railway | سجلات الباك اند | مدمجة |

### التحليلات
| الأداة | الغرض | الإعداد |
|--------|-------|---------|
| Plausible / Umami | تحليلات صديقة للخصوصية | كود تضمين لوحة التحكم |

## جدول الصيانة

### يوميًا
- فحص الرسائل في لوحة التحكم (إن وجدت)
- مراجعة سجلات الأخطاء إذا تم الإبلاغ عن مشكلات

### أسبوعيًا
- مراجعة سجلات API بحثًا عن أخطاء
- فحص حجم قاعدة البيانات
- تحديث المدونة (إذا كان مخططًا)

### شهريًا
- تطبيق تحديثات الأمان: `npm audit fix`
- مراجعة وتحديث محتوى المشاريع
- نسخ احتياطي لقاعدة البيانات

### ربع سنويًا
- مراجعة أمان كاملة
- تحديثات الاعتماديات
- تدقيق أداء
- تحديث المحتوى

## استراتيجية النسخ الاحتياطي

### قاعدة البيانات
```bash
# نسخ احتياطي يدوي
pg_dump tareq_portfolio > backup_$(date +%Y%m%d).sql

# آلي (cron job)
0 3 * * 0 pg_dump tareq_portfolio > /backups/weekly_$(date +\%Y\%m\%d).sql
```

### التخزين
- مجلد uploads مدعوم مع قاعدة البيانات
- أو استخدام تخزين سحابي (S3/Cloudinary) للتكرار التلقائي

### الملفات المراد نسخها احتياطيًا
| العنصر | طريقة النسخ | التكرار |
|--------|-------------|---------|
| قاعدة بيانات PostgreSQL | pg_dump | أسبوعيًا |
| الملفات المرفوعة | tar/zip | شهريًا |
| ملفات .env | مدير كلمات المرور | عند كل تغيير |
| كود المصدر | GitHub | كل commit |

## استراتيجية الاسترجاع (Rollback)

### استرجاع الواجهة الأمامية
Vercel: Deploy → "Instant Rollback" إلى النشر السابق

### استرجاع الباك اند
Railway: Deploy → "Redeploy" الإصدار السابق

### استرجاع قاعدة البيانات
```bash
# استعادة من النسخ الاحتياطي
psql tareq_portfolio < backup_20260101.sql
```

## إعدادات DNS

### Cloudflare (موصى به)
```
Type: A
Name: @
Content: 76.76.21.21 (Vercel)
Proxy: Proxied (سحابة برتقالية)

Type: CNAME
Name: api
Content: railway-app.up.railway.app
Proxy: Proxied
```

### إعدادات نطاق Vercel
```
نطاق مخصص: tareqalomari.dev
إعادة توجيه: www.tareqalomari.dev → tareqalomari.dev
```

## اعتبارات التوسع

### النطاق الحالي (متوقع)
- الزوار: 500-3000/شهر
- طلبات API: 500-5000/يوم
- حجم قاعدة البيانات: <100MB
- تخزين الملفات: <1GB

### محفزات التوسع
| المحفز | الإجراء |
|--------|---------|
| >5000 زائر/شهر | إضافة طبقة تخزين مؤقت (Redis) |
| >10000 طلب API/يوم | تفعيل ترقيم صفحات API |
| >1GB قاعدة بيانات | أرشفة الرسائل القديمة، تحسين الاستعلامات |
| >5GB تخزين ملفات | الانتقال إلى S3/Cloudinary |

## التوصيات

1. **ابدأ ببساطة** — Vercel + Railway + Neon.tech كافية لـ MVP
2. **راقب من اليوم الأول** — إعداد مراقبة وقت التشغيل قبل الإطلاق
3. **وثّق الإعداد** — حفظ خطوات النشر للرجوع إليها مستقبلاً
4. **اختبر إجراء الاسترجاع** — معرفة كيفية التراجع عن نشر سيء
5. **استخدم بيئات منفصلة** — لا تطور أبدًا مباشرة على الإنتاج
6. **أتمتة النسخ الاحتياطي** — لا تعتمد على النسخ الاحتياطي اليدوي
7. **احتفظ بالأسرار سرًا** — استخدم متغيرات البيئة، لا تبرمجها أبدًا في الكود
8. **خصّص ميزانية للاستضافة** — ~$5-15/شهر لإعداد إنتاج كامل
