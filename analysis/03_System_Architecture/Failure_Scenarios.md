# 04 - سيناريوهات الأعطال والإجراءات اليدوية (Failure Scenarios & Manual Fallbacks)

## مقدمة

توثق هذه الوثيقة **6 سيناريوهات عطل محتملة** في نظام Portfolio طارق العمري، مع علامات الإنذار المبكر والإجراءات اليدوية الواجب اتباعها عند حدوثها. الهدف هو ضمان استمرارية الخدمة وتقليل وقت التعطل (Downtime).

---

## سيناريو 01: فقدان الاتصال بقاعدة البيانات (Database Connection Lost)

```mermaid
flowchart TD
    TRIGGER["توقف استجابة قاعدة البيانات"] --> DETECT["كشف العطل"]
    DETECT --> SIGNS["علامات الإنذار المبكر"]
    SIGNS --> S1["الموقع يعرض: 500 Internal Server Error"]
    SIGNS --> S2["سجلات الخادم: ETIMEDOUT / ECONNREFUSED"]
    SIGNS --> S3["سجلات pg Pool: error event"]
    SIGNS --> S4["خطأ: 'Connection pool exhausted'"]

    DETECT --> CHECKLIST["إجراءات التشخيص"]
    CHECKLIST --> C1["1. التحقق من خدمة PostgreSQL:<br/>systemctl status postgresql"]
    CHECKLIST --> C2["2. اختبار الاتصال:<br/>psql -U tareq -d portfolio_db -h localhost"]
    CHECKLIST --> C3["3. التحقق من DATABASE_URL في .env"]
    CHECKLIST --> C4["4. التحقق من اتصال الشبكة:<br/>ping localhost:5432"]
    CHECKLIST --> C5["5. التحقق من max_connections في pg"]

    CHECKLIST --> ACTION["الإجراء اليدوي"]
    ACTION --> A1{"PostgreSQL يعمل؟"}
    A1 -->|"لا"| A2["بدء الخدمة:<br/>sudo systemctl start postgresql"]
    A2 --> A3["التحقق من السجلات:<br/>sudo journalctl -u postgresql -n 50"]
    A3 --> A4{"بدأ بنجاح؟"}
    A4 -->|"لا"| A5["فحص disk space:<br/>df -h"]
    A5 --> A6{"مساحة ممتلئة؟"}
    A6 -->|"نعم"| A7["تنظيف المساحة:<br/>docker system prune / logrotate"]
    A6 -->|"لا"| A8["إعادة تشغيل الخادم:<br/>sudo reboot"]
    A4 -->|"نعم"| A9["إعادة تشغيل تطبيق Express:<br/>pm2 restart portfolio-api"]

    A1 -->|"نعم"| B1["اختبار pg_hba.conf<br/>الإعدادات"]
    B1 --> B2["التحقق من max_connections<br/>في postgresql.conf"]
    B2 --> B3["زيادة max_connections<br/>إذا لزم الأمر"]
    B3 --> B4["إعادة تحميل الإعدادات:<br/>pg_ctl reload"]
```

**الوقت المقدر للاسترداد**: 5-15 دقيقة

**ملاحظات ما بعد العطل**:
- إضافة `pool.on('error')` الحالي يسجل الأخطاء لكن لا يعيد الاتصال – تحسين مستقبلي: إعادة محاولة تلقائية (Retry Logic)
- إعداد **قراءة نسخة احتياطية (Read Replica)** غير مطلوب حالياً (مشروع صغير)

---

## سيناريو 02: فشل رفع الملف (File Upload Fails)

```mermaid
flowchart TD
    TRIGGER["المشرف يحاول رفع صورة ← تفشل العملية"] --> DETECT
    DETECT["كشف العطل"]
    DETECT --> S1["علامات: الملف لا يظهر في uploads/"]
    DETECT --> S2["علامات: خطأ Multer في سجلات الخادم"]
    DETECT --> S3["علامات: خطأ 'File too large' أو 'Invalid file type'"]

    DETECT --> CHECK["التشخيص"]
    CHECK --> C1["1. التحقق من وجود مجلد uploads/<br/>ls -la"]
    CHECK --> C2["2. التحقق من صلاحيات الكتابة<br/>ls -ld uploads/"]
    CHECK --> C3["3. التحقق من حجم الملف<br/>(حد Multer: 5MB)"]
    CHECK --> C4["4. التحقق من نوع الملف<br/>(jpg, png, gif, webp, svg, pdf فقط)"]

    CHECK --> ACTION["الإجراء اليدوي"]
    ACTION --> A1{"المجلد موجود؟"}
    A1 -->|"لا"| A2["إنشاء المجلد:<br/>mkdir -p uploads"]
    A2 --> A3["تعيين الصلاحيات:<br/>chmod 755 uploads"]
    A1 -->|"نعم"| A4{"صلاحيات<br/>صحيحة؟"}
    A4 -->|"لا"| A5["تغيير الصلاحيات:<br/>chown -R node:node uploads/<br/>chmod 755 uploads/"]
    A4 -->|"نعم"| A6{"الحجم ضمن<br/>الحد المسموح؟"}
    A6 -->|"لا"| A7["ضغط الصورة<br/>أو رفع ملف أقل من 5MB"]
    A6 -->|"نعم"| A8{"نوع الملف<br/>مسموح؟"}
    A8 -->|"لا"| A9["تحويل الملف إلى<br/>jpg/png/webp"]
    A8 -->|"نعم"| A10["فحص مساحة القرص:<br/>df -h"]
    A10 --> A11{"مساحة<br/>كافية؟"}
    A11 -->|"لا"| A12["تنظيف ملفات قديمة<br/>أو زيادة مساحة التخزين"]
    A11 -->|"نعم"| A13["إعادة تشغيل الخادم:<br/>pm2 restart portfolio-api"]
```

**الوقت المقدر للاسترداد**: 5-10 دقائق

**إجراء وقائي**:
- مراقبة دورية لمساحة `uploads/` (cron job أسبوعي)
- ضغط الصور تلقائياً قبل الرفع (sharp أو imagemagick)
- تفعيل حد أقصى للمجلد (quota)

---

## سيناريو 03: تجاوز حد الطلبات (Rate Limit Exceeded)

```mermaid
flowchart TD
    TRIGGER["مستخدم (أو بوت) يرسل طلبات كثيرة ← 429 Too Many Requests"] --> DETECT
    DETECT --> S1["علامات: استجابة HTTP 429"]
    DETECT --> S2["علامات: خطأ 'Rate limit exceeded, try again later'"]
    DETECT --> S3["علامات: ازدياد مفاجئ في سجلات nginx/express"]

    DETECT --> CHECK["التشخيص"]
    CHECK --> C1["1. التحقق من سجلات nginx (إن وجد)"]
    CHECK --> C2["2. التحقق من IP المصدر (محاولة تكرار؟)"]
    CHECK --> C3["3. التحقق من نمط الطلبات (بوت؟ هجوم؟ مستخدم شرعي؟)"]

    CHECK --> ACTION["الإجراء اليدوي"]
    ACTION --> A1{"من المستخدم<br/>المتسبب؟"}
    A1 -->|"بوت/هجوم"| A2["حظر IP في nginx:<br/>deny IP_ADDRESS;"]
    A2 --> A3["إضافة قاعدة iptables:<br/>iptables -A INPUT -s IP -j DROP"]
    A2 --> A4["إضافة Fail2Ban jail جديد"]
    A1 -->|"مستخدم شرعي"| A5["زيادة حد rate limit مؤقتاً"]
    A5 --> A6["التحقق من تحسين Frontend<br/>(تقليل الطلبات)"]
    A1 -->|"غير معروف"| A7["مراقبة لمدة 5 دقائق"]
    A7 --> A8{"تكرر<br/>العطل؟"}
    A8 -->|"نعم"| A2
    A8 -->|"لا"| A9["لا إجراء، مراقبة فقط"]
```

**ملاحظة حالية**: النظام لا يطبق rate limiting في الوقت الحالي. يوصى بإضافة `express-rate-limit` كـ middleware:

```javascript
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 دقيقة
  max: 100, // حد عام
});
app.use('/api/', limiter);
```

**الوقت المقدر للاسترداد**: 2-5 دقائق مع الإعداد المسبق

**إجراء وقائي**:
- إضافة rate limiting عام لكل `/api/*`
- Rate limit أشد لـ `/api/messages` (منع سبام)
- Rate limit أشد لـ `/api/auth/login` (منع هجمات القوة العمياء)

---

## سيناريو 04: الحاجة لتدوير مفتاح JWT (JWT Secret Rotation)

```mermaid
flowchart TD
    TRIGGER["تسريب محتمل لـ JWT_SECRET<br/>أو مراجعة أمنية دورية"] --> DETECT
    DETECT --> S1["علامات: الشك بتسريب متغير JWT_SECRET"]
    DETECT --> S2["علامات: انتهاء صلاحية التوكن الحالي"]
    DETECT --> S3["علامات: سياسة أمنية تتطلب تدوير دوري"]

    DETECT --> CHECK["التشخيص"]
    CHECK --> C1["1. التحقق من .env الحالي"]
    CHECK --> C2["2. التحقق من عدد التوكنات الصادرة"]
    CHECK --> C3["3. التأكد من عدم وجود مستخدمين نشطين"]

    CHECK --> ACTION["الإجراء اليدوي"]
    ACTION --> A1["توليد مفتاح جديد:<br/>openssl rand -base64 32"]
    A1 --> A2["تحديث .env:<br/>JWT_SECRET=new_secret_key"]
    A2 --> A3["إعادة تشغيل الخادم:<br/>pm2 restart portfolio-api"]
    A3 --> A4["جميع التوكنات الحالية تصبح غير صالحة"]
    A4 --> A5["المشرف يحتاج إعادة تسجيل دخول"]
    A5 --> A6["اختبار تسجيل الدخول"]
    A6 --> A7{"الاختبار<br/>ناجح؟"}
    A7 -->|"نعم"| A8["إخطار المشرف بتغيير المفتاح"]
    A7 -->|"لا"| A9["التحقق من JWT_SECRET الجديد<br/>في ملف .env"]
    A9 --> A10["التحقق من process.env.JWT_SECRET<br/>في index.js"]
    A10 --> A11["التحقق من jsonwebtoken.sign/verify<br/>تستخدم نفس secret"]
```

**الجدول الزمني الموصى به للتدوير**: كل 90 يوماً أو فور الاشتباه بالتسريب

**الوقت المقدر للاسترداد**: 5 دقائق

**إجراء وقائي**:
- عدم تخزين JWT_SECRET في الكود (موجود في .env – مقبول)
- استخدام قيم قوية: `openssl rand -base64 32`
- تسجيل audit log لتغيير المفتاح
- الاحتفاظ بمفتاح قديم لفترة انتقالية (grace period) للتوكنات الصادرة قبل التدوير

---

## سيناريو 05: فشل بناء الواجهة الأمامية (Frontend Build Fails)

```mermaid
flowchart TD
    TRIGGER["تشغيل npm run build ← فشل مع أخطاء"] --> DETECT
    DETECT --> S1["علامات: خطأ TypeScript (TS2304, TS2322)"]
    DETECT --> S2["علامات: خطأ ESLint"]
    DETECT --> S3["علامات: خطأ Tailwind (كلاس غير موجود)"]
    DETECT --> S4["علامات: خطأ Module not found"]
    DETECT --> S5["علامات: ضعف الذاكرة (JavaScript heap out of memory)"]

    DETECT --> CHECK["التشخيص"]
    CHECK --> C1["1. قراءة سجل الخطأ كاملاً:<br/>npm run build 2>&1 | tail -50"]
    CHECK --> C2["2. تحديد نوع الخطأ (TS/ESLint/Tailwind/Memory)"]
    CHECK --> C3["3. البحث عن الخطأ في Google/GitHub"]

    CHECK --> ACTION{"نوع الخطأ"}

    ACTION -->|"TypeScript"| TS["إجراء TypeScript"]
    TS --> TS1["تشغيل: npx tsc --noEmit<br/>لتحديد الأخطاء"]
    TS1 --> TS2["إصلاح الأنواع الخاطئة"]
    TS2 --> TS3["إضافة // @ts-expect-error<br/>للحالات المستعصية (مؤقتاً)"]
    TS3 --> TS4["إعادة البناء"]

    ACTION -->|"ESLint"| ESLINT["إجراء ESLint"]
    ESLINT --> ES1["تشغيل: npm run lint<br/>لتحديد الأخطاء"]
    ES1 --> ES2["إصلاح التحذيرات:<br/>npx next lint --fix"]
    ES2 --> ES3["تعطيل القاعدة مؤقتاً في eslint.config"]

    ACTION -->|"Module"| MOD["إجراء الوحدات"]
    MOD --> MOD1["حذف node_modules وإعادة التثبيت:<br/>rm -rf node_modules && npm install"]
    MOD1 --> MOD2["مسح ذاكرة Next.js المخبأة:<br/>rm -rf .next"]
    MOD2 --> MOD3["إعادة البناء:<br/>npm run build"]

    ACTION -->|"Memory"| MEM["إجراء الذاكرة"]
    MEM --> MEM1["زيادة حد الذاكرة:<br/>NODE_OPTIONS='--max-old-space-size=4096' npm run build"]
    MEM1 --> MEM2["تقليل عدد الصفحات المولدة في build"]

    MEM2 --> FINAL["اختبار البناء"]
    TS4 --> FINAL
    ES3 --> FINAL
    MOD3 --> FINAL
    FINAL --> OK{"البناء<br/>ناجح؟"}
    OK -->|"نعم"| DEPLOY["نشر الإصدار الجديد"]
    OK -->|"لا"| DEBUG["تحليل أعمق للخطأ<br/>أو استشارة المطور"]
```

**الوقت المقدر للاسترداد**: 15-30 دقيقة (حسب تعقيد الخطأ)

**إجراء وقائي**:
- تشغيل `npm run lint` بانتظام أثناء التطوير
- تحديث TypeScript و Tailwind بانتظام (مع اختبار)
- استخدام `next build` في CI pipeline لاكتشاف الأخطاء مبكراً
- مراقبة استخدام الذاكرة في VPS وإضافة swap إذا لزم الأمر

---

## سيناريو 06: تعطل الخادم الخلفي (Backend Crashes)

```mermaid
flowchart TD
    TRIGGER["توقف تطبيق Express عن العمل"] --> DETECT
    DETECT --> S1["علامات: 502 Bad Gateway"]
    DETECT --> S2["علامات: 503 Service Unavailable"]
    DETECT --> S3["علامات: pm2 status shows 'errored'"]
    DETECT --> S4["علامات: port 5000 غير مشغول:<br/>ss -tlnp | grep 5000"]

    DETECT --> CHECK["التشخيص"]
    CHECK --> C1["1. التحقق من pm2 status"]
    CHECK --> C2["2. عرض آخر 50 سطراً من السجلات:<br/>pm2 logs portfolio-api --lines 50"]
    CHECK --> C3["3. التحقق من المنفذ:<br/>ss -tlnp | grep 5000"]
    CHECK --> C4["4. التحقق من متغيرات البيئة:<br/>cat .env | grep -v SECRET"]

    CHECK --> ACTION{"سبب العطل"}

    ACTION -->|"استثناء غير معالج<br/>(uncaughtException)"| UE["إجراء الاستثناء"]
    UE --> UE1["مراجعة السجلات لتحديد مكان الخطأ"]
    UE1 --> UE2["إصلاح الكود وإعادة التشغيل:<br/>pm2 restart portfolio-api"]
    UE2 --> UE3["إضافة process.on('uncaughtException')<br/>للتسجيل ومنع الانهيار"]

    ACTION -->|"ذاكرة غير كافية<br/>(OOM)"| OOM["إجراء الذاكرة"]
    OOM --> OOM1["التحقق من ذاكرة الخادم:<br/>free -h"]
    OOM1 --> OOM2["التحقق من pm2 max_memory_restart:<br/>pm2 show portfolio-api"]
    OOM2 --> OOM3["زيادة حد الذاكرة:<br/>pm2 start src/index.js --max-memory-restart 512M"]
    OOM3 --> OOM4["ترقية VPS إذا لزم الأمر"]

    ACTION -->|"خطأ قاعدة بيانات<br/>غير معالج"| DBERR["إجراء خطأ DB"]
    DBERR --> DBERR1["التحقق من اتصال قاعدة البيانات"]
    DBERR1 --> DBERR2["إصلاح الاتصال ← إعادة التشغيل"]
    DBERR2 --> DBERR3["إضافة middleware للخطأ:<br/>app.use( (err, req, res, next) => { ... })"]

    ACTION -->|"منفذ مشغول<br/>(EADDRINUSE)"| PORT["إجراء المنفذ"]
    PORT --> PORT1["قتل العملية القديمة:<br/>fuser -k 5000/tcp"]
    PORT1 --> PORT2["إعادة التشغيل:<br/>pm2 start src/index.js"]

    UE3 --> FINAL["اختبار الصحة:<br/>curl http://localhost:5000/api/health"]
    OOM4 --> FINAL
    DBERR3 --> FINAL
    PORT2 --> FINAL
    FINAL --> OK{"الاستجابة<br/>200 OK؟"}
    OK -->|"نعم"| MONITOR["مراقبة لمدة 5 دقائق"]
    OK -->|"لا"| DIAGNOSE["تشخيص أعمق<br/>أو استعادة من نسخة احتياطية"]
```

**الوقت المقدر للاسترداد**: 5-15 دقيقة

**إجراء وقائي (هام)**:
- استخدام **PM2** مع `--watch` لإعادة التشغيل التلقائي عند التغيير
- إضافة **Health Check endpoint**: `GET /api/health` → `{ status: 'ok' }`
- إعداد **Process Manager** مع `max_memory_restart` لإعادة التشغيل عند تسرب الذاكرة
- إضافة **Global Error Handler Middleware** لالتقاط جميع الاستثناءات:
```javascript
app.use((err, req, res, next) => {
  console.error('[Unhandled Error]', err);
  res.status(500).json({ error: 'Internal server error' });
});
```
- إعداد **Log Rotation** عبر PM2 لمنع امتلاء القرص بسجلات الأعطال
- استخدام **Upstart/Systemd** لضمان إعادة تشغيل التطبيق تلقائياً بعد إعادة تشغيل الخادم

**ملخص أوقات الاسترداد المتوقعة**:

| السيناريو | وقت الاسترداد | مستوى الخطورة |
|-----------|---------------|---------------|
| فقدان اتصال DB | 5-15 دقيقة | عالي |
| فشل رفع ملف | 5-10 دقائق | متوسط |
| تجاوز rate limit | 2-5 دقائق | منخفض |
| تدوير JWT secret | 5 دقائق | منخفض |
| فشل بناء Frontend | 15-30 دقيقة | متوسط |
| تعطل Backend | 5-15 دقيقة | عالي |
