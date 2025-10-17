# خطوط أنابيب CI/CD

> **آخر تحديث:** يوليو 2026  
> **الأدوات:** GitHub Actions + Vercel Auto-Deploy

---

## 1. نظرة عامة على سير العمل

```mermaid
graph LR
    subgraph "GitHub"
        A["📦 Push / PR"] --> B{GitHub Actions}
    end

    subgraph "Backend Pipeline"
        B --> C["install"]
        C --> D["lint"]
        D --> E["test"]
        E --> F{"main branch?"}
        F -->|نعم| G["🚀 Deploy to Railway"]
        F -->|لا| H["✅ Done"]
    end

    subgraph "Frontend Pipeline"
        B --> I["install"]
        I --> J["lint"]
        J --> K["test"]
        K --> L["build"]
        L --> M{"main branch?"}
        M -->|نعم| N["Vercel auto-deploys<br/>(خارج GitHub Actions)"]
        M -->|لا| O["✅ Done"]
    end
```

---

## 2. سير عمل الواجهة الخلفية

**الملف:** `.github/workflows/backend.yml`

```yaml
name: Backend CI/CD

on:
  push:
    branches: [main, develop]
    paths:
      - "backend/**"
      - ".github/workflows/backend.yml"
  pull_request:
    branches: [main]
    paths:
      - "backend/**"

env:
  NODE_VERSION: "20"

jobs:
  # =============================================
  # الوظيفة 1: التحقق من الجودة
  # =============================================
  quality:
    name: 🔍 Lint & Test
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: ./backend

    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_DB: portfolio_test
          POSTGRES_USER: portfolio_user
          POSTGRES_PASSWORD: test_password
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - name: 📥 Checkout
        uses: actions/checkout@v4

      - name: 🏗️ Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: "npm"
          cache-dependency-path: backend/package-lock.json

      - name: 📦 Install dependencies
        run: npm ci

      - name: 📋 Lint
        run: npm run lint

      - name: 🧪 Run tests
        run: npm test
        env:
          DATABASE_URL: postgresql://portfolio_user:test_password@localhost:5432/portfolio_test
          NODE_ENV: test
          JWT_SECRET: test_jwt_secret
          JWT_EXPIRES_IN: 1h

      - name: 📊 Upload coverage
        uses: codecov/codecov-action@v4
        with:
          directory: ./backend/coverage
          flags: backend
          name: backend-coverage

  # =============================================
  # الوظيفة 2: النشر إلى Railway
  # =============================================
  deploy:
    name: 🚀 Deploy to Railway
    needs: quality
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: ./backend

    steps:
      - name: 📥 Checkout
        uses: actions/checkout@v4

      - name: 📦 Install Railway CLI
        run: npm install -g @railway/cli

      - name: 🚀 Deploy
        run: railway up --service portfolio-backend
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
```

---

## 3. سير عمل الواجهة الأمامية

**الملف:** `.github/workflows/frontend.yml`

```yaml
name: Frontend CI

on:
  push:
    branches: [main, develop]
    paths:
      - "frontend/**"
      - ".github/workflows/frontend.yml"
  pull_request:
    branches: [main]
    paths:
      - "frontend/**"

env:
  NODE_VERSION: "20"

jobs:
  quality:
    name: 🔍 Lint, Test & Build
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: ./frontend

    steps:
      - name: 📥 Checkout
        uses: actions/checkout@v4

      - name: 🏗️ Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: "npm"
          cache-dependency-path: frontend/package-lock.json

      - name: 📦 Install dependencies
        run: npm ci

      - name: 📋 Lint
        run: npm run lint

      - name: 🧪 Run tests
        run: npm test

      - name: 🏗️ Build
        run: npm run build
        env:
          NEXT_PUBLIC_API_URL: https://api.tareqalomari.dev/api
          NEXT_PUBLIC_SITE_URL: https://tareqalomari.dev

      - name: 📎 Upload build artifact
        uses: actions/upload-artifact@v4
        with:
          name: nextjs-build
          path: frontend/.next/
          retention-days: 1

      - name: 📊 Upload coverage
        uses: codecov/codecov-action@v4
        with:
          directory: ./frontend/coverage
          flags: frontend
          name: frontend-coverage
```

> **ملاحظة:** النشر إلى Vercel يتم تلقائياً عبر ربط Vercel بالمستودع. لا حاجة لـ GitHub Actions للنشر.  
> للاستفادة من Preview Deployments، تأكد من تفعيل الخيار في Vercel Dashboard.

---

## 4. Vercel Auto-Deploy (بدون GitHub Actions)

Vercel يتكامل مباشرة مع GitHub ولا يحتاج إلى workflow منفصل:

```mermaid
sequenceDiagram
    participant D as 👨‍💻 Developer
    participant G as GitHub
    participant V as Vercel

    D->>G: Push to main
    G->>V: Webhook (push event)
    V->>V: 1. npm install
    V->>V: 2. npm run build
    V->>V: 3. Deploy to Production
    V-->>G: ✅ Deployment status

    Note over V: إذا كان Push على فرع غير main<br/>Vercel ينشئ Preview Deployment
```

### إعدادات Vercel المُوصى بها

| الإعداد | في Vercel Dashboard |
|---------|---------------------|
| Git Integration | GitHub (المستودع الحالي) |
| Production Branch | `main` |
| Auto-deploy | ✅ Enabled |
| Preview Deployment | ✅ Enabled for all branches |
| Build Command | `cd frontend && npm run build` |
| Output Directory | `frontend/.next` |
| Root Directory | `frontend/` |

---

## 5. شارات الحالة (Status Badges)

أضف هذه الشارات إلى `README.md`:

```markdown
# Tareq Al-Omari Portfolio

[![Backend CI/CD](https://github.com/tareqalomari/portfolio/actions/workflows/backend.yml/badge.svg)](https://github.com/tareqalomari/portfolio/actions/workflows/backend.yml)
[![Frontend CI](https://github.com/tareqalomari/portfolio/actions/workflows/frontend.yml/badge.svg)](https://github.com/tareqalomari/portfolio/actions/workflows/frontend.yml)
[![Vercel Status](https://img.shields.io/badge/Vercel-deployed-000000?logo=vercel)](https://tareqalomari.dev)
[![Railway Status](https://img.shields.io/badge/Railway-deployed-7B3FE4?logo=railway)](https://api.tareqalomari.dev)
[![Code Coverage](https://codecov.io/gh/tareqalomari/portfolio/branch/main/graph/badge.svg)](https://codecov.io/gh/tareqalomari/portfolio)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
```

### الشكل المتوقع في README

```markdown
[![Backend CI/CD](https://github.com/tareqalomari/portfolio/actions/workflows/backend.yml/badge.svg)](...)
[![Frontend CI](https://github.com/tareqalomari/portfolio/actions/workflows/frontend.yml/badge.svg)](...)
[![Vercel: deployed](https://img.shields.io/badge/Vercel-deployed-black?logo=vercel)](...)
[![Railway: deployed](https://img.shields.io/badge/Railway-deployed-purple?logo=railway)](...)
```

---

## 6. قواعد حماية الفروع (Branch Protection)

### الإعدادات في GitHub → Settings → Branches → Add rule

| القاعدة | القيمة | السبب |
|---------|--------|-------|
| Branch name pattern | `main` | حماية الفرع الرئيسي |
| Require pull request reviews | ✅ | مراجعة الكود قبل الدمج |
| Required approvals | 1 | موافقة مطور واحد على الأقل |
| Dismiss stale reviews | ✅ | إلغاء الموافقات بعد تغيير الكود |
| Require status checks | ✅ | التأكد من نجاح CI |
| — Backend CI/CD | ✅ (required) | يجب نجاح tests + lint |
| — Frontend CI | ✅ (required) | يجب نجاح tests + lint + build |
| Require branches to be up-to-date | ✅ | التأكد من وجود آخر التحديثات |
| Include administrators | ✅ | حتى المسؤولين يخضعون للقواعد |
| Allow force pushes | ❌ | منع force push على main |
| Allow deletions | ❌ | منع حذف الفرع |

---

## 7. المتغيرات السرية (Secrets)

### في GitHub → Settings → Secrets and variables → Actions

| الـ Secret | القيمة | يُستخدم في |
|-----------|--------|------------|
| `RAILWAY_TOKEN` | رمز API من Railway Dashboard | backend.yml |
| `CODECOV_TOKEN` | رمز من Codecov | backend.yml, frontend.yml |

### في Vercel → Settings → Environment Variables

| الـ Variable | القيمة |
|-------------|--------|
| `NEXT_PUBLIC_API_URL` | `https://api.tareqalomari.dev/api` |
| `NEXT_PUBLIC_SITE_URL` | `https://tareqalomari.dev` |

### في Railway Dashboard → Variables

| الـ Variable | القيمة |
|-------------|--------|
| `DATABASE_URL` | تُضبط تلقائياً |
| `JWT_SECRET` | قيمة عشوائية قوية |
| `CLOUDINARY_CLOUD_NAME` | ... |
| `CLOUDINARY_API_KEY` | ... |
| `CLOUDINARY_API_SECRET` | ... |
| `SMTP_HOST` | ... |
| `SMTP_USER` | ... |
| `SMTP_PASS` | ... |
| `FRONTEND_URL` | `https://tareqalomari.dev` |

---

## 8. ملحق: أوامر CI/CD السريعة

```bash
# تشغيل الاختبارات محلياً
cd backend && npm test
cd frontend && npm test

# تشغيل الـ linter
cd backend && npm run lint
cd frontend && npm run lint

# بناء التطبيق
cd frontend && npm run build

# محاكاة CI محلياً (يتطلب act)
# https://github.com/nektos/act
act -j quality -W .github/workflows/backend.yml
```
