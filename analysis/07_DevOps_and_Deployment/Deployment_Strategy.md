# استراتيجية النشر (Deployment Strategy)

> **آخر تحديث:** يوليو 2026  
> **النطاق:** tareqalomari.dev — مستضاف على Vercel (Frontend) + Railway (Backend + DB)

---

## 1. البيئات (Environments)

| البيئة | الرابط | الغرض | الاستضافة |
|--------|--------|-------|-----------|
| **Development** | `localhost:3000` | التطوير والاختبار المحلي | جهاز المطور |
| **Staging** | `staging.tareqalomari.dev` | اختبار ما قبل الإنتاج | Vercel Preview + Railway Staging |
| **Production** | `tareqalomari.dev` | الإتاحة للجمهور | Vercel Production + Railway Production |

```mermaid
graph LR
    A["👨‍💻 Git Push<br/>main branch"] --> B{GitHub}
    B --> C["Vercel Auto-Deploy<br/>(Frontend)"]
    B --> D["Railway Auto-Deploy<br/>(Backend)"]
    C --> E["✅ Production<br/>tareqalomari.dev"]
    D --> F["✅ Production<br/>api.tareqalomari.dev"]
    C --> G["🔀 Preview<br/>{branch}.tareqalomari.dev"]
    G --> H["🧪 اختبار المشرف"]
    H --> A
```

---

## 2. النشر التلقائي على Vercel

### الإعداد

1. اربط مستودع GitHub مع Vercel
2. حدد المجلد `frontend/` كـ Root Directory
3. أضف متغيرات البيئة:

```
NEXT_PUBLIC_API_URL=https://api.tareqalomari.dev/api
NEXT_PUBLIC_SITE_URL=https://tareqalomari.dev
```

### الإعدادات المُوصى بها

| الإعداد | القيمة | السبب |
|---------|--------|-------|
| Framework Preset | Next.js | تحسينات خاصة بـ Next.js |
| Build Command | `npm run build` | بناء الإنتاج |
| Output Directory | `.next` | مخرجات Next.js |
| Node.js Version | 20.x | التوافق |
| Auto-deploy | Push to `main` → Production | نشر تلقائي مباشر |
| Preview Deployments | Enabled | نشر تجريبي لكل PR |

### ملف `vercel.json` (اختياري — في مجلد `frontend/`)

```json
{
  "framework": "nextjs",
  "regions": ["fra1"],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-XSS-Protection", "value": "1; mode=block" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    }
  ]
}
```

---

## 3. النشر على Railway

### الإعداد (يدوي مرة واحدة)

```bash
# تثبيت Railway CLI
npm install -g @railway/cli

# تسجيل الدخول
railway login

# ربط المشروع
cd backend
railway init

# إضافة PostgreSQL
railway add postgresql

# نشر لأول مرة
railway up
```

### متغيرات البيئة على Railway

```
NODE_ENV=production
PORT=4000
DATABASE_URL=  # يُضبط تلقائياً من Railway PostgreSQL
JWT_SECRET=    # قيمة قوية وعشوائية
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
FRONTEND_URL=https://tareqalomari.dev
```

### الإعدادات المُوصى بها (Railway Dashboard)

| الإعداد | القيمة |
|---------|--------|
| Start Command | `npm start` |
| Healthcheck Path | `/api/health` |
| Root Directory | `backend/` |
| Build Command | `npm install && npm run build` |
| Auto Deploy | Enabled (GitHub main branch) |
| Sleep on idle | Disabled (الإنتاج لا ينام) |

---

## 4. نشر بدون توقف (Zero-Downtime)

### آلية العمل

```mermaid
sequenceDiagram
    participant U as المستخدم
    participant V as Vercel (CDN)
    participant R as Railway
    participant DB as PostgreSQL

    U->>V: طلب الصفحة
    V->>V: خدمة من الحافة (Edge)
    V->>R: طلب API (إذا لزم)
    R->>DB: استعلام
    DB-->>R: نتيجة
    R-->>V: استجابة JSON
    V-->>U: الصفحة النهائية (HTML + JSON)

    Note over V,R: أثناء النشر:
    V-->>U: يستمر في خدمة النسخة القديمة حتى اكتمال النشر
    R-->>U: Railway ينشر النسخة الجديدة قبل إيقاف القديمة
```

### الواجهة الأمامية — ISR (Incremental Static Regeneration)

```javascript
// next.config.js
module.exports = {
  output: "standalone",
  experimental: {
    // إعادة بناء الصفحات الثابتة كل 60 ثانية
    // دون الحاجة لإعادة نشر كاملة
  }
};

// في الصفحة نفسها:
// pages/projects/index.jsx
export async function getStaticProps() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/projects`);
  const projects = await res.json();
  return {
    props: { projects },
    revalidate: 60, // إعادة بناء كل 60 ثانية
  };
}
```

### الواجهة الخلفية — Railway No-Downtime

- Railway يستخدم استراتيجية "blue-green deployment"
- الحاوية الجديدة تبدأ قبل إيقاف القديمة
- لا يوجد انقطاع في الخدمة أثناء النشر

---

## 5. استراتيجية الاسترجاع (Rollback)

### Vercel — الاسترجاع الفوري

```mermaid
graph LR
    A["🚨 خطأ في الإنتاج"] --> B{"Vercel Dashboard"}
    B --> C["Deployments → آخر نشر مستقر"]
    C --> D["زر ⋮ → Promote to Production"]
    D --> E["✅ استرجاع خلال 30 ثانية"]
```

**خطوات الاسترجاع:**
1. افتح Vercel Dashboard → Deployments
2. ابحث عن آخر نشر مستقر (قبل النشر المعطوب)
3. اضغط على **⋮** → **Promote to Production**
4. Vercel يعيد توجيه حركة المرور فوراً

### Railway — إعادة النشر

```bash
# استرجاع إلى نشر سابق
railway rollout <deployment-id>

# أو عبر Dashboard:
# Railway Dashboard → Deployments → آخر نشر مستقر → Redeploy
```

**الفرق بين Vercel و Railway:**

| الميزة | Vercel | Railway |
|--------|--------|---------|
| وقت الاسترجاع | ~30 ثانية | ~1-2 دقيقة |
| نوع الاسترجاع | Promote older deployment | Redeploy older version |
| التأثير على المستخدمين | بدون توقف | بدون توقف |
| أدوات CLI | `vercel rollback` | `railway rollout` |

---

## 6. إعداد DNS عبر Cloudflare

```mermaid
graph TB
    subgraph "Cloudflare DNS"
        A["tareqalomari.dev<br/>A record → Vercel IPs"] --> B["Vercel CDN"]
        C["api.tareqalomari.dev<br/>CNAME → railway.app"] --> D["Railway"]
        E["www.tareqalomari.dev<br/>CNAME → tareqalomari.dev"] --> A
    end

    B --> F["⚡ Proxied (Proxy Status: ON)"]
    D --> G["⏺️ DNS Only (Proxy Status: OFF)"]
```

### السجلات المطلوبة في Cloudflare

| النوع | الاسم | القيمة | Proxy |
|------|-------|--------|-------|
| A | `@` | `76.76.21.21` (Vercel IP 1) | ✅ Proxied |
| A | `@` | `76.76.21.61` (Vercel IP 2) | ✅ Proxied |
| CNAME | `www` | `tareqalomari.dev` | ✅ Proxied |
| CNAME | `api` | `portfolio-production.up.railway.app` | ❌ DNS Only |

> **ملاحظة:** استخدم Proxy ON لـ Vercel للاستفادة من Cloudflare CDN + DDoS protection.  
> استخدم Proxy OFF لـ Railway لأن Railway لا يدعم SSL عبر الـ Proxy.

### إعدادات SSL/TLS في Cloudflare

| الإعداد | القيمة |
|---------|--------|
| SSL/TLS Encryption Mode | **Full (strict)** |
| Always Use HTTPS | ON |
| Minimum TLS Version | 1.2 |
| Opportunistic Encryption | ON |

---

## 7. ملخص أوامر النشر

```bash
# ---- النشر اليدوي ----

# Frontend (Vercel)
cd frontend
npx vercel --prod

# Backend (Railway)
cd backend
railway up

# ---- الاسترجاع ----

# Frontend
npx vercel rollback

# Backend
railway rollout <deployment-id>

# ---- التحقق ----

# اختبار API
curl https://api.tareqalomari.dev/api/health

# اختبار SSL
curl -I https://tareqalomari.dev

# اختبار DNS
dig tareqalomari.dev +short
```

---

## 8. مخطط تدفق النشر الكامل

```mermaid
graph TD
    A["👨‍💻 Git Push main"] --> B[GitHub]
    B --> C{"Vercel Webhook"}
    B --> D{"Railway Webhook"}

    C --> E["Vercel Build<br/>npm install + npm run build"]
    E --> F{"✅ Build Success?"}
    F -->|نعم| G["Vercel Deploy<br/>Production"]
    F -->|لا| H["❌ إشعار الفشل"]

    D --> I["Railway Build<br/>npm install + npm run build"]
    I --> J{"✅ Build Success?"}
    J -->|نعم| K["Railway Deploy<br/>Blue-Green"]
    J -->|لا| L["❌ إشعار الفشل"]

    G --> M["🎉 tareqalomari.dev"]
    K --> N["🎉 api.tareqalomari.dev"]
```
