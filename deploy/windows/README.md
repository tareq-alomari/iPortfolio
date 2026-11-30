# نشر iPortfolio على Windows Server + `tareq.mixstoneksa.com`

دليل نشر هذا المشروع على **Windows Server** عبر **IIS (reverse proxy)** + **خدمات Windows (WinSW)**، مع النطاق الفرعي `tareq.mixstoneksa.com` خلف **Cloudflare**، وقاعدة **PostgreSQL** مثبّتة محلياً كخدمة Windows.

> قاعدة البيانات الآن **PostgreSQL** (`backend/src/config/database.js` يستخدم `pg.Pool` و`DATABASE_URL`). ملف `database.sqlite` القديم يُستخدم مرة واحدة فقط للترحيل، ثم يُحفظ كأرشيف خارج مجلد النشر.

---

## 1. المعمارية

```
المستخدم ──HTTPS──▶ Cloudflare ──HTTPS(Origin)──▶ IIS :443
                                                   │  URL Rewrite / ARR
                          ┌────────────────────────┼────────────────────────┐
                          ▼                        ▼                        ▼
                   /api/*  :5000             /uploads/* :5000          باقي المسارات :3000
                   Express + pg.Pool         ملفات الرفع            Next.js (SSR/RSC)
                          │
                          └── PostgreSQL 16 (Windows service, 127.0.0.1:5432)
```

- `5000` و`3000` و`5432` كلها محصورة على `127.0.0.1`؛ IIS هو نقطة الدخول الوحيدة.
- `TRUST_PROXY=2` (Cloudflare + ARR) وإلا سيحصل كل الزوار على نفس IP في حدّ المعدل → 429 جماعي.
- ملفات HTML ثابتة قديمة في `public/` يقدّمها الباكند أيضاً، لكن IIS يوجّه كل المسارات إلى Next.js.

### مجلدات السيرفر

```
C:\inetpub\iPortfolio\
├─ backend\              # كود الباكند + .env (+ سكربتات الترحيل/النسخ)
├─ frontend\             # كود الفرونت + .env.local + .next
├─ site\web.config       # جذر موقع IIS (قواعد التوجيه فقط)
├─ data\uploads\         # ملفات الرفع
├─ data\logs\            # سجلات WinSW
├─ backups\              # نسخ pg_dump (.dump)
└─ winsw\                # WinSW.exe + XMLs
```

استخدم `/` في مسارات `.env` على Windows (مثال `C:/inetpub/iPortfolio/data/uploads`)؛ Node يقبلها وتتجنّب مشاكل الهروب.

---

## 2. المتطلبات

- **Windows Server 2019/2022** بصلاحيات Administrator.
- **Node.js 22 LTS** (Next 16 يحتاج ≥ 20.9): `node -v`.
- **PostgreSQL 16** (أو ≥ 13 لـ `gen_random_uuid()`) من https://www.postgresql.org/download/windows/ — أثناء التثبيت اضبط كلمة مرور مستخدم `postgres` واحتفظ بها.
- **IIS** + **URL Rewrite 2.1** + **Application Request Routing 3.0**.
- **WinSW 2.12**: https://github.com/winsw/winsw/releases/download/v2.12.0/WinSW-x64.exe
- DNS تديره Cloudflare لاسم `mixstoneksa.com`، وعندك IP عام للسيرفر.

---

## 3. Cloudflare — DNS و SSL

1. **DNS → Records**:

   | Type | Name | Content | Proxy |
   |------|------|---------|-------|
   | A | `tareq` | `<PUBLIC_IP_OF_SERVER>` | Proxied ☁️ |

2. **SSL/TLS → Overview → Encryption mode**: **Full (strict)**.
3. **SSL/TLS → Origin Server → Create Certificate** للأسماء `tareq.mixstoneksa.com` و`mixstoneksa.com`، ثم:
   ```powershell
   openssl pkcs12 -export -out origin.pfx -inkey origin-key.pem -in origin.pem -passout pass:YOUR_PASSWORD
   certutil -importPFX My .\origin.pfx /p YOUR_PASSWORD
   ```
4. IIS: binding `https` بـ hostname `tareq.mixstoneksa.com` مع **Require SNI** وشهادة Cloudflare Origin، وbinding `http` على المنفذ 80.
5. **Edge Certificates** → فعّل **Always Use HTTPS**. HSTS بعد التأكد من كل الأقسام.

> إن تعذّرت شهادة Origin، استخدم **Full** مؤقتاً وسجّلها كخطر يجب إغلاقه.

---

## 4. PostgreSQL وملفات البيئة

### 4.1 إنشاء قاعدة ومستخدم مخصص

من PowerShell (أو pgAdmin):

```powershell
# المسار الافتراضي: C:\Program Files\PostgreSQL\16\bin\psql.exe
& 'C:\Program Files\PostgreSQL\16\bin\psql.exe' -U postgres -c "CREATE USER tareq_portfolio WITH PASSWORD 'STRONG_DB_PASSWORD';"
& 'C:\Program Files\PostgreSQL\16\bin\psql.exe' -U postgres -c "CREATE DATABASE tareq_portfolio OWNER tareq_portfolio;"
```

استبدل `STRONG_DB_PASSWORD` بكلمة قوية، ولا تستخدم كلمة `postgres` الافتراضية.

### 4.2 ملفات المشروع والبيئة

```powershell
git clone https://github.com/tareq-alomari/tareq-alomari.dev.git C:\inetpub\iPortfolio
cd C:\inetpub\iPortfolio
mkdir data\uploads, data\logs, backups, winsw, site
Copy-Item deploy\windows\backend.env.example backend\.env
Copy-Item deploy\windows\frontend.env.local.example frontend\.env.local
```

> استبدل رابط المستودع بالفعلي إن اختلف. `.env`/`.env.local` مستبعدان من Git — **لا ترفعهما**.

`backend\.env`:

| المتغير | القيمة |
|---------|--------|
| `NODE_ENV` | `production` |
| `PORT` | `5000` |
| `TRUST_PROXY` | `2` |
| `DATABASE_URL` | `postgresql://tareq_portfolio:STRONG_DB_PASSWORD@localhost:5432/tareq_portfolio` |
| `DB_POOL_MAX` | `10` |
| `UPLOAD_DIR` | `C:/inetpub/iPortfolio/data/uploads` |
| `FRONTEND_URL` | `https://tareq.mixstoneksa.com` |
| `JWT_SECRET` | عشوائي قوي |
| `GROQ_API_KEY` | حقيقي وإلا الشات معطّل |
| `PG_DUMP` / `PG_RESTORE` | المسار الكامل لـ `pg_dump.exe` / `pg_restore.exe` |

توليد JWT:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

`frontend\.env.local`:

| المتغير | القيمة |
|---------|--------|
| `NEXT_PUBLIC_API_URL` | `https://tareq.mixstoneksa.com/api` |
| `NEXT_PUBLIC_SITE_URL` | `https://tareq.mixstoneksa.com` |
| `API_URL_SERVER` | `http://127.0.0.1:5000/api` ← يمنع الاتصال بالنطاق العام من السيرفر (hairpin) |

> `NEXT_PUBLIC_*` تُخبز وقت **البناء**؛ غيّرها قبل `npm run build` وأعد البناء بعد أي تعديل.

---

## 5. التثبيت والبناء

```powershell
cd C:\inetpub\iPortfolio\backend
npm ci
npm run migrate
```

### ترحيل بيانات SQLite القديمة (مرة واحدة فقط)

انسخ `database.sqlite` القديم إلى `C:\inetpub\iPortfolio\database.sqlite` ثم:

```powershell
npm run migrate:sqlite
```

السكربت:
- يقرأ كل الجداول (19 مشروعاً، 4 مقالات، 30 مهارة، …) ويحوّل `0/1` إلى `BOOLEAN` والتواريخ إلى `TIMESTAMPTZ`.
- يستخدم `ON CONFLICT DO NOTHING`، لذلك إعادة تشغيله آمنة ولا تضاعف البيانات.
- يطبع عدد الصفوف المُدرجة/المتجاوزة لكل جدول. تحقق من الأعداد قبل المتابعة.

ثم:

```powershell
npm run seed       # آمن: لم يعد يحذف المشاريع/المقالات
cd ..\frontend
npm ci
npm run build
```

> `npm ci` في الـ backend يثبّت `sqlite`/`sqlite3` كـ devDependencies فقط لسكربت الترحيل؛ لا حاجة لهما وقت التشغيل.

بعد أول دخول للوحة التحكم: **غيّر كلمة `admin` الافتراضية فوراً**.

---

## 6. IIS

1. مستوى السيرفر → **Application Request Routing Cache** → **Server Proxy Settings** → فعّل **Enable proxy** → Apply.
2. Site جديد: Name `iPortfolio`، Physical path `C:\inetpub\iPortfolio\site`، Binding `http` على `tareq.mixstoneksa.com` (و`https` بالشهادة).
3. انسخ [`web.config`](./web.config) إلى `C:\inetpub\iPortfolio\site\web.config`.

الترتيب: `/api/*` و`/uploads/*` ← الباكند، وباقي المسارات ← Next.js. `preserveHost` يمنع Next من إخراج روابط `127.0.0.1`.

---

## 7. الخدمات (WinSW)

```powershell
Copy-Item C:\path\to\WinSW-x64.exe C:\inetpub\iPortfolio\winsw\WinSW-x64.exe
powershell -ExecutionPolicy Bypass -File deploy\windows\install-services.ps1 -WinSwPath C:\inetpub\iPortfolio\winsw\WinSW-x64.exe
```

يثبّت `iportfolio-api` و`iportfolio-web` على **Automatic** مع إعادة تشغيل عند الفشل.

إدارة يدوية:

```powershell
C:\inetpub\iPortfolio\winsw\iportfolio-web.exe stop
C:\inetpub\iPortfolio\winsw\iportfolio-api.exe stop
C:\inetpub\iPortfolio\winsw\iportfolio-api.exe start
C:\inetpub\iPortfolio\winsw\iportfolio-web.exe start
```

---

## 8. التحقق

```powershell
powershell -ExecutionPolicy Bypass -File deploy\windows\verify-deployment.ps1
```

يفحص `/api/health` محلياً وعاماً، الصفحة الرئيسية، و`sitemap.xml`.

تحقق إضافي من PostgreSQL:

```powershell
& 'C:\Program Files\PostgreSQL\16\bin\psql.exe' "postgresql://tareq_portfolio:PASSWORD@localhost:5432/tareq_portfolio" -c "SELECT 'projects' t, count(*) FROM projects UNION ALL SELECT 'blog_posts', count(*) FROM blog_posts UNION ALL SELECT 'skills', count(*) FROM skills;"
```

يدوياً: `/`، `/projects`، `/blog`، `/about`، `/contact`، `/admin`، صورة `/uploads/`، الشات، وترويسة `RateLimit-Limit: 1000`. تأكد أن `/api-docs` **غير** متاح في الإنتاج.

---

## 9. النسخ الاحتياطي (pg_dump)

[`backend/scripts/backup-db.js`](../../backend/scripts/backup-db.js) ينشئ نسخة **custom-format** عبر `pg_dump` ويتحقق من قابليتها للقراءة بـ `pg_restore -l`، ثم يحذف النسخ الأقدم من 7 أيام. يقرأ `DATABASE_URL` و`PG_DUMP`/`PG_RESTORE` من `backend\.env`.

```powershell
$action = New-ScheduledTaskAction -Execute 'C:\Program Files\nodejs\node.exe' -Argument 'C:\inetpub\iPortfolio\backend\scripts\backup-db.js'
$trigger = New-ScheduledTaskTrigger -Daily -At '03:00'
Register-ScheduledTask -TaskName 'iPortfolio DB Backup' -Action $action -Trigger $trigger -User 'SYSTEM' -RunLevel Highest
```

> إن كان `pg_dump.exe` خارج PATH، اضبط `PG_DUMP` و`PG_RESTORE` في `backend\.env` بالمسار الكامل.

الاستعادة:

```powershell
# أوقف الخدمتين أولاً
& 'C:\Program Files\PostgreSQL\16\bin\pg_restore.exe' --clean --if-exists --dbname="postgresql://tareq_portfolio:PASSWORD@localhost:5432/tareq_portfolio" "C:\inetpub\iPortfolio\backups\database_XXXX.dump"
```

ثم شغّل الخدمات وتحقق.

---

## 10. التحديث والتراجع

**تحديث آمن:** أوقف `iportfolio-web` → `git pull` → `npm ci` في `backend` و`frontend` → `npm run migrate && npm run seed` (كلاهما غير مدمّر الآن) → `npm run build` → شغّل الخدمة وتحقق.

**تراجع:** أوقف الخدمتين → استعد نسخة `pg_restore` (الخطوة 9) → `git checkout <SHA>` وأعد البناء، أو استعد مجلدات الكود مع الإبقاء على بيانات Postgres (الموجودة في `C:\Program Files\PostgreSQL\16\data` أو مسار بياناتك) → شغّل وتحقق.

> لا تعتمد على `DELETE`/`TRUNCATE` للتراجع؛ `pg_restore` هو آلية التراجع المعتمدة للبيانات.

---

## 11. استكشاف الأخطاء

| العَرَض | السبب | الحل |
|--------|-------|------|
| 502/500 من IIS | ARR غير مفعّل أو الخدمة لا تستمع | فعّل Server Proxy، راجع `data\logs` و`netstat -ano | findstr :5000` |
| 429 لكل الزوار | `TRUST_PROXY` أقل من 2 | اضبطه على `2` وأعد تشغيل `iportfolio-api` |
| `DATABASE_URL is required` | المتغير غير موجود في `backend\.env` | أضفه وأعد تشغيل الخدمة |
| `password authentication failed` | كلمة مستخدم Postgres خاطئة | صحّح `DATABASE_URL` أو استخدم `psql` للتحقق |
| `relation ... does not exist` | لم يُشغّل `npm run migrate` | شغّله قبل بدء الخدمة |
| حلقة إعادة توجيه / mixed content | SSL mode أو binding HTTPS ناقص | Full (strict) + شهادة Origin + Always Use HTTPS |
| روابط OnRender في الصفحة | `NEXT_PUBLIC_*` قديمة مُخبوزة | عدّل `.env.local` وأعد `npm run build` |
| صور `/uploads/` 404 | `remotePatterns` من `NEXT_PUBLIC_API_URL` خاطئ | تأكد من رابط API العام وأعد البناء |

---

## 12. تحذيرات معروفة

- `render.yaml` و`docker-compose.yml` يستخدمان PostgreSQL أيضاً؛ Docker للتطوير المحلي فقط، لا للسيرفر.
- `database.sqlite` لم يعد يُقرأ وقت التشغيل — احتفظ به كأرشيف خارج مجلد النشر بعد التأكد من الترحيل.
- `package.json` في جذر المستودع قديم (mongoose/cloudinary) وغير مستخدم؛ التثبيت من `backend/` و`frontend/`.

---

> **حالة التحقق:** الكود والسكربتات رُاجعت واختُبرت على PostgreSQL محلي (شغّل `npm run migrate` + الترحيل + النسخ). خطوات IIS/Cloudflare/الشهادة/DNS على السيرفر تحتاج تنفيذاً مباشراً لديك.
