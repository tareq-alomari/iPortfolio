# الأدوار والصلاحيات — User Roles & Permissions (RBAC)

> **المرحلة 2: هندسة المتطلبات** — نموذج التحكم في الوصول مبني على الأدوار (RBAC) لمنصة طارق العمري
> آخر تحديث: يوليو 2026

---

## 1. مقدمة

### 1.1 فلسفة الصلاحيات
النظام يتبع نموذج **RBAC (Role-Based Access Control)** بدورين أساسيين فقط نظرًا لطبيعة الموقع (موقع شخصي بمشرف واحد):

| الدور | العدد المتوقع | الوصف |
|-------|---------------|-------|
| **Visitor** (زائر) | غير محدود | أي شخص يزور الموقع — يرى المحتوى العام فقط |
| **Admin** (مشرف) | 1 فقط | طارق العمري — تحكم كامل في إدارة المحتوى والإعدادات |

### 1.2 مبدأ Zero Trust
```
┌───────────────────────────────────────┐
│  Visitor → محتوى عام فقط               │
│  Admin  → محتوى عام + خاص + CRUD      │
│                                          │
│  كل طلب API يُتحقق منه (JWT)            │
│  كل مسار Dashboard محمي بـ Middleware   │
└───────────────────────────────────────┘
```

---

## 2. الموارد — Resources (15 موردًا)

| الرمز | المورد (Resource) | الوصف | نوع البيانات |
|-------|-------------------|-------|-------------|
| RES-01 | `projects:view` | عرض قائمة/تفاصيل المشاريع | Read-Only Public |
| RES-02 | `projects:create` | إضافة مشروع جديد | Write - Admin |
| RES-03 | `projects:update` | تعديل مشروع قائم | Write - Admin |
| RES-04 | `projects:delete` | حذف مشروع | Delete - Admin |
| RES-05 | `blog:view` | عرض قائمة/تفاصيل المقالات | Read-Only Public |
| RES-06 | `blog:create` | كتابة مقالة جديدة | Write - Admin |
| RES-07 | `blog:update` | تعديل مقالة قائمة | Write - Admin |
| RES-08 | `blog:delete` | حذف مقالة | Delete - Admin |
| RES-09 | `skills:view` | عرض مصفوفة المهارات | Read-Only Public |
| RES-10 | `contact:send` | إرسال رسالة عبر النموذج | Write - Public |
| RES-11 | `messages:view` | عرض/قراءة الرسائل الواردة | Read - Admin |
| RES-12 | `messages:manage` | حذف/أرشفة الرسائل | Write - Admin |
| RES-13 | `settings:read` | قراءة إعدادات الموقع | Read - Admin |
| RES-14 | `settings:update` | تحديث إعدادات الموقع | Write - Admin |
| RES-15 | `auth:admin` | الوصول إلى لوحة التحكم | Special - Admin |

---

## 3. مصفوفة الصلاحيات — Permission Matrix

| المورد | العمل (Action) | Visitor | Admin |
|--------|----------------|---------|-------|
| **المشاريع** | | | |
| RES-01 | `projects:view` | ✅ | ✅ |
| RES-02 | `projects:create` | ❌ | ✅ |
| RES-03 | `projects:update` | ❌ | ✅ |
| RES-04 | `projects:delete` | ❌ | ✅ |
| **المدونة** | | | |
| RES-05 | `blog:view` | ✅ | ✅ |
| RES-06 | `blog:create` | ❌ | ✅ |
| RES-07 | `blog:update` | ❌ | ✅ |
| RES-08 | `blog:delete` | ❌ | ✅ |
| **المهارات** | | | |
| RES-09 | `skills:view` | ✅ | ✅ |
| **نموذج الاتصال** | | | |
| RES-10 | `contact:send` | ✅ | ❌ |
| **الرسائل** | | | |
| RES-11 | `messages:view` | ❌ | ✅ |
| RES-12 | `messages:manage` | ❌ | ✅ |
| **الإعدادات** | | | |
| RES-13 | `settings:read` | ❌ | ✅ |
| RES-14 | `settings:update` | ❌ | ✅ |
| **المصادقة** | | | |
| RES-15 | `auth:admin` | ❌ | ✅ |

> ✅ = مسموح | ❌ = ممنوع

---

## 4. تدفق المصادقة — Auth Flow

### 4.1 تسجيل الدخول

```mermaid
sequenceDiagram
    participant U as مشرف (Admin)
    participant F as Frontend (Next.js)
    participant B as Backend (Express)
    participant DB as PostgreSQL
    participant JWT as JWT Store

    U->>F: يفتح /admin/login
    F->>U: صفحة تسجيل الدخول
    U->>F: يدخل البريد الإلكتروني + كلمة المرور
    F->>F: Validate (بريد صحيح؟)
    alt Validation ناجح
        F->>B: POST /api/auth/login {email, password}
        B->>DB: SELECT * FROM admins WHERE email = ?
        DB-->>B: user hashed_password
        B->>B: bcrypt.compare(password, hashed)
        alt تطابق كلمة المرور
            B->>B: توليد Access Token (15 دقيقة)
            B->>B: توليد Refresh Token (7 أيام)
            B->>JWT: تخزين Refresh Token (DB/Redis)
            B-->>F: { accessToken, refreshToken, admin }
            F->>F: تخزين tokens (httpOnly cookie / memory)
            F-->>U: إعادة توجيه ← /admin/dashboard ✅
        else كلمة مرور خاطئة
            B-->>F: 401 { error: "كلمة المرور غير صحيحة" }
            F-->>U: عرض رسالة خطأ
        end
    else Validation فاشل
        F-->>U: "يرجى إدخال بريد إلكتروني صالح"
    end
```

### 4.2 تجديد التوكن (Token Refresh)

```mermaid
sequenceDiagram
    participant F as Frontend
    participant B as Backend
    participant DB as PostgreSQL

    Note over F: Access Token يقترب من الانتهاء

    F->>B: POST /api/auth/refresh { refreshToken }
    B->>B: التحقق من صحة Refresh Token
    alt Token صالح
        B->>DB: التحقق من وجوده وعدم انتهائه
        B-->>F: { accessToken: جديد (15 دقيقة) }
        F->>F: تحديث Access Token محليًا
    else Token غير صالح / منتهي
        B-->>F: 401 { error: "انتهت الجلسة، سجل دخول مجددًا" }
        F-->>U: إعادة توجيه ← /admin/login
    end
```

### 4.3 تسجيل الخروج

```mermaid
sequenceDiagram
    participant U as مشرف
    participant F as Frontend
    participant B as Backend

    U->>F: يضغط "تسجيل خروج"
    F->>B: POST /api/auth/logout { refreshToken }
    B->>B: حذف Refresh Token من قاعدة البيانات
    B-->>F: 200 { message: "تم تسجيل الخروج" }
    F->>F: مسح التوكنات من الذاكرة
    F-->>U: إعادة توجيه ← /admin/login
```

---

## 5. هيكل التوكنات — Token Structure

### 5.1 Access Token (JWT)

```json
{
  "header": {
    "alg": "HS256",
    "typ": "JWT"
  },
  "payload": {
    "sub": "admin_1",
    "role": "admin",
    "iat": 1720000000,
    "exp": 1720000900,
    "jti": "unique-token-id"
  },
  "signature": "..."
}
```

| الحقل | القيمة | الشرح |
|-------|--------|-------|
| `sub` | معرف المشرف (PK) | Admin ID في قاعدة البيانات |
| `role` | `admin` | الدور — يستخدمه Middleware للتحقق |
| `iat` | Unix timestamp | وقت إنشاء التوكن |
| `exp` | `iat + 900` (15 دقيقة) | وقت انتهاء الصلاحية |
| `jti` | UUID v4 | معرف فريد — لمنع إعادة استخدام التوكن |

### 5.2 Refresh Token

| الحقل | القيمة |
|-------|--------|
| **التنسيق** | String عشوائي (64 byte hex) |
| **التخزين** | PostgreSQL (جدول `refresh_tokens`) |
| **المدة** | 7 أيام |
| **إعادة الاستخدام** | لا — يُستخدم مرة واحدة ثم يُستبدل (Rotation) |
| **الإبطال** | عند تسجيل الخروج أو تغيير كلمة المرور |

---

## 6. Middleware — حماية المسارات

### 6.1 سلسلة Middleware للطلبات المحمية

```mermaid
graph LR
    A[طلب API] --> B[Helmet]
    B --> C[CORS]
    C --> D[Rate Limiter]
    D --> E{هل المسار محمي؟}
    E -->|نعم| F[JWT Verification]
    E -->|لا| G[Public Route]
    F --> H{Token صالح؟}
    H -->|نعم| I[Role Check]
    H -->|لا| J[401 Unauthorized]
    I --> K{role = admin?}
    K -->|نعم| L[✅ استمرار]
    K -->|لا| M[403 Forbidden]
```

### 6.2 تطبيق Middleware في Express

```javascript
// مثال على بنية Middleware
const requireAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]; // Bearer <token>
  
  if (!token) return res.status(401).json({ error: 'الوصول غير مصرح به' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'انتهت صلاحية الجلسة' });
  }
};

// تطبيق على المسارات المحمية
router.post('/projects', requireAuth, projectController.create);
router.put('/projects/:id', requireAuth, projectController.update);
router.delete('/projects/:id', requireAuth, projectController.delete);
```

---

## 7. حماية محاولات الاختراق — Brute Force Protection

### 7.1 سياسة القفل

| المعامل | القيمة |
|---------|--------|
| عدد المحاولات المسموحة | 5 محاولات فاشلة |
| مدة التعليق | 15 دقيقة |
| نطاق التعليق | IP Address |
| إعادة التعيين | بعد 15 دقيقة أو تسجيل دخول ناجح |
| إشعار المشرف | بريد إلكتروني بعد 10 محاولات فاشلة |

### 7.2 تنفيذ Rate Limiting

```
المسار العام (/api/*):         100 طلب/دقيقة لكل IP
مسار المصادقة (/api/auth/*):   20 طلب/دقيقة لكل IP
نموذج الاتصال (/api/contact):   5 طلبات/10 دقائق لكل IP
```

---

## 8. إجراءات الأمان الإضافية

| الإجراء | التفاصيل |
|---------|----------|
| **تشفير الاتصال** | HTTPS إجباري (HTTP → 301 HTTPS) |
| **تخزين كلمة المرور** | bcrypt مع Salt Rounds = 12 |
| **HttpOnly Cookies** | Refresh Token في Cookie غير قابل للوصول من JavaScript |
| **CORS** | Whitelist فقط: `https://tareqalomari.dev` + `http://localhost:3000` |
| **Helmet** | حماية ترويسات HTTP (X-Frame-Options, XSS-Protection, إلخ) |
| **تعقيم المدخلات** | DOMPurify + express-validator للمدخلات |
| **SQL Injection** | Parameterized Queries (Prepared Statements) |
| **XSS** | تعقيم النصوص + Content-Security-Policy |
| **CSRF** | SameSite Cookie + CSRF Token لنموذج الاتصال |
| **إبطال الجلسة** | تغيير كلمة المرور = إبطال جميع Refresh Tokens |

---

## 9. ملخص الصلاحيات — Quick Reference

```
┌─────────────────────────────────────────────────────────────┐
│                         VISITOR                              │
├─────────────────────────────────────────────────────────────┤
│  ✅ مشاهدة المشاريع                 ✅ مشاهدة المدونة       │
│  ✅ مشاهدة المهارات                 ✅ إرسال رسالة          │
│  ✅ تحميل CV                        ✅ تبديل اللغة          │
│  ❌ لوحة التحكم                     ❌ إدارة المحتوى        │
│  ❌ قراءة الرسائل                   ❌ تغيير الإعدادات      │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                          ADMIN                               │
├─────────────────────────────────────────────────────────────┤
│  ✅ كل صلاحيات الزائر              ✅ لوحة التحكم           │
│  ✅ إضافة/تعديل/حذف المشاريع        ✅ إدارة المدونة        │
│  ✅ قراءة/إدارة الرسائل             ✅ تغيير الإعدادات      │
│  ✅ تغيير كلمة المرور               ✅ رفع الصور والملفات   │
└─────────────────────────────────────────────────────────────┘
```

---

*تم إعداد هذه الوثيقة كجزء من المرحلة 2 — هندسة المتطلبات في إطار عمل Qor3a ذو الـ 9 مراحل.*
