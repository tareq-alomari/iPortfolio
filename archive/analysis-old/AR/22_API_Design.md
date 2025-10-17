# 22 - تصميم API والعقود (API Design & Contracts)

## ملخص تنفيذي

مواصفات API كاملة لنظام Portfolio طارق العمري. يتبع API اصطلاحات RESTful مع أجسام طلب/رد JSON. جميع النقاط النهائية مسبوقة بـ `/api`.

## الرابط الأساسي

```
التطوير: http://localhost:5000/api
الإنتاج: https://api.tareqalomari.dev/api
```

## المصادقة

جميع النقاط النهائية المحمية تتطلب توكن JWT من نوع Bearer في ترويسة Authorization.

```
Authorization: Bearer <token>
```

يتم الحصول على التوكن عبر `POST /api/auth/login`.

## مواصفات النقاط النهائية

### 1. المصادقة (Authentication)

#### POST /api/auth/login
مصادقة المستخدم المشرف واستلام توكن JWT.

**جسم الطلب**:
```json
{
  "email": "admin@tareqalomari.dev",
  "password": "admin123"
}
```

**رد النجاح** (200):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "admin@tareqalomari.dev",
    "name": "Tareq Al-Omari",
    "role": "admin"
  }
}
```

**رد الخطأ** (401):
```json
{
  "error": "Invalid credentials"
}
```

**التحقق**: email (بريد صالح)، password (غير فارغ)

---

#### GET /api/auth/me
الحصول على ملف المستخدم المُوثّق الحالي.

**الترويسات**: Authorization: Bearer \<token\>

**رد النجاح** (200):
```json
{
  "id": "uuid",
  "email": "admin@tareqalomari.dev",
  "name": "Tareq Al-Omari",
  "role": "admin",
  "created_at": "2026-01-01T00:00:00.000Z"
}
```

---

#### PUT /api/auth/password
تحديث كلمة مرور المستخدم المُوثّق.

**الترويسات**: Authorization: Bearer \<token\>

**جسم الطلب**:
```json
{
  "currentPassword": "old123",
  "newPassword": "new456"
}
```

**التحقق**: currentPassword (غير فارغ)، newPassword (6 أحرف كحد أدنى)

---

### 2. المشاريع (Projects)

#### GET /api/projects
عرض جميع المشاريع مع فلترة اختيارية.

**معاملات الاستعلام**:
| المعامل | النوع | الوصف |
|---------|------|-------|
| category | string | فلترة حسب التصنيف (backend, ai, mobile, إلخ) |
| status | string | فلترة حسب الحالة (published, draft) |
| featured | boolean | فلترة المميزة فقط |

**رد النجاح** (200):
```json
[
  {
    "id": "uuid",
    "title_en": "Smart Shopping Agent",
    "title_ar": "نظام الوكيل الذكي للتسوق",
    "slug": "smart-shopping-agent",
    "brief_en": "AI-powered price comparison system",
    "brief_ar": "نظام مقارنة أسعار ذكي",
    "tech_stack": ["Django", "PostgreSQL", "AI/ML"],
    "category": "ai",
    "featured": true,
    "year": 2024,
    "github_url": "https://github.com/...",
    "live_url": "https://...",
    "status": "published"
  }
]
```

---

#### GET /api/projects/:slug
الحصول على مشروع واحد عن طريق slug مع الصور.

**رد النجاح** (200):
```json
{
  "id": "uuid",
  "title_en": "Smart Shopping Agent",
  "title_ar": "نظام الوكيل الذكي للتسوق",
  "slug": "smart-shopping-agent",
  "description_en": "Full project description...",
  "description_ar": "وصف كامل للمشروع...",
  "role": "Solo Developer",
  "tech_stack": ["Django", "PostgreSQL", "AI/ML"],
  "year": 2024,
  "timeline": "3 months",
  "github_url": "https://github.com/...",
  "live_url": "https://...",
  "featured": true,
  "category": "ai",
  "status": "published",
  "images": [
    { "id": "uuid", "url": "/uploads/img1.jpg", "alt_text": "Dashboard", "display_order": 0 }
  ],
  "created_at": "2026-01-01T00:00:00.000Z"
}
```

---

#### POST /api/projects
إنشاء مشروع جديد.

**الترويسات**: Authorization: Bearer \<token\>

**جسم الطلب**:
```json
{
  "title_en": "New Project",
  "title_ar": "مشروع جديد",
  "slug": "new-project",
  "description_en": "English description",
  "description_ar": "وصف عربي",
  "brief_en": "Brief",
  "brief_ar": "نبذة",
  "role": "Solo Developer",
  "tech_stack": ["React", "Node.js"],
  "year": 2026,
  "timeline": "2 months",
  "github_url": "https://github.com/...",
  "live_url": "https://...",
  "category": "fullstack"
}
```

**التحقق**: title_en (مطلوب)، title_ar (مطلوب)، slug (مطلوب، فريد)

---

#### PUT /api/projects/:id
تحديث مشروع موجود.

**الترويسات**: Authorization: Bearer \<token\>

**جسم الطلب**: كائن مشروع جزئي (أرسل الحقول المطلوب تحديثها فقط)

**رد النجاح** (200): كائن المشروع المُحدّث

---

#### DELETE /api/projects/:id
حذف مشروع والصور المرتبطة به.

**الترويسات**: Authorization: Bearer \<token\>

**رد النجاح** (200):
```json
{
  "message": "Project deleted"
}
```

---

#### PUT /api/projects/reorder/batch
إعادة ترتيب مشاريع متعددة دفعة واحدة.

**الترويسات**: Authorization: Bearer \<token\>

**جسم الطلب**:
```json
{
  "orders": [
    { "id": "uuid1", "display_order": 0 },
    { "id": "uuid2", "display_order": 1 },
    { "id": "uuid3", "display_order": 2 }
  ]
}
```

---

### 3. المقالات (Blog Posts)

#### GET /api/blog
عرض جميع المقالات.

**معاملات الاستعلام**:
| المعامل | النوع | الوصف |
|---------|------|-------|
| published | boolean | فلترة المنشورة فقط |

**رد النجاح** (200):
```json
[
  {
    "id": "uuid",
    "title_en": "Building APIs with .NET",
    "title_ar": "بناء APIs باستخدام .NET",
    "slug": "building-apis-dotnet",
    "excerpt_en": "Summary...",
    "excerpt_ar": "ملخص...",
    "cover_image": "/uploads/cover.jpg",
    "tags": [".NET", "API", "Tutorial"],
    "published": true,
    "published_at": "2026-06-15T00:00:00.000Z",
    "created_at": "2026-06-10T00:00:00.000Z"
  }
]
```

---

#### GET /api/blog/:slug
الحصول على مقالة واحدة.

**معاملات الاستعلام**:
| المعامل | النوع | الوصف |
|---------|------|-------|
| admin | boolean | تجاوز فحص النشر للمعاينة |

**رد النجاح** (200): كائن المقالة الكامل مع content_en, content_ar

---

#### POST /api/blog
إنشاء مقالة جديدة.

**الترويسات**: Authorization: Bearer \<token\>

**جسم الطلب**:
```json
{
  "title_en": "Post Title",
  "title_ar": "عنوان المقال",
  "slug": "post-title",
  "excerpt_en": "Summary in English",
  "excerpt_ar": "ملخص بالعربية",
  "content_en": "Full article content...",
  "content_ar": "محتوى المقال كاملاً...",
  "cover_image": "/uploads/cover.jpg",
  "tags": ["JavaScript", "React"],
  "published": true
}
```

---

#### PUT /api/blog/:id
تحديث مقالة.

**الترويسات**: Authorization: Bearer \<token\>

---

#### DELETE /api/blog/:id
حذف مقالة.

**الترويسات**: Authorization: Bearer \<token\>

---

### 4. الرسائل (Messages)

#### GET /api/messages
عرض جميع رسائل الاتصال (الأحدث أولاً).

**الترويسات**: Authorization: Bearer \<token\>

---

#### GET /api/messages/unread/count
الحصول على عدد الرسائل غير المقروءة.

**الترويسات**: Authorization: Bearer \<token\>

**الرد**:
```json
{
  "count": 5
}
```

---

#### POST /api/messages
إرسال رسالة نموذج اتصال (عام).

**جسم الطلب**:
```json
{
  "name": "Ahmed",
  "email": "ahmed@example.com",
  "subject": "Project Inquiry",
  "message": "I'd like to hire you..."
}
```

**التحقق**: name (مطلوب)، email (بريد صالح)، message (مطلوب)

---

#### PUT /api/messages/:id/read
تعليم الرسالة كمقروءة.

**الترويسات**: Authorization: Bearer \<token\>

---

#### DELETE /api/messages/:id
حذف رسالة.

**الترويسات**: Authorization: Bearer \<token\>

---

### 5. المهارات (Skills)

#### GET /api/skills
عرض جميع المهارات مرتبة حسب display_order.

**الرد**:
```json
[
  { "id": "uuid", "name": ".NET (C#)", "category": "language", "proficiency": 4, "display_order": 0 },
  { "id": "uuid", "name": "Django", "category": "language", "proficiency": 4, "display_order": 1 }
]
```

---

#### POST /api/skills
إنشاء مهارة جديدة.

**الترويسات**: Authorization: Bearer \<token\>

---

#### PUT /api/skills/:id
تحديث مهارة.

**الترويسات**: Authorization: Bearer \<token\>

---

#### DELETE /api/skills/:id
حذف مهارة.

**الترويسات**: Authorization: Bearer \<token\>

---

### 6. الإعدادات (Settings)

#### GET /api/settings
الحصول على جميع إعدادات الموقع ككائن مفتاح-قيمة.

**الرد**:
```json
{
  "site_title": "طارق العمري",
  "site_description": "موقع طارق العمري الشخصي",
  "email": "tareq@tareqalomari.dev",
  "social_github": "https://github.com/tareq",
  "social_linkedin": "https://linkedin.com/in/tareq"
}
```

---

#### PUT /api/settings
تحديث إعداد.

**الترويسات**: Authorization: Bearer \<token\>

**جسم الطلب**:
```json
{
  "key": "social_github",
  "value": "https://github.com/tareq"
}
```

---

### 7. رفع الملفات (File Upload)

#### POST /api/upload
رفع ملف (صورة/PDF).

**الترويسات**: Authorization: Bearer \<token\>
**نوع المحتوى**: multipart/form-data

**حقل النموذج**: `file` (ثنائي)

**رد النجاح**:
```json
{
  "url": "/uploads/abc123.jpg",
  "filename": "abc123.jpg",
  "size": 102400
}
```

---

#### DELETE /api/upload/:filename
حذف ملف مرفوع.

**الترويسات**: Authorization: Bearer \<token\>

---

### 8. فحص الصحة (Health Check)

#### GET /api/health
فحص صحة الخادم (عام).

**الرد**:
```json
{
  "status": "ok",
  "timestamp": "2026-07-03T12:00:00.000Z"
}
```

---

## ملخص أكواد الأخطاء

| الكود | المعنى | الأسباب الشائعة |
|-------|--------|----------------|
| 200 | OK | نجاح GET, PUT |
| 201 | Created | نجاح POST |
| 204 | No Content | نجاح DELETE (بديل) |
| 400 | Bad Request | حقول مطلوبة مفقودة، خطأ تحقق |
| 401 | Unauthorized | JWT مفقود/غير صالح/منتهي الصلاحية |
| 403 | Forbidden | JWT صالح لكن صلاحيات غير كافية |
| 404 | Not Found | المورد غير موجود |
| 409 | Conflict | Slug أو بريد مكرر |
| 413 | Payload Too Large | الملف يتجاوز حد 5MB |
| 429 | Too Many Requests | تجاوز حد المعدل |
| 500 | Server Error | خطأ غير متوقع |

## اصطلاحات الرد

### نقاط نهاية القوائم
- دائمًا إرجاع مصفوفة (حتى لو فارغة: `[]`)
- ترتيب حسب created_at DESC ما لم يُحدد خلاف ذلك
- دعم الفلاتر عبر معاملات الاستعلام

### نقاط نهاية التفاصيل
- إرجاع الكائن الكامل مع جميع الحقول
- إرجاع 404 إذا لم يوجد
- تضمين البيانات المرتبطة (مثل الصور في تفاصيل المشروع)

### نقاط نهاية التعديل
- إرجاع الكائن المُنشأ/المُحدّث عند النجاح
- إرجاع 400 مع أخطاء التحقق عند الفشل
- استخدام 201 للإنشاء، 200 للتحديثات

## التكامل مع الواجهة الأمامية

### نمط مكونات الخادم في Next.js
```typescript
// جلب المشاريع وقت البناء/الطلب
async function getProjects() {
  const res = await fetch('http://localhost:5000/api/projects', {
    next: { revalidate: 3600 } // ISR كل ساعة
  });
  return res.json();
}
```

### نمط مكونات العميل للوحة التحكم
```typescript
// استخدام Axios مع المصادقة
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// جلب المشاريع (محمي)
const { data } = await api.get('/projects');
```

## التوصيات

1. **استخدم متغيرات البيئة** لرابط API في الواجهة الأمامية (`NEXT_PUBLIC_API_URL`)
2. **طبق حدود الأخطاء (Error Boundaries)** على لوحة التحكم لأعطال API
3. **أضف منطق إعادة المحاولة** مع التراجع الأسي (Exponential Backoff)
4. **خزّن البيانات كثيرة الوصول مؤقتًا** (الإعدادات، المهارات) في الواجهة الأمامية
5. **قسّم API إلى إصدارات** (`/api/v1/`) من البداية للتغييرات المستقبلية
6. **وثّق تغييرات API** عند حدوثها
7. **أضف مراقبة استخدام API** لاكتشاف سوء الاستخدام
