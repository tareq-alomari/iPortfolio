# Docker والحاويات

> **آخر تحديث:** يوليو 2026  
> **الهدف:** توحيد بيئة التطوير المحلية باستخدام Docker Compose

---

## 1. لماذا Docker لهذا المشروع؟

| الميزة | الفائدة |
|--------|---------|
| توحيد البيئة | جميع المطورين يعملون بنفس إصدارات Node.js و PostgreSQL |
| عزل الخدمات | كل خدمة في حاوية منفصلة دون تعارض |
| سهولة الإعداد | أمر واحد `docker compose up` يشغل المشروع بكامله |
| لا تلويث للنظام | لا حاجة لتثبيت PostgreSQL أو Node.js محلياً |

> **ملاحظة:** في الإنتاج، Vercel و Railway يديران الحاويات تلقائياً. Docker هنا مخصص للتطوير المحلي فقط.

---

## 2. مخطط Docker Compose

```mermaid
graph TB
    subgraph "Docker Compose — التطوير المحلي"
        A[nginx<br/>المنفذ 80] --> B
        A --> C
        B["Frontend<br/>Next.js<br/>المنفذ 3000"]
        C["Backend<br/>Express.js<br/>المنفذ 4000"]
        C --> D["PostgreSQL<br/>المنفذ 5432"]
    end

    E["المطور<br/>localhost:3000"] --> A
```

---

## 3. ملف `docker-compose.yml`

```yaml
# docker-compose.yml — للتطوير المحلي فقط
# الإنتاج يستخدم Vercel + Railway مباشرة

services:
  # =====================
  # قاعدة البيانات
  # =====================
  postgres:
    image: postgres:16-alpine
    container_name: portfolio-postgres
    restart: unless-stopped
    environment:
      POSTGRES_DB: portfolio_db
      POSTGRES_USER: portfolio_user
      POSTGRES_PASSWORD: dev_password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U portfolio_user -d portfolio_db"]
      interval: 10s
      retries: 5
      start_period: 30s

  # =====================
  # الواجهة الخلفية
  # =====================
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
      target: development
    container_name: portfolio-backend
    restart: unless-stopped
    ports:
      - "4000:4000"
    environment:
      NODE_ENV: development
      PORT: 4000
      DATABASE_URL: postgresql://portfolio_user:dev_password@postgres:5432/portfolio_db
      JWT_SECRET: docker_dev_jwt_secret
      JWT_EXPIRES_IN: 7d
      CLOUDINARY_CLOUD_NAME: ${CLOUDINARY_CLOUD_NAME}
      CLOUDINARY_API_KEY: ${CLOUDINARY_API_KEY}
      CLOUDINARY_API_SECRET: ${CLOUDINARY_API_SECRET}
      SMTP_HOST: ${SMTP_HOST}
      SMTP_PORT: ${SMTP_PORT}
      SMTP_USER: ${SMTP_USER}
      SMTP_PASS: ${SMTP_PASS}
      FRONTEND_URL: http://localhost:3000
    volumes:
      - ./backend:/app          # مزامنة الكود الحي
      - /app/node_modules       # استبعاد node_modules
    depends_on:
      postgres:
        condition: service_healthy
    command: npm run dev

  # =====================
  # الواجهة الأمامية
  # =====================
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
      target: development
    container_name: portfolio-frontend
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:4000/api
      NEXT_PUBLIC_SITE_URL: http://localhost:3000
    volumes:
      - ./frontend:/app
      - /app/node_modules
      - /app/.next
    depends_on:
      - backend
    command: npm run dev

volumes:
  postgres_data:
    driver: local
```

---

## 4. Dockerfile للواجهة الخلفية (Express.js)

```dockerfile
# backend/Dockerfile — بناء متعدد المراحل

# === المرحلة 1: التطوير ===
FROM node:20-alpine AS development

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=development

COPY . .

EXPOSE 4000
CMD ["npm", "run", "dev"]

# === المرحلة 2: البناء للإنتاج ===
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

# تجميع TypeScript إن وجد
RUN npm run build || true

# === المرحلة 3: الإنتاج ===
FROM node:20-alpine AS production

WORKDIR /app

RUN addgroup -g 1001 -S appgroup && \
    adduser -S appuser -u 1001 -G appgroup

COPY --from=build --chown=appuser:appgroup /app/node_modules ./node_modules
COPY --from=build --chown=appuser:appgroup /app/dist ./dist
COPY --from=build --chown=appuser:appgroup /app/package.json ./

USER appuser

EXPOSE 4000

ENV NODE_ENV=production
CMD ["node", "dist/server.js"]
```

---

## 5. Dockerfile للواجهة الأمامية (Next.js)

```dockerfile
# frontend/Dockerfile — بناء متعدد المراحل

# === المرحلة 1: الاعتماديات ===
FROM node:20-alpine AS deps

WORKDIR /app

COPY package*.json ./
RUN npm ci

# === المرحلة 2: البناء ===
FROM node:20-alpine AS build

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_PUBLIC_API_URL=https://api.tareqalomari.dev/api
ENV NEXT_PUBLIC_SITE_URL=https://tareqalomari.dev

RUN npm run build

# === المرحلة 3: الإنتاج (Next.js Standalone) ===
FROM node:20-alpine AS production

WORKDIR /app

RUN addgroup -g 1001 -S appgroup && \
    adduser -S appuser -u 1001 -G appgroup

# Next.js standalone output
COPY --from=build --chown=appuser:appgroup /app/.next/standalone ./
COPY --from=build --chown=appuser:appgroup /app/.next/static ./.next/static
COPY --from=build --chown=appuser:appgroup /app/public ./public

USER appuser

EXPOSE 3000

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

CMD ["node", "server.js"]
```

> **ملاحظة:** يتطلب Next.js Standalone تفعيل `output: "standalone"` في ملف `next.config.js`.

---

## 6. أوامر Docker

### أوامر أساسية

```bash
# بناء وتشغيل جميع الخدمات
docker compose up -d

# مشاهدة السجلات
docker compose logs -f

# إيقاف الخدمات
docker compose down

# إيقاف وحذف الحاويات والشبكات والمجلدات
docker compose down -v
```

### أوامر متقدمة

```bash
# بناء الصور من الصفر
docker compose build --no-cache

# تشغيل خدمة معينة فقط
docker compose up -d postgres

# الدخول إلى حاوية
docker compose exec backend sh

# تشغيل الأوامر داخل الحاوية
docker compose exec backend npx prisma migrate dev

# فحص قاعدة البيانات
docker compose exec postgres psql -U portfolio_user -d portfolio_db
```

---

## 7. مقارنة: Docker vs. التشغيل المباشر

| الجانب | Docker | تشغيل مباشر |
|--------|--------|-------------|
| سرعة الإعداد | دقائق (أمر واحد) | 15-30 دقيقة (تثبيت يدوي) |
| استخدام الموارد | 1-2GB RAM إضافية | أقل حجماً |
| PostgreSQL | مضمن في Compose | يتطلب تثبيتاً منفصلاً |
| تصحيح الأخطاء | سجلات موحدة `docker logs` | سجلات منفصلة لكل خدمة |
| توافق الإنتاج | مختلف عن Vercel/Railway | أقرب لبيئة الإنتاج |
| منحنى التعلم | متوسط (Docker Compose) | سهل |

### متى تستخدم Docker؟

- ✅ تريد بيئة تطوير موحدة بين الفريق
- ✅ لا ترغب في تثبيت PostgreSQL محلياً
- ✅ تريد تشغيل المشروع بأمر واحد

### متى لا تستخدم Docker لهذا المشروع؟

- ❌ في الإنتاج (Vercel + Railway أفضل وأرخص)
- ❌ إذا كنت المطور الوحيد وتعرف بيئتك جيداً
- ❌ إذا كان جهازك محدود الموارد (RAM/CPU)

---

## 8. البنية المتوقعة

```
portfolio/
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   └── src/
├── frontend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── next.config.js
│   ├── package.json
│   └── src/
└── .env                 # متغيرات Docker البيئية (اختياري)
```

### ملف `.dockerignore` (مشترك)

```
node_modules
.git
.gitignore
*.md
.env
.env.*
.DS_Store
dist
.next
coverage
```
