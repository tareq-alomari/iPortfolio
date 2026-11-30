<div align="center" dir="rtl">

# 🚀 طارق العمري — Tareq Al-Omari

**موقع شخصي متكامل | Full-Stack Portfolio**

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=fff)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-000?logo=next.js)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=fff)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-000?logo=express)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=fff)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=fff)](https://www.docker.com/)
[![Jest](https://img.shields.io/badge/Jest-C21325?logo=jest&logoColor=fff)](https://jestjs.io/)

</div>

---

<div dir="rtl">

## 📋 نظرة عامة

موقع شخصي متكامل ثنائي اللغة (عربي/إنجليزي) لمهندس البرمجيات **طارق العمري**. يشمل واجهة عامة، REST API متكامل، ولوحة تحكم إدارية كاملة. بُني باستخدام **Next.js 16** + **Tailwind CSS v4** في الواجهة الأمامية و **Express** + **PostgreSQL** في الواجهة الخلفية.

---

## ✨ المميزات

### 🌐 الموقع العام
- **الرئيسية** — ترحيب، مشاريع مميزة، المهارات، دعوة للتواصل
- **المشاريع** — شبكة مع بحث وتصنيف
- **تفاصيل المشروع** — معلومات كاملة، التقنيات، روابط GitHub/demo
- **المدونة** — قائمة مقالات مع وسوم وتصنيف
- **المقال** — عرض كامل مع دعم RTL
- **عني** — سيرة ذاتية، المهارات مصنفة مع أشرطة تقدم
- **اتصل بي** — نموذج تواصل مع reCAPTCHA v3

### 🔐 لوحة التحكم
- **تسجيل الدخول** — مصادقة JWT
- **لوحة المعلومات** — إحصائيات عامة
- **المشاريع** — إدارة كاملة (عرض، إضافة، تعديل، حذف)
- **المدونة** — إدارة كاملة (عرض، إضافة، تعديل، حذف)
- **الرسائل** — صندوق وارد مع تصدير CSV
- **المهارات** — إدارة مع نموذج مضمن
- **الإعدادات** — ضبط key-value

### ⚙️ الباك اند
- **32 نقطة نهاية REST** + توثيق Swagger
- مصادقة JWT (صلاحية 7 أيام، bcrypt)
- تحديد معدل الطلبات (100/15 د عام، 5/15 د للدخول)
- رفع ملفات (Multer، 5MB، صور + PDF)
- تصدير CSV للرسائل
- التحقق من reCAPTCHA v3
- تسجيل سجل التواصل (IP، User-Agent)
- تحميل السيرة الذاتية PDF
- إعداد قاعدة البيانات بنقرة واحدة: `migrate` + `seed`
- **44 اختبارًا ناجحًا** (Jest + Supertest)

---

## 🧱 التقنيات

| الطبقة | التقنية |
|--------|---------|
| **الواجهة الأمامية** | Next.js 16، TypeScript، Tailwind CSS v4، Lucide Icons |
| **الواجهة الخلفية** | Node.js، Express، JWT، Multer، express-validator |
| **قاعدة البيانات** | PostgreSQL (عبر `DATABASE_URL`، مطلوب خادم DB) |
| **التوثيق** | Swagger (swagger-jsdoc + swagger-ui-express) |
| **الاختبارات** | Jest، Supertest |
| **السجلات** | Winston، Morgan |
| **النشر** | Docker، Docker Compose، Render |
| **الأمان** | Helmet، CORS، تحديد معدل، bcrypt، reCAPTCHA |
| **الخطوط** | Tajawal (عربي) + Inter (لاتيني) |

---

## 🌍 الروابط المباشرة (Production)

| الخدمة | الرابط |
|--------|--------|
| **الموقع العام** | [https://tareq-frontend.onrender.com/](https://tareq-frontend.onrender.com/) |
| **لوحة التحكم** | [https://tareq-frontend.onrender.com/admin](https://tareq-frontend.onrender.com/admin) |
| **واجهة برمجية API** | [https://tareq-api.onrender.com/api](https://tareq-api.onrender.com/api) |
| **فحص الصحة (Health)** | [https://tareq-api.onrender.com/api/health](https://tareq-api.onrender.com/api/health) |

### 🔑 بيانات الدخول (الافتراضية للإنتاج والتجربة)
| الحقل | القيمة |
|-------|--------|
| **البريد الإلكتروني** | `admin@tareqalomari.dev` |
| **كلمة السر** | `admin123` |

---

## 🚀 التشغيل السريع (محلياً)

### المتطلبات
- Node.js ≥ 20
- Docker (اختياري)

### 1. ضبط المتغيرات
```bash
cp backend/.env.example backend/.env
```

### 2. تشغيل المشروع (بأمر واحد)
```bash
./scripts/dev.sh
```
أو يدويًا:
```bash
cd backend && npm install && npm run migrate && npm run seed && npm run dev
cd frontend && npm install && npm run dev
```

### 4. فتح المتصفح
| الخدمة | الرابط |
|--------|--------|
| الموقع | http://localhost:3000 |
| API | http://localhost:5000 |
| التوثيق | http://localhost:5000/api-docs |
| لوحة التحكم | http://localhost:3000/admin |

### 🔑 بيانات الدخول التجريبية
| الحقل | القيمة |
|-------|--------|
| البريد الإلكتروني | `admin@tareqalomari.dev` |
| كلمة السر | `admin123` |

---

## 🐳 Docker

```bash
docker compose up --build
```

يشغّل PostgreSQL 16، API (منفذ 5000)، والواجهة الأمامية (منفذ 3000). البيانات محفوظة في volume `pgdata`.

لترحيل بيانات قديمة من `database.sqlite` إلى Postgres:

```bash
cd backend && npm ci
DATABASE_URL=postgresql://tareq:tareq@localhost:5432/tareq_portfolio npm run migrate
DATABASE_URL=postgresql://tareq:tareq@localhost:5432/tareq_portfolio npm run migrate:sqlite
```

---

## 🧪 الاختبارات

```bash
cd backend && npm test
# 44 اختبار — Auth, Projects, Blog, Messages, Skills, Settings, Upload
```

---

## 📁 هيكل المشروع

```
tareq-alomari.dev/
├── backend/
│   ├── src/
│   │   ├── config/         # DB، الترحيل، البذرة، Swagger، السجلات
│   │   ├── controllers/    # 8 متحكمات
│   │   ├── middleware/      # auth، معالج أخطاء، رفع، تحقق، asyncHandler
│   │   ├── routes/         # 9 ملفات مسارات
│   │   ├── __tests__/      # 44 اختبار API
│   │   └── index.js        # نقطة الدخول
│   ├── Dockerfile
│   └── Procfile
├── frontend/
│   ├── src/
│   │   ├── app/            # 20 صفحة (عامة + لوحة تحكم)
│   │   ├── components/     # Navbar، Footer
│   │   ├── context/        # LocaleContext (دعم RTL)
│   │   └── lib/            # عميل API، أنواع TypeScript
│   ├── Dockerfile
│   └── next.config.ts
├── analysis/               # 42 ملف تحليل في 9 مراحل
├── scripts/                # dev.sh، backup-db.sh
├── docs/                   # API.md
├── docker-compose.yml
└── render.yaml             # Render Blueprint
```

---

## 📊 نقاط نهاية API

| المجموعة | العدد | الوصف |
|----------|-------|-------|
| `Auth` | 3 | دخول، بياناتي، تغيير كلمة السر |
| `Projects` | 6 | CRUD + إعادة ترتيب |
| `Blog` | 5 | CRUD |
| `Messages` | 6 | CRUD + عدد غير المقروء + تصدير CSV |
| `Skills` | 4 | CRUD |
| `Settings` | 2 | عرض، تحديث |
| `Upload` | 2 | رفع، حذف |
| `Contact Log` | 1 | سجل التواصل (محمي) |
| `Resume` | 1 | تحميل السيرة الذاتية PDF |
| `Health` | 1 | فحص صحة الخادم |
| **المجموع** | **32** | |

التوثيق الكامل: `/api-docs` (Swagger UI)

---

## 🔄 CI/CD

| العملية | المشغّل | الحالة |
|---------|---------|--------|
| اختبارات الباك اند | Push إلى `main` (backend/**) | ✅ |
| بناء الفرونت اند | Push إلى `main` (frontend/**) | ✅ |
| نشر على Render | Push إلى `main` | 🚀 |

---

## 🚀 نشر الإنتاج (Production Deployment)

### 📦 نشر Backend (API) على Render

#### 1️⃣ إنشاء Web Service

من [Render Dashboard](https://dashboard.render.com) ← **New +** ← **Web Service** ← اربط مستودع GitHub.

| الإعداد | القيمة |
|---------|--------|
| **Name** | `tareq-api` |
| **Root Directory** | `backend` |
| **Runtime** | `Node` |
| **Build Command** | `npm ci && npm run migrate` |
| **Start Command** | `node src/index.js` |
| **Health Check Path** | `/api/health` |
| **Branch** | `main` |
| **Plan** | `Free` |

#### 2️⃣ متغيرات البيئة

| المتغير | القيمة | شرح |
|---------|--------|------|
| `NODE_ENV` | `production` | وضع الإنتاج |
| `PORT` | `5000` | منفذ الخادم |
| `JWT_SECRET` | *(يُولّد تلقائياً)* | مفتاح توقيع JWT |
| `DATABASE_URL` | *(من خدمة `tareq-db` تلقائياً)* | رابط PostgreSQL المُدار |
| `FRONTEND_URL` | `https://tareq-frontend.onrender.com` | رابط الفرونت (عدّل حسب اسم service) |
| `RECAPTCHA_SECRET_KEY` | `6Ld6YEktAAAAAKDy_BTMq_EWhIwF_JPPUgz0gWq5` | مفتاح reCAPTCHA v3 السري — من [google.com/recaptcha](https://www.google.com/recaptcha) |
| `GROQ_API_KEY` | *(أدخل يدوياً)* | مفتاح Groq للمساعد الذكي |

> **ملاحظة**: قاعدة البيانات PostgreSQL مُدارة بواسطة Render (`tareq-db` في `render.yaml`). رابط الاتصال يُحقن تلقائياً في المتغير `DATABASE_URL`. للنقل من SQLite، استخدم `backend/scripts/migrate-sqlite-to-pg.js` قبل النشر.

---

### 🌐 نشر Frontend (Next.js) على Render

#### 1️⃣ إنشاء Web Service

من [Render Dashboard](https://dashboard.render.com) ← **New +** ← **Web Service** ← اربط مستودع GitHub.

| الإعداد | القيمة |
|---------|--------|
| **Name** | `tareq-frontend` |
| **Root Directory** | `frontend` |
| **Runtime** | `Node` |
| **Build Command** | `npm ci && npm run build` |
| **Start Command** | `npm start` |
| **Branch** | `main` |
| **Plan** | `Free` |

#### 2️⃣ متغيرات البيئة

| المتغير | القيمة | شرح |
|---------|--------|------|
| `NODE_ENV` | `production` | وضع الإنتاج |
| `NEXT_PUBLIC_API_URL` | `https://tareq-api.onrender.com/api` | رابط API — الباكند (عدّل حسب اسم service) |
| `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` | `6Ld6YEktAAAAAJPzH2g07NrjQ9tmZYuRacHDmcci` | مفتاح reCAPTCHA v3 العام — من [google.com/recaptcha](https://www.google.com/recaptcha) |

---

### 🚀 النشر التلقائي عبر `render.yaml` (Blueprint)

المشروع يحتوي على ملف [`render.yaml`](./render.yaml) الذي يحدد الخدمات تلقائياً. يكفي ربط المستودع من:

[Render Dashboard](https://dashboard.render.com) ← **New +** ← **Blueprint** ← اربط مستودع GitHub.

سيقوم Render بقراءة `render.yaml` وإنشاء الخدمتين تلقائياً:
- `tareq-api` (Backend)
- `tareq-frontend` (Frontend)

> **💡 نصيحة**: استخدم Blueprint للنشر السريع، ثم أضف المتغيرات السرية يدوياً (`GROQ_API_KEY`). بقية المتغيرات مضمنة في الجداول أعلاه.

---

### 🔗 الروابط بعد النشر

| الخدمة | الرابط |
|--------|--------|
| 🌐 الموقع العام (Frontend) | [https://tareq-frontend.onrender.com](https://tareq-frontend.onrender.com) |
| 🔐 لوحة التحكم | [https://tareq-frontend.onrender.com/admin](https://tareq-frontend.onrender.com/admin) |
| 📡 API | [https://tareq-api.onrender.com/api](https://tareq-api.onrender.com/api) |
| 📚 توثيق API (Swagger) | [https://tareq-api.onrender.com/api-docs](https://tareq-api.onrender.com/api-docs) |

---

### 🪟 نشر على Windows Server (IIS + نطاق فرعي)

للنشر على Windows Server مع `tareq.mixstoneksa.com` عبر Cloudflare و IIS كـ reverse proxy:
**[الدليل الكامل: `deploy/windows/README.md`](./deploy/windows/README.md)**

يشمل DNS/SSL في Cloudflare، تهيئة IIS + ARR، تثبيت PostgreSQL كخدمة Windows، ملفات البيئة، تشغيل الخدمات عبر WinSW، النسخ الاحتياطي بـ `pg_dump`، والتراجع.

> قاعدة البيانات الآن PostgreSQL (`backend/src/config/database.js`) وتتطلب `DATABASE_URL`.

---

## 📜 الترخيص

MIT © [طارق العمري](https://github.com/tareq-alomari)
