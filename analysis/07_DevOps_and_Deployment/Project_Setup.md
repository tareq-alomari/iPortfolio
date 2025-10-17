# إعداد بيئة التطوير المحلية

> **آخر تحديث:** يوليو 2026  
> **المشروع:** Tareq Al-Omari Portfolio — موقع شخصي مع مدونة ونظام إدارة محتوى

---

## 1. المتطلبات الأساسية (Prerequisites)

| الأداة | الإصدار المطلوب | ملاحظات |
|--------|------------------|---------|
| Node.js | ≥ 20.0.0 | يُفضَّل استخدام LTS |
| PostgreSQL | ≥ 16 | قيد التشغيل محلياً على المنفذ `5432` |
| npm / pnpm | npm 10+ / pnpm 9+ | يُوصى بـ pnpm للسرعة |
| Git | أحدث إصدار | — |
| Docker (اختياري) | ≥ 24 | لتشغيل PostgreSQL عبر حاوية |

```bash
# التحقق من الإصدارات
node --version   # v20.x فما فوق
npm --version    # 10.x فما فوق
psql --version   # 16.x فما فوق
git --version    # 2.40.x فما فوق
```

---

## 2. استنساخ المستودع

```bash
git clone https://github.com/tareqalomari/portfolio.git
cd portfolio
```

هيكل المستودع:

```
portfolio/
├── frontend/          # Next.js App
├── backend/           # Express.js API
├── docker-compose.yml # حاويات التطوير (اختياري)
├── README.md
└── analysis/          # وثائق التحليل
```

---

## 3. تثبيت الاعتماديات

### الواجهة الأمامية (Frontend)

```bash
cd frontend
npm install          # أو pnpm install
```

### الواجهة الخلفية (Backend)

```bash
cd ../backend
npm install          # أو pnpm install
```

> **ملاحظة:** في حال استخدام `pnpm`، تأكد من وجود ملف `pnpm-lock.yaml` في كلا المجلدين.

---

## 4. إعداد قاعدة البيانات

### 4.1 إنشاء قاعدة البيانات

```bash
# الاتصال بـ PostgreSQL
sudo -u postgres psql

# إنشاء قاعدة البيانات والمستخدم
CREATE DATABASE portfolio_db;
CREATE USER portfolio_user WITH ENCRYPTED PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE portfolio_db TO portfolio_user;
\c portfolio_db
GRANT ALL ON SCHEMA public TO portfolio_user;
\q
```

### 4.2 تشغيل الترحيلات (Migrations)

```bash
cd backend
npx prisma migrate dev   # إذا كان المشروع يستخدم Prisma
# أو
npx sequelize db:migrate # إذا كان يستخدم Sequelize
# أو
npm run migrate          # النص البرمجي المخصص في package.json
```

### 4.3 إدخال البيانات الأولية (Seed)

```bash
npm run seed
```

سيدخل هذا الأمر بيانات تجريبية:
- مستخدم مدير (admin@tareqalomari.dev / password123)
- 3-5 مشاريع نموذجية
- 5-10 مقالات في المدونة
- رسائل تجريبية في قسم التواصل

---

## 5. المتغيرات البيئية (Environment Variables)

### الواجهة الخلفية — ملف `.env`

```env
# الملف: backend/.env

NODE_ENV=development
PORT=4000

# قاعدة البيانات
DATABASE_URL=postgresql://portfolio_user:your_secure_password@localhost:5432/portfolio_db

# JWT للمصادقة
JWT_SECRET=dev_jwt_secret_key_change_in_production
JWT_EXPIRES_IN=7d

# رفع الملفات (Cloudinary أو أي خدمة أخرى)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# البريد الإلكتروني (لتلقي رسائل التواصل)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# CORS
FRONTEND_URL=http://localhost:3000
```

### الواجهة الأمامية — ملف `.env.local`

```env
# الملف: frontend/.env.local

NEXT_PUBLIC_API_URL=http://localhost:4000/api
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_GA_ID=   # اختياري — Google Analytics
```

> **تنبيه أمني:** لا تقم مطلقاً بإضافة ملفات `.env` إلى المستودع. أضفها إلى `.gitignore`.

---

## 6. تشغيل الخوادم

### تشغيل الخادم الخلفي (Backend)

```bash
cd backend
npm run dev
```

```
🚀 Server running on http://localhost:4000
📦 API docs: http://localhost:4000/api-docs
```

### تشغيل الخادم الأمامي (Frontend)

```bash
cd frontend
npm run dev
```

```
▲ Next.js 15.x
- Local: http://localhost:3000
```

### الواجهة الأمامية — خريطة المسارات

```mermaid
graph LR
    A[المتصفح] --> B["localhost:3000"]
    B --> C["/ — الصفحة الرئيسية"]
    B --> D["/projects — المشاريع"]
    B --> E["/blog — المدونة"]
    B --> F["/contact — التواصل"]
    B --> G["/admin — لوحة التحكم"]
    G --> H["API: localhost:4000/api"]
```

---

## 7. حل المشكلات الشائعة (Troubleshooting)

| المشكلة | السبب المحتمل | الحل |
|---------|---------------|------|
| `Port 3000 already in use` | منفذ Next.js مشغول | `kill $(lsof -t -i:3000)` أو استخدم منفذاً آخر: `npm run dev -- -p 3001` |
| `Port 4000 already in use` | منفذ Express مشغول | `kill $(lsof -t -i:4000)` |
| `Cannot connect to database` | PostgreSQL متوقف | `sudo systemctl start postgresql` |
| `relation "users" does not exist` | لم تُشغَّل الترحيلات | `cd backend && npx prisma migrate dev` |
| `Module not found: ...` | ناقص `npm install` | أعد تشغيل `npm install` في المجلد المعني |
| `CORS error` | `FRONTEND_URL` غير صحيح | تأكد من `.env` في backend |
| `bcrypt node-pre-gyp` | مشكلة في بناء bcrypt | `npm rebuild bcrypt` |
| `Next.js compilation error` | أخطاء في TypeScript | راجع `npm run lint` وأصلح الأخطاء |

### 7.1 إعادة تعيين قاعدة البيانات (للبيئة المحلية فقط)

```bash
cd backend
npx prisma migrate reset --force   # يحذف البيانات ويعيد الترحيلات والـ seed
```

> ⚠️ هذا الأمر يحذف جميع البيانات. استخدمه فقط في بيئة التطوير.

---

## 8. التحقق من الإعداد

بعد الانتهاء من الخطوات أعلاه، يجب أن يعمل الموقع بالكامل محلياً:

```bash
curl http://localhost:4000/api/health
# → { "status": "ok", "timestamp": "..." }

curl http://localhost:3000
# → 200 (صفحة HTML)
```

إذا ظهرت أيقونة الموقع وصفحة الترحيب في `localhost:3000`، فالإعداد تم بنجاح. 🎉

---

## 9. أوامر سريعة

```bash
# تشغيل كلا الخادمين في وقت واحد (يتطلب tmux أو محطتين)
# الطرفية 1:
cd backend && npm run dev

# الطرفية 2:
cd frontend && npm run dev

# أو باستخدام Docker (انظر ملف Docker_and_Containers.md)
docker compose up -d
```
