# تقرير حادثة الإنتاج: 429 Too Many Requests (سبتمبر 2026)

> الهدف من هذا الملف: توثيق المشكلة والحل كخبرة مرجعية، حتى لا تتكرر.

## 1. ملخص الحادثة

- **التاريخ:** 2026-09-05
- **البيئة:** إنتاج — `tareq-api.onrender.com` + `tareq-frontend.onrender.com`
- **العرض للمستخدم:** رسالة `تعذر تحميل بعض الأقسام. تحقق من الاتصال ثم أعد المحاولة.` مع زر `إعادة المحاولة`، وأقسام فارغة (مشاريع مميزة، مقالات، مهارات، آراء العملاء).
- **السبب الحقيقي:** ليست مشكلة اتصال. الـ backend كان يرد `429 Too Many Requests` على كل endpoints العامة دفعة واحدة:
  - `GET /api/settings`
  - `GET /api/projects?limit=1`
  - `GET /api/projects?featured=true&limit=6`
  - `GET /api/blog?published=true&limit=3`
  - `GET /api/skills`
  - `GET /api/testimonials`
  - `POST /api/analytics/track`

## 2. الأسباب الجذرية (3 عوامل اجتمعت)

### 2.1 غياب `trust proxy` — bucket واحد مشترك لكل الزوار

- الملف: `backend/src/index.js` (قبل الإصلاح لم يكن فيه `app.set('trust proxy', 1)`).
- على Render كل الطلبات تأتي عبر Proxy مع `X-Forwarded-For`. بدون `trust proxy` يرى `express-rate-limit@8` نفس الـ IP للجميع.
- النتيجة: حدّ واحد عالمي يُستهلك من كل الزوار + health checks معاً، فيُحظر الجميع معاً.

### 2.2 الحد العالمي أضيق من استهلاك صفحة واحدة

- الإعداد القديم: `max: 100` لكل `15 دقيقة` على كل `/api/`.
- الصفحة الرئيسية وحدها تطلق ~8 طلبات متوازية:
  1. `frontend/src/app/page.tsx:50-55` — خمسة طلبات (`featured`, `skills`, `settings`, `blog`, `projects limit=1`)
  2. `frontend/src/components/TestimonialsSection.tsx:21` — واحد
  3. `frontend/src/components/Footer.tsx:14` — `settings` مكرر
  4. `frontend/src/components/ClientLayout.tsx:44` — `analytics/track`
- الحساب: `100 / 8 ≈ 12.5` زيارة فقط عالمياً كل 15 دقيقة تكفي لتعطيل الموقع للجميع.

### 2.3 الـ health checks كانت تستهلك الميزانية

- `render.yaml:13` يفحص `healthCheckPath: /api/health` دورياً.
- هذا المسار كان تحت `app.use('/api/', globalLimiter)` فيُخصم من نفس الـ 100.

## 3. الإصلاحات

### 3.1 Backend — `backend/src/index.js`

```js
app.set('trust proxy', 1);

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,                    // كان 100
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) =>
    req.method === 'OPTIONS' ||
    req.path === '/health' ||
    req.originalUrl === '/api/health' ||
    req.originalUrl?.startsWith('/api/health?'),
  message: { error: 'Too many requests, try again later' },
});
```

- الحدود الصارمة على الكتابة بقيت كما هي عن قصد: `login 5/15m` في `routes/auth.js`، و`contact 10/h` في `routes/messages.js`، و`lead 10/h` في `routes/chat.js`، و`track 30/min` في `routes/analytics.js`.

### 3.2 Frontend — مرونة ضد الفشل الجزئي

| الملف | التغيير | لماذا |
|---|---|---|
| `frontend/src/lib/api.ts` | إعادة محاولة لطلبات `GET` فقط على `429/502-504` (مرتان، backoff أسي مع احترام `Retry-After`) | امتصاص لحظات الذروة دون إزعاج المستخدم |
| `frontend/src/lib/api.ts` | Cache + dedupe لـ `settings.get()` لمدة 5 دقائق مع إبطال عند `update/remove` | الصفحة + الفوتر + الشات كانوا يطلبون `/settings` 2-3 مرات لنفس الزيارة |
| `frontend/src/app/page.tsx` | `Promise.all` → `Promise.allSettled` + زر يعيد الجلب داخلياً بدل `location.reload()` | فشل قسم واحد (429) كان يُفرغ الصفحة كلها ويعرض خطأ شاملاً |
| `frontend/src/app/about/page.tsx` | `Promise.all` → `Promise.allSettled` | نفس العلة: فشل واحد كان يمنع عرض القسمين الناجحين |
| `frontend/src/app/admin/dashboard/page.tsx` | `Promise.all` → `Promise.allSettled` | اللوحة كانت تسقط بالكامل على أي 429 |

ملاحظة: `categories/page.tsx` لم تُمس — طلباتها الداخلية فيها `.catch(() => [])` أصلاً.

## 4. كيف تم التحقق

1. `cd backend && npm test` — **64 passed** (سطر `DB connection lost` في السجل متوقع: اختبار متعمد لخطأ قاعدة البيانات).
2. `cd frontend && npx tsc --noEmit` — نظيف بدون أخطاء.
3. `cd frontend && npm run build` — نجح وولّد كل المسارات.
4. تجربة `supertest` على Limiter مصغر أثبتت: الطلب السادس `429`، والـ health يبقى `200` بعد تجاوز الحد، و IP مختلف عبر `X-Forwarded-For` يحصل على bucket مستقل (إثبات عمل `trust proxy`).

## 5. الدروس المستفادة (خبرة للمستقبل)

1. **أي API خلف Proxy يحتاج `trust proxy` قبل أي Rate Limit.** بدونه كل الحماية "لكل IP" تتحول لحماية "لكل العالم" — وهذا أخطر من غياب الحماية لأنه يعطّل الخدمة للجميع.
2. **احسب ميزانية الطلبات من الواجهة أولاً.** عدّ طلبات أهم صفحة (`8` هنا) واضربها في عدد الزوار المتوقع + الـ health checks + البوتات، ثم ضع الحد (هنا `1000` بدل `100`).
3. **استثنِ الـ health checks و `OPTIONS` من الـ Limiter دائماً.** فحوصات المنصة دورية ويجب ألا تستهلك حصة المستخدمين.
4. **فرّق بين القراءة والكتابة.** حدّ سخي للقراءة العامة + حدود صارمة للكتابة (login/contact/lead) — لا حدّ واحد للكل.
5. **`Promise.all` ممنوع لبيانات مستقلة.** أي `Promise.all` على أقسام مستقلة يحوّل فشلاً جزئياً (429 على قسم) إلى فشل كلي (صفحة فارغة). القاعدة: `allSettled` + عرض ما نجح + تحذير على ما فشل.
6. **أعد المحاولة فقط للقراءة.** الـ retry مسموح لـ `GET` (آمن التكرار)، ممنوع لـ `POST/PUT/DELETE` (قد يكرر الكتابة).
7. **احترم `Retry-After`.** عند `429` انتظر ما يطلبه السيرفر بدل التخمين.
8. **وحّد الطلبات المكررة.** `settings` كانت تُطلب 2-3 مرات في نفس الزيارة — cache قصير (5 دقائق) + dedupe للطلبات المتزامنة وفّر ~60% من هذا النوع.
9. **رسائل الخطأ يجب أن تصف الحقيقة.** `تحقق من الاتصال` كانت مضللة والمشكلة من السيرفر. رسالة أدق: `الخادم مشغول (429). أعد المحاولة بعد قليل.`
10. **لا تُدخل `database.sqlite` في الـ commit.** ملف ثنائي محلي تغيّر أثناء التشخيص وتم التراجع عنه (`git checkout -- database.sqlite`) — راجع `git status` قبل أي commit.

## 6. قائمة فحص قبل أي نشر قادم

- [ ] هل الـ backend خلف Proxy؟ إذن `trust proxy` مضبوط؟
- [ ] هل الـ health check مستثنى من الـ Limiter؟
- [ ] هل حد القراءة ≥ (طلبات أثقل صفحة × الزوار المتوقع) بهامش؟
- [ ] هل أي `Promise.all` جديد على بيانات مستقلة؟ استبدله بـ `allSettled`.
- [ ] هل أي retry جديد على `POST/PUT/DELETE`؟ احذفه.
- [ ] هل `git status` نظيف من ملفات ثنائية/محلية (`database.sqlite`, `logs/`، `.env`)؟

## 7. الملفات المعدلة في هذا الإصلاح

- `backend/src/index.js`
- `frontend/src/lib/api.ts`
- `frontend/src/app/page.tsx`
- `frontend/src/app/about/page.tsx`
- `frontend/src/app/admin/dashboard/page.tsx`

> خطوة النشر: `commit + push` ليعيد Render نشر الـ backend والـ frontend — الإنتاج لا يتأثر قبلها.

## 9. إصلاح الحرجة الثلاثة (نفس اليوم)

1. **seed آمن (`backend/src/config/seed.js`):** حُذفت كل `DELETE FROM` غير المشروطة (projects/categories/blog_posts/testimonials)، والإعدادات أصبحت `DO NOTHING` بدل `DO UPDATE`، والتقييمات الوهمية تُزرع فقط عندما يكون الجدول فارغاً. تم التحقق عملياً: تشغيل الـ seed مرتين على قاعدة مؤقتة أبقى تعديل المدير (`site_title=CUSTOM` + مشروع ومقيّم مخصص) بلا تكرار (projects ‏19→20 فقط من صف المدير نفسه).
2. **سر JWT (`backend/src/config/jwt.js` جديد + `authController.js` + `middleware/auth.js` + فحص إقلاع في `index.js`):** لا قيمة ثابتة بعد الآن — الإنتاج يرفض الإقلاع/التوقيع بدون `JWT_SECRET`، والتطوير يستخدم بديلاً واضحاً.
3. **الحفظ الدائم:** `DB_PATH` في `database.js` و`UPLOAD_DIR` عبر `config/paths.js` الجديد (مسار مطلق موحّد للرفع/العرض/الحذف + منع `../` في الحذف)، مع كتلة قرص موثقة ومعلقة في `render.yaml` تُفعّل مع خطة Starter. تنبيه صادق: الخطة المجانية بلا قرص دائم — بدون ترقية سيستمر خطر المسح عند إعادة النشر، لكن الـ seed الآمن يمنع المسح الذاتي عند كل إقلاع.

## 10. الجولة الثانية — نتائج المراجعة الشاملة (نفس اليوم)

- **Backend:** حدّ `chat/send` ‏(20/ساعة) ضد استنزاف Groq، تحقق `testimonials` (اسم 2-100، محتوى 10-1000، تقييم 1-5) + حدّ 10/ساعة، `WAL + busy_timeout=5000` ضد `SQLITE_BUSY`، رفض رسائل الشات الفارغة/الضخمة (>1000).
- **Frontend:** نموذج التقييم يبدأ نظيفاً عند كل فتح (+`role=status`)، فشل الشات يعرض بطاقة تواصل وزر نموذج التواصل بدل الطريق المسدود، `page=999` يُقوَّم تلقائياً وزر الفراغ يصفّر الصفحة في المشاريع/المدونة، خطوط OG لا تكسر المعاينات عند تعطل GitHub (fallback صامت + مهلة 8s)، مهلات 8-10s لجلب metadata والـ sitemap والـ OG، `remotePatterns` يُشتق من `NEXT_PUBLIC_API_URL`.
- **التحقق:** ‏64/64 backend، ‏tsc نظيف، ‏`npm run build` ناجح.

## 11. الجولة الثالثة — الدفعة الأمنية

- **الرفع:** الفلتر يتطلب الامتداد **و** الـ MIME معاً (كان `OR` يمرر ملفات متنكرة)، وSVG ممنوع (سكربتات من نفس النطاق)، وواجهة الرفع تقبل القائمة نفسها.
- **التواصل:** حدود الـ backend تطابق النموذج (اسم 2-100، رسالة 10-2000، موضوع 200، بريد 254) + حماية `updatePassword` من صف محذوف (404 بدل 500).
- **لوحات الإدارة:** الرسائل والتقييمات تعرض زر إعادة عند العطل بدل حالة "فارغ" المضللة.
- **التحقق:** ‏64/64 backend، ‏tsc نظيف.

## 8. ملحق: أخطاء CORS كانت قناعاً وليست السبب (نفس اليوم)

- **العرض:** `blocked by CORS policy: No 'Access-Control-Allow-Origin'` + `net::ERR_FAILED` على نفس الـ endpoints.
- **التحقق المباشر من الإنتاج لحظة الهدوء:**
  - `GET /api/settings` مع `Origin: https://tareq-frontend.onrender.com` → `200` مع `access-control-allow-origin` صحيح.
  - `OPTIONS /api/analytics/track` (preflight) → `204` مع كل ترويسات CORS صحيحة.
  - الاستنتاج: إعدادات CORS في `backend/src/index.js:38-48` سليمة، والمشكلة كانت عابرة.
- **تجربة محلية (`cors` + `express-rate-limit`):** رد `429` من الـ Express نفسه **يحمل** `ACAO` سليماً — إذن أخطاء CORS لا تصدر عن حدّنا، بل عن طبقة أمام Express (Cloudflare/Render: خنق الحافة، أو cold start بعد نوم الخدمة المجانية) ترد بلا ترويسات CORS، فيُظهرها المتصفح كـ CORS.
- **الدليل على أن الإصلاح لم يُنشر بعد:** ترويسة الإنتاج ما زالت `x-ratelimit-limit: 100` (وليست `1000`).
- **الدروس:**
  1. خطأ CORS على API كان يعمل من قبل = ابحث عن فشل عابر أمام الـ backend (نوم الخدمة، إعادة نشر، خنق الحافة)، لا تكسر إعدادات CORS السليمة.
  2. `net::ERR_FAILED` مع CORS = فشل على مستوى الاتصال/الحافة غالباً، وليس رفض صلاحيات.
  3. استثناء `/api/health` من الـ Limiter (قسم 3.1) يتيح ping خارجي دوري (مثل UptimeRobot) لمنع نوم الخدمة المجانية دون استهلاك حصة المستخدمين.
  4. `analytics/track` بـ `sendBeacon` يفشل بصمت ولا يكسر الصفحة — ضجيج الكونسول وحده لا يعني عطلاً وظيفياً.
