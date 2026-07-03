<div align="center">

# طارق العمري — Tareq Al-Omari

**Full-Stack Portfolio | موقع شخصي متكامل**

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=fff)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-000?logo=next.js)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=fff)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-000?logo=express)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=fff)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=fff)](https://www.docker.com/)
[![Jest](https://img.shields.io/badge/Jest-C21325?logo=jest&logoColor=fff)](https://jestjs.io/)
[![Swagger](https://img.shields.io/badge/Swagger-85EA2D?logo=swagger&logoColor=000)](https://swagger.io/)

</div>

---

## 📋 Overview | نظرة عامة

A bilingual (Arabic/English) portfolio website with a public-facing site, a REST API backend, and a full admin dashboard. Built with **Next.js 16** + **Tailwind CSS v4** on the frontend and **Express** + **PostgreSQL** on the backend.

موقع شخصي ثنائي اللغة (عربي/إنجليزي) مع واجهة عامة، API متكامل، ولوحة تحكم إدارية بالكامل.

---

## ✨ Features | المميزات

### 🌐 Public Site | الموقع العام
- **Home** — Hero, featured projects, skills cloud, CTA
- **Projects** — Grid with search, filter, and pagination
- **Project Detail** — Full info, tech stack, GitHub/demo links
- **Blog** — Post list with tags, search, status filters
- **Blog Post** — Full article with RTL support
- **About** — Bio, skills by category with proficiency bars
- **Contact** — Form with reCAPTCHA v3

### 🔐 Admin Dashboard | لوحة التحكم
- **Login** — JWT-based authentication
- **Dashboard** — Stats overview
- **Projects** — CRUD table with create/edit forms
- **Blog** — CRUD table with create/edit forms
- **Messages** — Inbox with read/unread, CSV export
- **Skills** — CRUD with inline form
- **Settings** — Key-value configuration

### ⚙️ Backend | الباك اند
- **29 REST endpoints** + Health + Swagger = **32 endpoints**
- JWT auth (7-day expiry, bcrypt)
- Rate limiting (100/15min general, 5/15min login)
- File upload (Multer, 5MB, images + PDF)
- CSV export for messages
- reCAPTCHA v3 verification
- Contact logging (IP, User-Agent)
- Resume PDF download
- `node src/config/migrate.js` + `seed.js` — DB setup
- **44 passing tests** (Jest + Supertest)

---

## 🧱 Tech Stack | التقنيات

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 16, TypeScript, Tailwind CSS v4, Lucide Icons |
| **Backend** | Node.js, Express, JWT, Multer, express-validator |
| **Database** | PostgreSQL 16, `pg` (raw SQL, parameterized queries) |
| **Documentation** | Swagger (swagger-jsdoc + swagger-ui-express) |
| **Testing** | Jest, Supertest |
| **Logging** | Winston, Morgan |
| **DevOps** | Docker, Docker Compose, Render |
| **Security** | Helmet, CORS, Rate Limiting, bcrypt, reCAPTCHA |
| **Fonts** | Tajawal (Arabic) + Inter (Latin) |

---

## 🚀 Quick Start | التشغيل السريع

### Prerequisites | المتطلبات
- Node.js ≥ 20
- PostgreSQL 16
- Docker (optional)

### 1. Setup Database | إعداد قاعدة البيانات
```bash
psql -U postgres -c "CREATE DATABASE tareq_portfolio;"
psql -U postgres -c "CREATE USER tareq WITH PASSWORD 'tareq';"
psql -U postgres -c "GRANT ALL ON DATABASE tareq_portfolio TO tareq;"
```

### 2. Configure Environment | ضبط المتغيرات
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your database credentials
```

### 3. Run | تشغيل المشروع
```bash
# Option A: One-command launcher
./scripts/dev.sh

# Option B: Manual
cd backend && npm install && npm run migrate && npm run seed && npm run dev
cd frontend && npm install && npm run dev
```

### 4. Open | فتح المتصفح
```
Frontend:  http://localhost:3000
Backend:   http://localhost:5000
Swagger:   http://localhost:5000/api-docs
Admin:     http://localhost:3000/admin
```

**Login** | بيانات الدخول: `admin@tareqalomari.dev` / `admin123`

---

## 🐳 Docker

```bash
docker compose up --build
```

Starts PostgreSQL 16, API (port 5000), and Frontend (port 3000).

---

## 🧪 Testing | الاختبارات

```bash
cd backend && npm test
# 44 tests — Auth, Projects, Blog, Messages, Skills, Settings, Upload
```

---

## 📁 Project Structure | هيكل المشروع

```
tareq-alomari.dev/
├── backend/
│   ├── src/
│   │   ├── config/         # DB, migration, seed, swagger, logger
│   │   ├── controllers/    # 8 controllers
│   │   ├── middleware/      # auth, errorHandler, upload, validate, asyncHandler
│   │   ├── routes/         # 9 route files
│   │   ├── __tests__/      # 44 API tests
│   │   └── index.js        # Entry point
│   ├── Dockerfile
│   └── Procfile
├── frontend/
│   ├── src/
│   │   ├── app/            # 20 pages (public + admin)
│   │   ├── components/     # Navbar, Footer
│   │   ├── context/        # LocaleContext (RTL support)
│   │   └── lib/            # API client, TypeScript types
│   ├── Dockerfile
│   └── next.config.ts
├── analysis/               # 42 files across 9 stages
├── scripts/                # dev.sh, backup-db.sh
├── docs/                   # API.md
├── docker-compose.yml
└── render.yaml             # Render Blueprint
```

---

## 📊 API Endpoints | نقاط النهاية

| Group | Count | Description |
|-------|-------|-------------|
| `Auth` | 3 | login, me, updatePassword |
| `Projects` | 6 | CRUD + reorder |
| `Blog` | 5 | CRUD |
| `Messages` | 6 | CRUD + unread count + CSV export |
| `Skills` | 4 | CRUD |
| `Settings` | 2 | get, upsert |
| `Upload` | 2 | upload, delete |
| `Contact Log` | 1 | admin access log |
| `Resume` | 1 | PDF download |
| `Health` | 1 | server status |
| **Total** | **32** | |

Full documentation: `/api-docs` (Swagger UI)

---

## 🔄 CI/CD

| Workflow | Trigger | Status |
|----------|---------|--------|
| Backend Tests | Push to `master` (backend/**) | ✅ |
| Frontend Build | Push to `master` (frontend/**) | ✅ |
| Deploy to Render | Push to `master` | 🚀 |

---

## 📜 License

MIT © [Tareq Al-Omari](https://github.com/tareq-alomari)
