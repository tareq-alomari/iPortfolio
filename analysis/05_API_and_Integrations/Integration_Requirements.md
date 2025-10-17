# متطلبات التكامل مع الخدمات الخارجية — Tareq Al-Omari Portfolio

> **الهدف:** توثيق جميع التكاملات الخارجية الحالية والمستقبلية مع خطة ترحيل لكل منها.  
> **الحالة الحالية:** خادم واحد (Express) + PostgreSQL + نظام ملفات محلي.

---

## 1. تخزين الملفات — File Storage

| البند | التفاصيل |
|-------|----------|
| **الحالي** | نظام الملفات المحلي (`/uploads/` عبر Multer disk storage) |
| **المستقبلي** | Cloudinary (مفضل) أو AWS S3 |
| **الأولوية** | عالية — بعد النشر الإنتاجي مباشرة |

### الوضع الحالي (Local Disk)

```
Upload Flow (current):
  Client → POST /api/upload → Multer → /backend/uploads/<uuid>.<ext>
  Serve:  express.static('/uploads') → GET /uploads/<filename>
```

- **المزايا:** بسيط، لا تكاليف إضافية، لا تأخير شبكة.
- **العيوب:** لا يدعم التوسع الأفقي، فقدان الملفات عند إعادة النشر (Vercel serverless)، لا CDN.

### خطة الترحيل إلى Cloudinary

| الخطوة | الوصف | التكلفة |
|--------|-------|---------|
| 1 | إنشاء حساب Cloudinary (مجاني: 25GB تخزين، 25GB CDN) | مجاني |
| 2 | تثبيت `cloudinary` npm package | — |
| 3 | إنشاء middleware رفع إلى Cloudinary بدلاً من disk | — |
| 4 | إضافة `CLOUDINARY_URL` إلى `.env` | — |
| 5 | تحديث `upload.js` لاستخدام `cloudinary.uploader.upload_stream` | — |
| 6 | تشغيل أمر ترحيل: رفع جميع الملفات الحالية إلى Cloudinary | يدوي |
| 7 | تحديث المسارات في DB: `url` ← رابط Cloudinary | — |
| 8 | إزالة `express.static('/uploads')` بعد التأكد | — |

### خطة B — AWS S3 (بديل)

```
npm install @aws-sdk/client-s3 @aws-sdk/lib-storage
```

- S3 Standard: ~$0.023/GB شهريًا
- CloudFront CDN: ~$0.085/GB (أول 10TB)
- **الاختيار:** Cloudinary أسهل وأرخص للمشاريع الفردية.

### Fallback

```
if (process.env.CLOUDINARY_URL) {
  uploadToCloudinary(file);
} else {
  uploadToDisk(file); // التخفيض الآمن
}
```

---

## 2. البريد الإلكتروني — Email (مستقبلي)

| البند | التفاصيل |
|-------|----------|
| **الغرض** | إشعار المسؤول عند وصول رسالة جديدة من نموذج الاتصال |
| **المزود** | Resend (مفضل) / SendGrid / Nodemailer + Gmail SMTP |
| **الحالة** | غير مفعل — مرحلة التخطيط |
| **الأولوية** | متوسطة |

### خطوات الإعداد (Resend)

| الخطوة | الوصف |
|--------|-------|
| 1 | إنشاء حساب على [resend.com](https://resend.com) |
| 2 | إضافة `RESEND_API_KEY` إلى `.env` |
| 3 | تثبيت `resend` npm package |
| 4 | إنشاء دالة `sendContactNotification(contact)` في `services/email.js` |
| 5 | استدعاؤها بعد `messageController.create` (بدون await — fire & forget) |
| 6 | تصميم قالب HTML بريدي بسيط (اسم المرسل، البريد، الرسالة) |

### هيكل الخدمة المقترح

```javascript
// services/email.js (مستقبلي)
const { Resend } = require('resend');
const resend = new Resend(process.env.RESEND_API_KEY);

exports.sendContactNotification = async ({ name, email, subject, message }) => {
  await resend.emails.send({
    from: 'portfolio@tareqalomari.com',
    to: 'admin@tareqalomari.com',
    subject: `رسالة جديدة من ${name}`,
    html: `<p>...${message}...</p>`,
  });
};
```

### التكلفة

| المزود | الحد المجاني | التكلفة بعد الحد |
|--------|-------------|------------------|
| Resend | 100 يوميًا / 3000 شهريًا | $0.0001/رسالة |
| SendGrid | 100 يوميًا | $19.95/شهر لـ 50k |
| Nodemailer + Gmail | 500 يوميًا | مجاني |

### Fallback

```
if (process.env.RESEND_API_KEY) {
  await sendEmailNotification(data);
} else {
  console.log('Email not configured — notification skipped');
  // أو: تخزين الإشعار في جدول notifications للمراجعة لاحقًا
}
```

---

## 3. شبكة توصيل المحتوى — CDN

| البند | التفاصيل |
|-------|----------|
| **المزود** | Vercel Edge Network (تلقائي) |
| **النطاق** | `tareqalomari.com` + `*.vercel.app` |
| **التكلفة** | ضمن خطة Vercel Pro/Hobby |
| **الحالة** | نشط — تلقائي عند النشر على Vercel |

### كيف يعمل

```mermaid
sequenceDiagram
    User->>Vercel Edge: GET /
    Vercel Edge->>Express (Lambda): SSR API call
    Express-->>Vercel Edge: HTML/JSON
    Vercel Edge-->>User: Response cached
    Note over Vercel Edge: Static assets (JS, CSS, images)<br/>served from CDN automatically
```

- الملفات الثابتة في `/public` تُخدم مباشرة من CDN.
- API requests تُوجَّه إلى Lambda Functions.
- لا حاجة لتكوين إضافي — Vercel يتعامل مع CDN تلقائيًا.

---

## 4. reCAPTCHA — حماية نموذج الاتصال (مستقبلي)

| البند | التفاصيل |
|-------|----------|
| **الغرض** | منع البريد العشوائي من نموذج الاتصال العام |
| **الإصدار** | reCAPTCHA v3 (بدون تفاعل مستخدم) |
| **الأولوية** | متوسطة — يُفعَّل عند ظهور سبام |

### خطوات الإعداد

| الخطوة | الوصف |
|--------|-------|
| 1 | الحصول على Site Key + Secret Key من [Google reCAPTCHA Admin](https://www.google.com/recaptcha/admin) |
| 2 | إضافة `RECAPTCHA_SECRET_KEY` إلى `.env` |
| 3 | إضافة `<script src="...recaptcha/api.js">` في Frontend |
| 4 | إرسال `g-recaptcha-response` مع `POST /api/messages` |
| 5 | إنشاء middleware تحقق في Backend |

### Middleware المقترحة

```javascript
// middleware/recaptcha.js (مستقبلي)
const verifyRecaptcha = async (req, res, next) => {
  if (!process.env.RECAPTCHA_SECRET_KEY) return next(); // skip if not configured
  const { token } = req.body;
  const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    body: `secret=${process.env.RECAPTCHA_SECRET_KEY}&response=${token}`,
  });
  const data = await response.json();
  if (!data.success || data.score < 0.5) {
    return res.status(400).json({ error: 'reCAPTCHA verification failed' });
  }
  next();
};
```

### التكلفة

| الإصدار | التكلفة | الحد |
|---------|---------|------|
| reCAPTCHA v3 | مجاني | غير محدود |
| hCaptcha (بديل) | مجاني | 1M/شهر |

### Fallback

```
if (!process.env.RECAPTCHA_SECRET_KEY) {
  // تخطى التحقق — مفعل فقط في بيئة التطوير
}
```

---

## 5. التحليلات — Analytics (مستقبلي)

| البند | التفاصيل |
|-------|----------|
| **الغرض** | تتبع زوار الموقع، الصفحات الأكثر زيارة، مصدر الزوار |
| **المزود** | Plausible (مفضل) / Umami (self-hosted) |
| **الأولوية** | منخفضة — بعد الاستقرار |

### Plausible

| الخاصية | القيمة |
|---------|--------|
| **السعر** | €9/شهر (~$10) أو Self-hosted مجاني |
| **الخصوصية** | بدون cookies، متوافق مع GDPR |
| **الإعداد** | إضافة `<script>` في `<head>` | 

### Umami (Self-hosted)

| الخاصية | القيمة |
|---------|--------|
| **السعر** | مجاني (يحتاج VPS) |
| **الإعداد** | Docker compose + Postgres DB منفصلة |
| **التعقيد** | متوسط — صيانة الخادم |

### المقارنة

| الميزة | Plausible | Umami | Google Analytics |
|--------|-----------|-------|------------------|
| التكلفة | €9/شهر | مجاني | مجاني |
| الخصوصية | عالية | عالية | منخفضة |
| الإعداد | 5 دقائق | 30 دقيقة (self-host) | 10 دقائق |
| بدون Cookies | ✓ | ✓ | ✗ |

### Fallback

```
if (process.env.PLAUSIBLE_DOMAIN) {
  // تضمين script Plausible
}
// بدون fallback — analytics غير حرجة
```

---

## جدول ملخص التكاملات

| التكامل | الحالة | الأولوية | المزود | التكلفة الشهرية |
|---------|--------|----------|--------|-----------------|
| File Storage | 🟢 محلي | عالية | Cloudinary (هدف) | مجاني (~25GB) |
| Email | 🔴 غير مفعل | متوسطة | Resend | مجاني (3000/شهر) |
| CDN | 🟢 Vercel Edge | تلقائي | Vercel | ضمن الخطة |
| reCAPTCHA | 🔴 غير مفعل | متوسطة | Google v3 | مجاني |
| Analytics | 🔴 غير مفعل | منخفضة | Plausible | ~$10/شهر |

---

## خريطة التكامل الزمنية

```mermaid
gantt
    title خطة التكامل — Tareq Portfolio
    dateFormat  YYYY-MM-DD
    section File Storage
    ترحيل إلى Cloudinary      :2026-07-15, 14d
    تحديث رفع الملفات          :2026-07-20, 7d
    section Email
    إعداد Resend              :2026-08-01, 7d
    قالب البريد الإلكتروني    :2026-08-05, 5d
    section Security
    reCAPTCHA v3              :2026-08-15, 5d
    section Analytics
    تثبيت Plausible           :2026-09-01, 3d
```

---

## مبدأ التدهور الآمن (Graceful Degradation)

جميع التكاملات الخارجية مبنية على نمط **Feature Flag**:

```javascript
// نمط موحد لجميع التكاملات
const isEnabled = (feature) => {
  return !!process.env[`${feature.toUpperCase()}_ENABLED`];
};
```

- عند فشل خدمة خارجية ← لا يتأثر التطبيق الأساسي.
- تُسجَّل الأخطاء في `console.error` فقط.
- المستخدم النهائي لا يرى أي تأثير سلبي.
