# 20 - بنية الباك اند (Backend Architecture)

## ملخص تنفيذي

بنيّة الباك اند لنظام Portfolio طارق العمري مبنية بـ **Node.js + Express.js** وتتبع نمط **العمارة الطبقية (Layered Architecture)**. توفر REST API تُستهلك من قبل الموقع العام ولوحة التحكم الإدارية معًا.

## طبقات العمارة

```
┌──────────────────────────────────────────────────┐
│                 طبقة HTTP                          │
│         Express Router + Middleware               │
│  (CORS, JSON parsing, Auth check, Validation)    │
├──────────────────────────────────────────────────┤
│               طبقة المسارات (Routes)               │
│   تعرّف النقاط النهائية وتطبق سلاسل Middleware     │
├──────────────────────────────────────────────────┤
│             طبقة التحكم (Controllers)              │
│   معالجة الطلبات والردود، منطق الأعمال            │
├──────────────────────────────────────────────────┤
│              طبقة الوصول للبيانات                   │
│       استعلامات SQL مباشرة عبر pg (node-postgres)  │
├──────────────────────────────────────────────────┤
│              قاعدة بيانات PostgreSQL               │
│               8 جداول، UUID كمفاتيح أساسية         │
└──────────────────────────────────────────────────┘
```

## هيكل الملفات

```
backend/
├── .env                          # متغيرات البيئة
├── package.json                  # الاعتماديات
├── src/
│   ├── index.js                  # مدخل تطبيق Express
│   ├── config/
│   │   ├── database.js           # اتصال PostgreSQL pool
│   │   ├── migrate.js            # سكريبت ترحيل قاعدة البيانات
│   │   └── seed.js               # تعبئة البيانات الأولية
│   ├── controllers/
│   │   ├── authController.js     # تسجيل الدخول، الملف الشخصي، كلمة المرور
│   │   ├── projectController.js  # CRUD + إعادة ترتيب المشاريع
│   │   ├── blogController.js     # CRUD المقالات
│   │   ├── messageController.js  # صندوق الوارد للرسائل
│   │   ├── skillController.js    # CRUD المهارات
│   │   └── settingController.js  # إعدادات الموقع
│   ├── middleware/
│   │   ├── auth.js               # التحقق من JWT
│   │   ├── validate.js           # معالج express-validator
│   │   └── upload.js             # إعداد رفع الملفات (Multer)
│   └── routes/
│       ├── auth.js               # /api/auth/*
│       ├── projects.js           # /api/projects/*
│       ├── blog.js               # /api/blog/*
│       ├── messages.js           # /api/messages/*
│       ├── skills.js             # /api/skills/*
│       ├── settings.js           # /api/settings/*
│       └── upload.js             # /api/upload/*
└── uploads/                      # مجلد الملفات المرفوعة
```

## نظام المصادقة

### التدفق
```
العميل                          الخادم
  │                                │
  │  POST /api/auth/login          │
  │  {email, password}             │
  │ ─────────────────────────►     │
  │                                │── التحقق من بيانات الدخول
  │                                │── إنشاء JWT (صلاحية 7 أيام)
  │  {token, user}                 │
  │ ◄─────────────────────────     │
  │                                │
  │  GET /api/auth/me              │
  │  Authorization: Bearer <token> │
  │ ─────────────────────────►     │
  │                                │── التحقق من توقيع JWT
  │  {id, email, name, role}       │
  │ ◄─────────────────────────     │
```

### محتوى توكن JWT
```json
{
  "id": "uuid",
  "email": "admin@tareqalomari.dev",
  "role": "admin",
  "iat": 1700000000,
  "exp": 1700604800
}
```

### الإجراءات الأمنية
| الإجراء | التنفيذ |
|---------|---------|
| تشفير كلمة المرور | bcryptjs مع 10 جولات Salt |
| صلاحية التوكن | 7 أيام (قابل للتعديل) |
| تخزين التوكن | localStorage على العميل، يُتحقق في كل طلب |
| تحديد المعدل | موصى به: express-rate-limit على /api/auth/login |
| حماية القوة الغاشمة | حد أقصى 5 محاولات فاشلة → قفل 15 دقيقة (موصى به) |

## أنماط الطلب/الرد

### رد النجاح
```json
{
  "id": "uuid",
  "title_en": "Smart Shopping Agent",
  "title_ar": "نظام الوكيل الذكي للتسوق",
  "...": "..."
}
```

### رد الخطأ
```json
{
  "error": "Project not found"
}
```

### رد خطأ التحقق
```json
{
  "errors": [
    { "msg": "Title is required", "param": "title_en", "location": "body" }
  ]
}
```

### التقسيم إلى صفحات (مستقبلاً)
```json
{
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5
  }
}
```

## استراتيجية معالجة الأخطاء

| نوع الخطأ | كود HTTP | الرد | المعالجة |
|-----------|----------|------|----------|
| خطأ تحقق | 400 | `{ errors: [...] }` | express-validator |
| خطأ مصادقة | 401 | `{ error: "Invalid token" }` | auth middleware |
| غير موجود | 404 | `{ error: "Resource not found" }` | فحص المتحكم |
| تعارض | 409 | `{ error: "Slug already exists" }` | فحص فريد في قاعدة البيانات |
| خطأ خادم | 500 | `{ error: err.message }` | معالج أخطاء عام |

## نظام رفع الملفات

### الإعدادات
| المعامل | القيمة |
|---------|--------|
| محرك التخزين | تخزين قرص (multer) |
| مجلد الرفع | `./uploads/` |
| الأنواع المسموحة | jpg, jpeg, png, gif, webp, svg, pdf |
| الحجم الأقصى | 5MB |
| تسمية الملفات | UUID (يمنع استبدال الملفات) |

### التدفق
```
العميل                      الخادم
  │                           │
  │ POST /api/upload          │
  │ FormData: file=<binary>   │
  │ Authorization: Bearer     │
  │ ───────────────────►      │
  │                           │── التحقق من نوع وحجم الملف
  │                           │── حفظ في uploads/
  │ { url, filename, size }   │
  │ ◄───────────────────      │
```

### تقديم الملفات
- تقديم ملفات ثابتة عبر `express.static('uploads')`
- يمكن الوصول إليها في `/uploads/filename.ext`
- الإنتاج: استخدام CDN أو تخزين سحابي (S3, Cloudinary)

## تحديد المعدل (موصى به)

```
npm install express-rate-limit
```

```javascript
const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 دقيقة
  max: 5, // 5 محاولات
  message: { error: 'محاولات كثيرة، حاول مرة أخرى لاحقاً' }
});

app.use('/api/auth/login', loginLimiter);
```

## إعدادات CORS

```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
```

## متغيرات البيئة

| المتغير | الوصف | القيمة الافتراضية |
|---------|-------|-------------------|
| PORT | منفذ خادم API | 5000 |
| DATABASE_URL | رابط اتصال PostgreSQL | postgresql://... |
| JWT_SECRET | سر توقيع JWT | (سلسلة عشوائية) |
| UPLOAD_DIR | مجلد رفع الملفات | uploads |
| FRONTEND_URL | رابط الواجهة الأمامية لـ CORS | http://localhost:3000 |

## التسجيل (موصى به)

```javascript
// Morgan لتسجيل طلبات HTTP
npm install morgan
app.use(morgan('combined'));
```

- **التطوير**: `morgan('dev')` — مخرجات ملونة مختصرة
- **الإنتاج**: `morgan('combined')` — سجلات بأسلوب Apache

## استراتيجية الاختبارات

| نوع الاختبار | الأداة | النطاق |
|-------------|--------|--------|
| اختبارات الوحدة | Jest | المتحكمات، الأدوات المساعدة |
| اختبارات التكامل | Supertest | نقاط API النهائية |
| اختبارات قاعدة البيانات | Testcontainers | منطق الاستعلامات |

## اعتبارات الأداء

| المشكلة | الحل |
|---------|------|
| تجميع اتصالات قاعدة البيانات | pg Pool (وليس Client) |
| حقول JSON الكبيرة | JSONB مع فهرسة مناسبة |
| ذاكرة رفع الملفات | تخزين قرص multer (وليس الذاكرة) |
| تقديم الملفات الثابتة | CDN في الإنتاج |
| زمن استجابة API | استعلامات مفهرسة، حجم رد محدود |

## إصدارات API (مستقبلاً)

```
/api/v1/projects
/api/v2/projects
```

التنفيذ عبر Express Router:
```javascript
app.use('/api/v1', v1Router);
app.use('/api/v2', v2Router);
```

## التوصيات

1. **ابدأ بالتطبيق JS الحالي** — لا حاجة لإضافة تعقيد TypeScript من البداية
2. **أضف تحديد المعدل قبل الإنتاج** — منع هجمات القوة الغاشمة على تسجيل الدخول
3. **استخدم إعدادات خاصة بالبيئة** — .env.development, .env.production
4. **طبق فحوصات الصحة** — نقطة `/api/health` للمراقبة
5. **أضف Middleware للتسجيل** — Morgan لتسجيل الطلبات
6. **خطط للتقسيم إلى صفحات** — جميع نقاط نهاية القوائم يجب أن تدعم `?page=1&limit=10`
7. **استخدم معاملات قاعدة البيانات** — للعمليات التي تعدّل جداول متعددة
8. **أضف تسجيل الطلبات** — تتبع إجراءات المشرف (سجل التدقيق)
