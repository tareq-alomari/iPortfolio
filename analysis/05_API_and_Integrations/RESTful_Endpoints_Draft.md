# توثيق نقاط نهاية REST API — مشروع Tareq Al-Omari Portfolio

> **النسخة:** v1.1 | **آخر تحديث:** 3 يوليو 2026 | **DB:** PostgreSQL | **Auth:** JWT Bearer (exp: 7d) | **الرفع الأقصى:** 5MB (صور + PDF)

---

## جدول مرجع رموز الحالة

| الرمز | المعنى | الاستخدام |
|-------|--------|-----------|
| 200 | نجاح الطلب | GET, PUT, DELETE |
| 201 | تم الإنشاء | POST |
| 400 | بيانات غير صالحة | express-validator / Multer |
| 401 | توكن مفقود/غير صالح | Auth middleware |
| 403 | صلاحية غير كافية | احتياطي |
| 404 | المورد غير موجود | slug/id غير صحيح / مسار غير موجود |
| 409 | تعارض (قيمة مكررة) | PostgreSQL UNIQUE (رمز 23505) |
| 429 | تجاوز عدد الطلبات | Rate limiter (عام + دخول) |
| 500 | خطأ في الخادم | catch العام في المتحكمات |

---

## الوسائط (Middleware) والتهيئة

### الأمان — Helmet
`app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))`

### CORS
```
السماح: FRONTEND_URL (افتراضي http://localhost:3000)
الطرق: GET, POST, PUT, DELETE
الترويسات: Content-Type, Authorization
```

### تحديد المعدل (Rate Limiting)
| المستوى | النافذة | الحد الأقصى | الاستجابة |
|---------|---------|-------------|-----------|
| عام — `/api/` | 15 دقيقة | 100 طلب | `429 { "error": "Too many requests, try again later" }` |
| دخول — `/api/auth/login` | 15 دقيقة | 5 محاولات | `429 { "error": "Too many login attempts..." }` |

### التسجيل — Morgan
```
NODE_ENV === 'production' ← combined
خلاف ذلك ← dev
```

### تحليل الطلبات
`express.json({ limit: '1mb' })`

### الملفات الثابتة
`/uploads` ← `path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads')`

### معالج المسارات غير الموجودة (404)
```javascript
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});
```

### معالج الأخطاء العام (Error Handler)
| نوع الخطأ | رمز الحالة | الرسالة |
|-----------|-----------|---------|
| `AppError` مخصص | حسب التعريف | `err.message` |
| PostgreSQL 23505 (تكرار) | 409 | `"Duplicate value..."` |
| `MulterError` (حجم الملف) | 400 | `err.message` |
| أخطاء غير متوقعة | 500 | `"Internal server error"` |

---

## المصادقة — `/api/auth`

### POST `/api/auth/login` | Auth: — | Rate limit: 5/15min
تسجيل الدخول ← JWT token (7 أيام).
```
REQ: { "email": "admin@x.com", "password": "secret123" }
200: { "token": "eyJ...", "user": { "id":1, "email":"...", "name":"...", "role":"admin" } }
401: { "error": "Invalid credentials" }
```
**التحقق:**
| الحقل | الشرط |
|-------|--------|
| email | `isEmail()`, `normalizeEmail()` |
| password | `notEmpty()` |

### GET `/api/auth/me` | Auth: ✓
```
200: { "id":1, "email":"admin@x.com", "name":"Admin", "role":"admin", "created_at":"..." }
```

### PUT `/api/auth/password` | Auth: ✓
```
REQ: { "currentPassword": "old", "newPassword": "new456" }
200: { "message": "Password updated" }
400: { "error": "Current password is incorrect" }
```
**التحقق:**
| الحقل | الشرط |
|-------|--------|
| currentPassword | `notEmpty()` |
| newPassword | `isLength({ min: 6 })` |

---

## المشاريع — `/api/projects`

### GET `/api/projects` | Auth: — | Query: `?category=&status=&featured=true&page=1&limit=20`
```
200: {
  "data": [
    {
      "id":1, "title_en":"E-commerce","title_ar":"متجر إلكتروني",
      "slug":"e-commerce","display_order":1,"featured":true,
      "status":"completed","category":"fullstack",
      "brief_en":"...","brief_ar":"...","role":"Full Stack",
      "tech_stack":["React"],"year":2026,"timeline":"3mo",
      "github_url":"...","live_url":"...",
      "created_at":"...","updated_at":"..."
    }
  ],
  "meta": { "page":1, "limit":20, "total":10, "totalPages":1 }
}
```
**الترتيب:** `display_order ASC, created_at DESC`

### GET `/api/projects/:slug` | Auth: —
```
200: {
  "id":1, "title_en":"...", "title_ar":"...", "slug":"...",
  "description_en":"...", "description_ar":"...",
  "brief_en":"...","brief_ar":"...","role":"Full Stack",
  "tech_stack":["React"],"year":2026,"timeline":"3mo",
  "github_url":"...","live_url":"...",
  "category":"fullstack","featured":true,"status":"completed",
  "display_order":1,"created_at":"...","updated_at":"...",
  "images":[{"id":1,"project_id":1,"url":"/uploads/img.jpg","created_at":"..."}]
}
404: { "error": "Project not found" }
```
**ملاحظة:** `images` مصفوفة مدمجة من جدول `project_images` (LEFT JOIN + json_agg).

### POST `/api/projects` | Auth: ✓
**التحقق:**
| الحقل | الشرط |
|-------|--------|
| title_en | `trim().notEmpty()` |
| title_ar | `trim().notEmpty()` |
| slug | `trim().notEmpty().matches(/^[a-z0-9-]+$/)` |
| category | اختياري — `isIn([backend,fullstack,ai,mobile,innovative,desktop,tool,other])` |
| tech_stack | اختياري — `isArray()` |
| year | اختياري — `isInt({ min: 2015, max: 2030 })` |

**حقول الطلب المدعومة (14 حقلاً):**
`title_en, title_ar, slug, description_en, description_ar, brief_en, brief_ar, role, tech_stack, year, timeline, github_url, live_url, category`

```
REQ: {
  "title_en":"Site","title_ar":"موقع","slug":"site",
  "description_en":"...","description_ar":"...",
  "brief_en":"...","brief_ar":"...","role":"Full Stack",
  "tech_stack":["React"],"year":2026,"timeline":"3mo",
  "github_url":"https://","live_url":"https://","category":"fullstack"
}
201: { "id":1, "title_en":"Site", ... }
400: { "errors":[{"msg":"Invalid value","param":"title_en","location":"body"}] }
```

### PUT `/api/projects/:id` | Auth: ✓ | تحديث جزئي (17 حقلاً)
**الحقول المدعومة:** `title_en, title_ar, slug, description_en, description_ar, brief_en, brief_ar, role, tech_stack, year, timeline, github_url, live_url, featured, status, category, display_order`

```
REQ: { "featured":true, "status":"completed", "display_order":1 }
200: { "id":1, "featured":true, ... }
400: { "error": "No fields to update" }
404: { "error": "Project not found" }
```

### DELETE `/api/projects/:id` | Auth: ✓
```
200: { "message": "Project deleted" }
404: { "error": "Project not found" }
```

### PUT `/api/projects/reorder/batch` | Auth: ✓
```
REQ: { "orders": [{ "id":1, "display_order":0 }, { "id":2, "display_order":1 }] }
200: { "message": "Reordered" }
```

---

## المدونة — `/api/blog`

### GET `/api/blog` | Auth: — | Query: `?published=true&page=1&limit=20`
```
200: {
  "data": [
    {
      "id":1, "title_en":"Post","title_ar":"منشور",
      "slug":"post","excerpt_en":"...","excerpt_ar":"...",
      "cover_image":"...","tags":["tech"],"published":true,
      "published_at":"...","created_at":"...","updated_at":"..."
    }
  ],
  "meta": { "page":1, "limit":20, "total":5, "totalPages":1 }
}
```
**ملاحظة:** لا تُرجع `content_en`/`content_ar` في القائمة (للحصول على المحتوى الكامل استخدم `/:slug`).
**الترتيب:** `published_at DESC NULLS LAST, created_at DESC`

### GET `/api/blog/:slug` | Auth: — | Query: `?admin=true` (يشاهد المسودة)
```
200: {
  "id":1, "title_en":"Post","title_ar":"منشور","slug":"post",
  "excerpt_en":"...","excerpt_ar":"...",
  "content_en":"...","content_ar":"...",
  "cover_image":"...","tags":["tech"],
  "published":true,"published_at":"...",
  "created_at":"...","updated_at":"..."
}
404: { "error": "Post not found" }
```
**ملاحظة:** بدون `?admin=true`، فقط المنشورات المنشورة (`published = true`).

### POST `/api/blog` | Auth: ✓
| الحقل | النوع | مطلوب |
|-------|------|-------|
| title_en / title_ar | string | ✓ |
| slug | string | ✓ (regex: `^[a-z0-9-]+$`) |
| excerpt_en / excerpt_ar | string | — |
| content_en / content_ar | string | — |
| cover_image | string | — |
| tags | string[] | — (اختياري، يخزّن كـ JSON) |
| published | boolean | — |

```
REQ: {
  "title_en":"Post","title_ar":"منشور","slug":"post",
  "excerpt_en":"...","content_en":"...",
  "tags":["tech"],"published":true
}
201: { "id":1, "title_en":"Post", ..., "published_at":"2026-..." }
```
**ملاحظة:** إذا كان `published = true`، يُعيّن `published_at` تلقائياً إلى `NOW()`.

### PUT `/api/blog/:id` | Auth: ✓ | تحديث جزئي (10 حقول)
**الحقول المدعومة:** `title_en, title_ar, slug, excerpt_en, excerpt_ar, content_en, content_ar, cover_image, tags, published`

```
REQ: { "published":true, "tags":["tech"] }
200: { "id":1, "published":true, "published_at":"2026-...", ... }
404: { "error": "Post not found" }
```
**ملاحظة:** عند نشر المنشور (`published = true`)، يُضبط `published_at` تلقائياً عبر `COALESCE(published_at, NOW())`.

### DELETE `/api/blog/:id` | Auth: ✓
```
200: { "message": "Post deleted" }
404: { "error": "Post not found" }
```

---

## الرسائل — `/api/messages`

### POST `/api/messages` | Auth: —
| الحقل | النوع | مطلوب | التحقق |
|-------|------|-------|--------|
| name | string | ✓ | `trim().notEmpty()` |
| email | email | ✓ | `isEmail(), normalizeEmail()` |
| subject | string | — | `trim().optional()` |
| message | string | ✓ | `trim().isLength({ min: 10 })` |

```
REQ: { "name":"Ahmed","email":"a@b.com","subject":"استفسار","message":"مرحباً..." }
201: {
  "id":1, "name":"Ahmed","email":"a@b.com",
  "subject":"استفسار","message":"مرحباً...",
  "is_read":false,"replied":false,
  "created_at":"...","updated_at":"..."
}
```
**ملاحظة:** الحقل `replied` يُستخدم لتحديد ما إذا تم الرد على الرسالة (قيمة افتراضية `false`).

### GET `/api/messages` | Auth: ✓
```
200: [
  {
    "id":1, "name":"Ahmed","email":"a@b.com",
    "subject":"Hello","message":"...",
    "is_read":false,"replied":false,
    "created_at":"...","updated_at":"..."
  }
]
```
**الترتيب:** `created_at DESC`

### GET `/api/messages/unread/count` | Auth: ✓
```
200: { "count": 3 }
```

### PUT `/api/messages/:id/read` | Auth: ✓
```
200: { "message": "Marked as read" }
```

### DELETE `/api/messages/:id` | Auth: ✓
```
200: { "message": "Message deleted" }
```
**ملاحظة:** لا يتحقق من وجود الرسالة — يعيد 200 حتى إذا لم تكن موجودة.

---

## المهارات — `/api/skills`

### GET `/api/skills` | Auth: —
```
200: [
  {
    "id":1, "name":"React","category":"Frontend",
    "proficiency":5,"icon":"react.png","display_order":0
  }
]
```
**الترتيب:** `display_order ASC, name ASC`
**ملاحظة:** `proficiency` مجال 1–5 (ليس 0–100).

### POST `/api/skills` | Auth: ✓
**التحقق:**
| الحقل | الشرط |
|-------|--------|
| name | `trim().notEmpty()` |
| category | `trim().notEmpty()` |
| proficiency | اختياري — `isInt({ min: 1, max: 5 })` |
| icon | اختياري (بدون تحقق صريح في الراوت) |

```
REQ: { "name":"Node.js","category":"Backend","proficiency":4,"icon":"node.png" }
201: { "id":1, "name":"Node.js","category":"Backend","proficiency":4,"icon":"node.png" }
```

### PUT `/api/skills/:id` | Auth: ✓ | ⚠ يحدّث جميع الحقول
```
REQ: { "name":"React","category":"Frontend","proficiency":5,"icon":"react.png","display_order":1 }
200: { "id":1, "name":"React","proficiency":5, ... }
404: { "error": "Skill not found" }
```
**تنبيه:** هذا المسار يحدّث **جميع الحقول الخمسة** دفعةً واحدة (`name, category, proficiency, icon, display_order`). الحقول غير المُرسلة في الطلب تُعيّن إلى `NULL`.

### DELETE `/api/skills/:id` | Auth: ✓
```
200: { "message": "Skill deleted" }
```

---

## الإعدادات — `/api/settings`

### GET `/api/settings` | Auth: —
يعيد كائن JSON مسطّحاً مبنيّاً من أزواج key-value في جدول `settings`.
```
200: {
  "site_name":"Tareq Al-Omari",
  "bio_ar":"...",
  "bio_en":"...",
  "social_links": { "github":"https://...", "linkedin":"https://..." }
}
```

### PUT `/api/settings` | Auth: ✓ | Upsert
| الحقل | النوع | مطلوب |
|-------|------|-------|
| key | string | ✓ |
| value | any (JSON) | ✓ |

```
REQ: { "key":"site_name", "value":"Tareq Al-Omari Portfolio" }
200: { "key":"site_name", "value":"Tareq Al-Omari Portfolio" }
```
**ملاحظة:** `INSERT ... ON CONFLICT (key) DO UPDATE SET value = $2` — يُنشئ الإعداد إن لم يكن موجوداً أو يحدّثه.

---

## الرفع — `/api/upload`

### POST `/api/upload` | Auth: ✓ | `multipart/form-data` | field: `file`
**الأنواع المسموحة:** jpeg, jpg, png, gif, webp, svg, pdf (max 5MB)
**تسمية الملف:** UUID + الامتداد الأصلي (مثلاً `550e8400-e29b-41d4-a716-446655440000.jpg`)
```
200: {
  "url":"/uploads/550e8400-e29b-41d4-a716-446655440000.jpg",
  "filename":"550e8400-e29b-41d4-a716-446655440000.jpg",
  "size":12345,
  "mimetype":"image/jpeg"
}
400: { "error": "No file uploaded" }
```

### DELETE `/api/upload/:filename` | Auth: ✓
```
200: { "message": "File deleted" }
404: { "error": "File not found" }
```
**ملاحظة:** يحذف من نظام الملفات مباشرة باستخدام `UPLOAD_DIR` (افتراضي `uploads`).

---

## الصحة — `/api/health`

### GET `/api/health` | Auth: —

200: { "status": "ok", "timestamp": "2026-07-03T..." }

---

## سجل التواصل — `/api/contact-log`

### GET `/api/contact-log` | Auth: ✓

200: [ { "id":"uuid", "ip_address":"::1", "user_agent":"Mozilla/5.0...", "name":"Ahmed", "email":"a@b.com" } ]

---

## السيرة الذاتية — `/api/resume`

### GET `/api/resume` | Auth: —

200: PDF binary (Content-Type: application/pdf)
404: { "error": "Resume not found" }

---

## ملخص

| المسار | العدد |
|--------|------|
| `/api/auth/*` | 3 |
| `/api/projects/*` | 6 |
| `/api/blog/*` | 5 |
| `/api/messages/*` | 6 | (مع export/csv) |
| `/api/skills/*` | 4 |
| `/api/settings/*` | 2 |
| `/api/upload/*` | 2 |
| `/api/contact-log` | 1 |
| `/api/resume` | 1 |
| `/api/health` | 1 |
| **المجموع** | **32** |

```mermaid
graph TB
    Client[Client Browser / Mobile] --> GL[Global Rate Limiter\n100 req / 15min]
    GL --> SEC[Helmet + CORS + Morgan]
    SEC --> Router[Express Router]

    subgraph Router
        AUTH[Auth Routes]
        PROJ[Project Routes]
        BLOG[Blog Routes]
        MSG[Message Routes]
        SKILL[Skill Routes]
        SET[Setting Routes]
        UPL[Upload Routes]
        HLTH[Health Route]
        CLOG[Contact Log Route]
        RES[Resume Route]
    end

    Router --> AM[Auth Middleware\nJWT verification]
    AM --> Controllers[Controllers]

    subgraph Controllers
        direction LR
        AC[authController]
        PC[projectController]
        BC[blogController]
        MC[messageController\n+ CSV export]
        SC[skillController]
        STC[settingController]
        CLC[contactLogController]
        REC[resumeController]
    end

    Controllers --> DB[(PostgreSQL)]
    UPL --> FS[File System\n/uploads/]

    Router --> NF404[404 Handler\n{ error: 'Route not found' }]
    Controllers --> EH[Error Handler\nAppError / PG 23505 / MulterError / 500]

    style GL fill:#f9f,stroke:#333,stroke-width:2px
    style AM fill:#bbf,stroke:#333,stroke-width:2px
    style DB fill:#bfb,stroke:#333,stroke-width:2px
    style NF404 fill:#fbb,stroke:#333,stroke-width:1px
    style EH fill:#fbb,stroke:#333,stroke-width:1px
```

> **ملاحظات:**
> - جميع نقاط `auth` ترجع `401 { error: 'No token provided' }` بدون `Bearer <token>`.
> - `401 { error: 'Invalid token' }` عند توكن منتهي الصلاحية أو غير صالح.
> - `slug` فريد (UNIQUE constraint) — تكراره يسبب `409 Conflict` عبر معالج الأخطاء.
> - `tech_stack` و `tags` تُخزّن كـ JSON array في PostgreSQL.
> - الملفات محدودة بـ 5MB عبر Multer `limits.fileSize`.
> - `UPLOAD_DIR` يُقرأ من `.env` (القيمة الحالية: `uploads`).
> - `JWT_SECRET` من `.env` (القيمة الحالية: `tareq-portfolio-jwt-secret-2026`).
> - `DATABASE_URL` من `.env` (PostgreSQL على `localhost:5432`، قاعدة `tareq_portfolio`).
