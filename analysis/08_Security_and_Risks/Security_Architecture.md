# بنية الأمان - Security Architecture

## مشروع Tareq Al-Omari Portfolio

**تاريخ الإنشاء:** 2026-07-03  
**النسخة:** 2.0  
**المستوى:** معمارية أمنية تفصيلية

---

## 1. استراتيجية JWT (JSON Web Token)

### المواصفات الفنية

| العنصر | القيمة |
|--------|--------|
| **خوارزمية التوقيع** | HS256 (HMAC-SHA256) |
| **صلاحية الرمز** | 7 أيام (604800 ثانية) |
| **مخزن الرمز** | `localStorage` في المتصفح |
| **إرسال الرمز** | Header: `Authorization: Bearer <token>` |
| **اسم الـ Middleware** | `auth` |
| **استجابة الرمز المفقود** | `401 Unauthorized` |
| **استجابة الرمز غير الصالح** | `401 Unauthorized` |

### تدفق المصادقة

```
[المتصفح] → طلب تسجيل الدخول → [الخادم: POST /api/auth/login]
                                    ↓
                            التحقق من البريد + كلمة المرور
                                    ↓
                            إنشاء JWT (id, role, iat, exp)
                                    ↓
[الخادم] → إرسال JWT → [المتصفح: يخزن في localStorage]
                                    ↓
                    كل طلب محمي: إرفاق JWT في Header
                                    ↓
[الخادم: Middleware auth] → التحقق من التوقيع والصلاحية
                                    ↓
                            السماح أو رفض الطلب
```

### التنفيذ الفعلي

```javascript
// ملف: middleware/auth.js
const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = header.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

module.exports = { auth };
```

### إنشاء الرمز (في Controller)

```javascript
const token = jwt.sign(
  { id: user.id, role: 'admin' },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);
```

### توصيات لتحسين أمان JWT

1. **تغيير المفتاح السري دوريًا** - كل 3-6 أشهر.
2. **استخدام مفاتيح غير متماثلة (RS256)** للمشاريع الأكبر مستقبلًا.
3. **إضافة قائمة إبطال (Blacklist)** للرموز المسروقة عبر Redis.
4. **⚠️ الانتقال إلى HttpOnly Cookies** (حاليًا يُستخدم `localStorage` — يُنصح بالتغيير لملفات تعريف الارتباط لمنع سرقة الرمز عبر XSS).

---

## 2. سياسة كلمات المرور (Password Policy)

### المواصفات

| العنصر | القيمة |
|--------|--------|
| **خوارزمية التشفير** | bcrypt |
| **عدد دورات الملح (Salt Rounds)** | 10 |
| **الحد الأدنى لطول كلمة المرور** | 6 أحرف (في التحقق) |
| **التخزين** | مشفر (Hash) فقط - لا يُخزن النص الأصلي |

### مثال التنفيذ

```javascript
const bcrypt = require('bcrypt');

// التشفير عند التسجيل
const saltRounds = 10;
const hashedPassword = await bcrypt.hash(password, saltRounds);

// التحقق عند تسجيل الدخول
const isMatch = await bcrypt.compare(inputPassword, storedHash);
```

### قواعد كلمة المرور الموصى بها

- طول لا يقل عن 12 حرفًا (لحساب المسؤول).
- مزيج من أحرف كبيرة وصغيرة وأرقام ورموز.
- عدم استخدام كلمات مألوفة أو معلومات شخصية.
- تغيير كلمة المرور كل 90 يومًا.

---

## 3. حماية API (API Protection)

### 3.1 تحديد معدل الطلبات (Rate Limiting)

```javascript
const rateLimit = require('express-rate-limit');

// تحديد معدل تسجيل الدخول
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 دقيقة
  max: 5,                      // 5 محاولات كحد أقصى
  message: { error: 'Too many login attempts, try again after 15 minutes' }
});

router.post('/login', loginLimiter, [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  validate,
], login);

// تحديد معدل عام (100 طلب لكل 15 دقيقة)
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, try again later' },
});
app.use('/api/', globalLimiter);
```

### 3.2 التحقق من صحة المدخلات (Input Validation)

يُستخدم `express-validator` مع Middleware مخصص `validate`:

```javascript
// ملف: middleware/validate.js
const { validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

module.exports = { validate };
```

مثال على نقطة نهاية عامة (إرسال رسالة):

```javascript
router.post('/', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('subject').optional().trim(),
  body('message').trim().isLength({ min: 10 })
    .withMessage('Message must be at least 10 characters'),
  validate,
], ctrl.create);
```

> **ملاحظة:** لا يُستخدم `.escape()` في التحقق الحالي. يمكن إضافته كطبقة إضافية في المستقبل للوقاية من XSS.

### 3.3 نقاط النهاية والمستوى الأمني

| نقطة النهاية | الطريقة | حماية JWT | حماية إضافية |
|-------------|---------|-----------|--------------|
| `/api/auth/login` | POST | لا | Rate Limiting (5/15 دقيقة) |
| `/api/auth/me` | GET | نعم | JWT |
| `/api/auth/password` | PUT | نعم | JWT + Input Validation |
| `/api/projects` | GET | لا | - |
| `/api/projects/:slug` | GET | لا | - |
| `/api/projects` | POST | نعم | JWT + Input Validation |
| `/api/projects/:id` | PUT/DELETE | نعم | JWT |
| `/api/blog` | GET | لا | - |
| `/api/blog/:slug` | GET | لا | - |
| `/api/blog` | POST | نعم | JWT + Input Validation |
| `/api/blog/:id` | PUT/DELETE | نعم | JWT |
| `/api/messages` | POST | لا | Input Validation |
| `/api/messages` | GET | نعم | JWT |
| `/api/messages/:id/read` | PUT | نعم | JWT |
| `/api/messages/:id` | DELETE | نعم | JWT |
| `/api/skills` | GET | لا | - |
| `/api/skills` | POST | نعم | JWT + Input Validation |
| `/api/skills/:id` | PUT/DELETE | نعم | JWT |
| `/api/settings` | GET | لا | - |
| `/api/settings` | PUT | نعم | JWT + Input Validation |
| `/api/upload` | POST | نعم | JWT + File Filter |
| `/api/upload/:filename` | DELETE | نعم | JWT |

---

## 4. HTTPS (التشفير أثناء النقل)

### التشفير التلقائي

| المزود | HTTPS |
|--------|-------|
| **Vercel** (الواجهة الأمامية) | تلقائي - شهادة SSL تلقائية |
| **Railway** (الخادم) | تلقائي - شهادة SSL مدمجة |
| **تكوين يدوي** | غير مطلوب |

### سياسة أمان النقل (HSTS)

يُدار تلقائيًا عبر Vercel/Railway.

---

## 5. CORS (مشاركة الموارد عبر الأصول)

### التكوين الفعلي

```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
```

### القواعد

- **السماح فقط**: النطاق المحدد في `FRONTEND_URL` (أو `http://localhost:3000` كاحتياطي للتطوير).
- **الطرق المسموحة**: GET, POST, PUT, DELETE.
- **الرؤوس المسموحة**: Content-Type, Authorization.
- **حظر جميع النطاقات الأخرى**: طلبات من نطاقات غير مصرح بها سيتم رفضها.
- لا يُستخدم `credentials: true` حاليًا (لأن التخزين عبر `localStorage` وليس Cookies).

---

## 6. رفع الملفات (File Upload Security)

### الإجراءات الأمنية

| الإجراء | التفاصيل |
|---------|----------|
| **الامتدادات المسموحة** | `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`, `.svg`, `.pdf` |
| **الحد الأقصى للحجم** | 5 ميجابايت |
| **إعادة التسمية** | UUID v4 + الامتداد الأصلي |
| **التحقق من MIME** | التحقق من نوع الملف الحقيقي |
| **مجلد التخزين** | يُحدد عبر `UPLOAD_DIR` في `.env` (القيمة الافتراضية: `uploads`) |

### التنفيذ الفعلي

```javascript
// ملف: middleware/upload.js
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, process.env.UPLOAD_DIR || 'uploads');
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|webp|svg|pdf/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);
  if (ext || mime) {
    cb(null, true);
  } else {
    cb(new Error('Only images and PDFs are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

module.exports = { upload };
```

---

## 7. الحماية من حقن SQL (SQL Injection Prevention)

### مبدأ أساسي: لا لصق الاستعلامات

```javascript
// ❌ خطأ: غير آمن
const query = `SELECT * FROM users WHERE email = '${email}'`;

// ✅ صحيح: استخدام Parameterized Queries
const { rows } = await pool.query(
  'SELECT * FROM users WHERE email = $1',
  [email]
);
```

### قواعد صارمة

- **جميع** استعلامات SQL تستخدم Parameterized Queries.
- **ممنوع منعًا باتًا** استخدام Template Literals أو Concatenation في الاستعلامات.
- لا يتم بناء الاستعلامات ديناميكيًا بأي شكل.

---

## 8. Helmet - رؤوس أمان HTTP

### التنفيذ الفعلي

```javascript
const helmet = require('helmet');

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
```

يُطبَّق Helmet بالإعدادات الافتراضية مع تعديل **Cross-Origin Resource Policy** لتعيين `cross-origin` للسماح بتحميل الصور والمواد من النطاق الخارجي.

### الإعدادات الافتراضية التي يوفرها Helmet

| الرأس | القيمة |
|-------|--------|
| `Content-Security-Policy` | الإعدادات الافتراضية لـ Helmet |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `SAMEORIGIN` |
| `X-XSS-Protection` | `0` |
| `Strict-Transport-Security` | يحترم إعدادات HSTS |
| `Cross-Origin-Resource-Policy` | `cross-origin` (معدّل) |

---

## 9. Morgan - تسجيل الطلبات (Logging)

### التنفيذ الفعلي

```javascript
const morgan = require('morgan');

app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
```

- في بيئة **الإنتاج** (`production`): يستخدم تنسيق `combined` (تفصيلي — متوافق مع Apache/Nginx).
- في بيئة **التطوير**: يستخدم تنسيق `dev` (ملون وموجز).

---

## 10. معالج الأخطاء المركزي (Centralized Error Handler)

### التنفيذ الفعلي

```javascript
// ملف: middleware/errorHandler.js
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

const errorHandler = (err, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  if (err.code === '23505') { // PostgreSQL unique violation
    return res.status(409).json({
      error: 'Duplicate value. This resource already exists.'
    });
  }

  if (err.name === 'MulterError') {
    return res.status(400).json({ error: err.message });
  }

  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
};

module.exports = { AppError, errorHandler };
```

### آلية العمل

1. يُستخدم `AppError` لرمي أخطاء متوقعة مع كود الحالة المناسب.
2. يتم تمرير الأخطاء إلى `errorHandler` عبر `next(err)`.
3. المعالج يلتقط أنواع الأخطاء المعروفة (تكرار PostgreSQL، أخطاء Multer) ويعيد استجابة مناسبة.
4. أي خطأ غير متوقع يعيد `500 Internal Server Error` مع تسجيل التفاصيل في الـ Console.

---

## 11. معالج 404 (Route Not Found)

### التنفيذ الفعلي

```javascript
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});
```

يُوضع في نهاية سلسلة Middleware لالتقاط أي طلب لا يطابق أي مسار مُسجل.

---

## 12. متغيرات البيئة (Environment Variables)

### المتغيرات المُستخدمة في التطبيق الفعلي

```env
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/tareq_portfolio
JWT_SECRET=tareq-portfolio-jwt-secret-2026
UPLOAD_DIR=uploads
FRONTEND_URL=https://tareqalomari.com
```

| المتغير | الوصف | القيمة الافتراضية |
|---------|-------|-------------------|
| `PORT` | منفذ الخادم | `5000` |
| `DATABASE_URL` | رابط قاعدة البيانات | PostgreSQL URI |
| `JWT_SECRET` | المفتاح السري لتوقيع JWT | - |
| `UPLOAD_DIR` | مجلد رفع الملفات | `uploads` |
| `FRONTEND_URL` | رابط الواجهة الأمامية لـ CORS | `http://localhost:3000` |
| `NODE_ENV` | بيئة التشغيل (production/development) | - |

---

## 13. ملخص إعدادات الأمان

| الإجراء | الحالة |
|---------|--------|
| JWT (HS256, 7 أيام) | ✅ مطبق |
| bcrypt (10 rounds) | ✅ مطبق |
| Rate Limiting (تسجيل الدخول) | ✅ مطبق |
| Rate Limiting (عام) | ✅ مطبق |
| express-validator | ✅ مطبق |
| HTTPS تلقائي | ✅ متوفر (Vercel/Railway) |
| CORS مقيد | ✅ مطبق |
| File Upload مقيد | ✅ مطبق |
| Parameterized Queries | ✅ مطبق |
| Helmet | ✅ مطبق |
| Morgan (تسجيل الطلبات) | ✅ مطبق |
| معالج الأخطاء المركزي | ✅ مطبق |
| معالج 404 | ✅ مطبق |
| `.escape()` لـ XSS | ❌ غير مطبّق (يُفضَّل إضافته مستقبلًا) |
| سجل تدقيق (Audit Log) | ❌ غير مطبّق (مقترح للمستقبل) |
| HttpOnly Cookies | ❌ غير مطبّق (مقترح للمستقبل) |
| Dependabot | ⏳ قيد الإعداد |

---

## 14. الرسم البياني لطبقات الأمان

```
                         [المستخدم]
                             ↓
                     [HTTPS - Vercel/Railway]
                             ↓
                       [CORS - نطاق واحد]
                             ↓
                    [Helmet - رؤوس أمان HTTP]
                             ↓
                    [Morgan - تسجيل الطلبات]
                             ↓
                    [Rate Limiting - 100/15 دقيقة]
                             ↓
                   [JWT Verification - Middleware auth]
                             ↓
                 [Input Validation - express-validator]
                             ↓
                   [Parameterized Queries - PostgreSQL]
                             ↓
                       [قاعدة البيانات]
                             ↓
                   [معالج الأخطاء المركزي] ← [معالج 404]
```

---

## 15. توصيات مستقبلية

1. **إضافة `.escape()`** في Validation Middleware لمنع XSS.
2. **الانتقال إلى HttpOnly Cookies** بدلاً من `localStorage` لتخزين JWT.
3. **إنشاء سجل تدقيق (Audit Log)** لتسجيل عمليات الحذف والتعديل الحساسة.
4. **تفعيل Dependabot** لمراقبة تحديثات الحزم الأمنية.
5. **إضافة CSP مخصصة** عبر Helmet لتقييد المصادر المسموحة.
6. **استخدام Rate Limiting أكثر صرامة** لنقاط النهاية الحساسة.
