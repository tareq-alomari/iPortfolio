# تحليل قاعدة البيانات — مخطط العلاقات بين الكيانات (ERD)

> **المرحلة**: 4 — تصميم قاعدة البيانات
> **المشروع**: Tareq Al-Omari Portfolio
> **التاريخ**: يوليو 2026
> **قاعدة البيانات**: PostgreSQL 15+

---

## 1. مخطط العلاقات بين الكيانات (ERD) — Mermaid

```mermaid
erDiagram
    projects ||--o{ project_images : "has_images"

    messages ||--o{ contact_log : "has_log"

    users {
        uuid id PK "UUID v4"
        varchar email UK "not null"
        varchar password_hash "bcrypt, not null"
        varchar name "not null"
        varchar role "default 'admin'"
        timestamp created_at "default CURRENT_TIMESTAMP"
        timestamp updated_at "default CURRENT_TIMESTAMP"
    }

    projects {
        uuid id PK "UUID v4"
        varchar title_en "not null"
        varchar title_ar "not null"
        varchar slug UK "not null"
        text description_en "nullable"
        text description_ar "nullable"
        varchar brief_en "max 500"
        varchar brief_ar "max 500"
        varchar role "nullable"
        jsonb tech_stack "default '[]'"
        integer year "nullable"
        varchar timeline "nullable"
        varchar github_url "max 500"
        varchar live_url "max 500"
        boolean featured "default false"
        integer display_order "default 0"
        varchar category "default 'backend'"
        varchar status "default 'published'"
        timestamp created_at "default CURRENT_TIMESTAMP"
        timestamp updated_at "default CURRENT_TIMESTAMP"
    }

    project_images {
        uuid id PK "UUID v4"
        uuid project_id FK "references projects(id) on delete cascade"
        varchar url "not null, max 500"
        varchar alt_text "nullable, max 255"
        integer display_order "default 0"
    }

    blog_posts {
        uuid id PK "UUID v4"
        varchar title_en "not null"
        varchar title_ar "not null"
        varchar slug UK "not null"
        text excerpt_en "nullable"
        text excerpt_ar "nullable"
        text content_en "nullable"
        text content_ar "nullable"
        varchar cover_image "max 500"
        jsonb tags "default '[]'"
        boolean published "default false"
        timestamp published_at "nullable"
        timestamp created_at "default CURRENT_TIMESTAMP"
        timestamp updated_at "default CURRENT_TIMESTAMP"
    }

    messages {
        uuid id PK "UUID v4"
        varchar name "not null"
        varchar email "not null"
        varchar subject "max 500"
        text message "not null"
        boolean is_read "default false"
        boolean replied "default false"
        timestamp created_at "default CURRENT_TIMESTAMP"
    }

    skills {
        uuid id PK "UUID v4"
        varchar name "not null"
        varchar category "not null"
        integer proficiency "check 1-5, default 3"
        integer display_order "default 0"
        varchar icon "max 255"
    }

    settings {
        varchar key PK "not null"
        jsonb value "not null"
    }

    contact_log {
        uuid id PK "UUID v4"
        varchar ip_address "max 45"
        text user_agent "nullable"
        uuid message_id FK "references messages(id) on delete set null"
        timestamp created_at "default CURRENT_TIMESTAMP"
    }
```

---

## 2. هيكل الجداول (DDL) — المطابق للكود الفعلي

```sql
-- ============================================================
-- Tareq Al-Omari Portfolio — Database Schema (PostgreSQL 15+)
-- مستخرج من backend/src/config/migrate.js
-- ============================================================

-- 2.1. تمديد UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2.2. جدول المستخدمين
CREATE TABLE IF NOT EXISTS users (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email         VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name          VARCHAR(255) NOT NULL,
    role          VARCHAR(50) DEFAULT 'admin',
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2.3. جدول المشاريع
CREATE TABLE IF NOT EXISTS projects (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title_en        VARCHAR(255) NOT NULL,
    title_ar        VARCHAR(255) NOT NULL,
    slug            VARCHAR(255) UNIQUE NOT NULL,
    description_en  TEXT,
    description_ar  TEXT,
    brief_en        VARCHAR(500),
    brief_ar        VARCHAR(500),
    role            VARCHAR(100),
    tech_stack      JSONB DEFAULT '[]',
    year            INTEGER,
    timeline        VARCHAR(100),
    github_url      VARCHAR(500),
    live_url        VARCHAR(500),
    featured        BOOLEAN DEFAULT false,
    display_order   INTEGER DEFAULT 0,
    category        VARCHAR(50) DEFAULT 'backend',
    status          VARCHAR(50) DEFAULT 'published',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2.4. جدول صور المشاريع
CREATE TABLE IF NOT EXISTS project_images (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id    UUID REFERENCES projects(id) ON DELETE CASCADE,
    url           VARCHAR(500) NOT NULL,
    alt_text      VARCHAR(255),
    display_order INTEGER DEFAULT 0
);

-- 2.5. جدول المقالات
CREATE TABLE IF NOT EXISTS blog_posts (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title_en     VARCHAR(255) NOT NULL,
    title_ar     VARCHAR(255) NOT NULL,
    slug         VARCHAR(255) UNIQUE NOT NULL,
    excerpt_en   TEXT,
    excerpt_ar   TEXT,
    content_en   TEXT,
    content_ar   TEXT,
    cover_image  VARCHAR(500),
    tags         JSONB DEFAULT '[]',
    published    BOOLEAN DEFAULT false,
    published_at TIMESTAMP,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2.6. جدول الرسائل
CREATE TABLE IF NOT EXISTS messages (
    id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name       VARCHAR(255) NOT NULL,
    email      VARCHAR(255) NOT NULL,
    subject    VARCHAR(500),
    message    TEXT NOT NULL,
    is_read    BOOLEAN DEFAULT false,
    replied    BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2.7. جدول المهارات
CREATE TABLE IF NOT EXISTS skills (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name          VARCHAR(255) NOT NULL,
    category      VARCHAR(50) NOT NULL,
    proficiency   INTEGER DEFAULT 3 CHECK (proficiency >= 1 AND proficiency <= 5),
    display_order INTEGER DEFAULT 0,
    icon          VARCHAR(255)
);

-- 2.8. جدول الإعدادات (نظام key-value)
CREATE TABLE IF NOT EXISTS settings (
    key   VARCHAR(255) PRIMARY KEY,
    value JSONB NOT NULL
);

-- 2.9. جدول سجل التواصل
CREATE TABLE IF NOT EXISTS contact_log (
    id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ip_address VARCHAR(45),
    user_agent TEXT,
    message_id UUID REFERENCES messages(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 3. الفهارس (Indexes)

لا توجد فهارس إضافية في كود الترحيل الحالي (`migrate.js`) غير المفاتيح الأساسية وفريد slug و email التي يفرضها DDL أعلاه.

> **ملاحظة**: يمكن إضافة الفهارس التالية لاحقًا لتحسين الأداء:
> - `CREATE INDEX idx_projects_category ON projects(category);`
> - `CREATE INDEX idx_projects_status ON projects(status);`
> - `CREATE INDEX idx_projects_featured ON projects(featured, display_order);`
> - `CREATE INDEX idx_blog_posts_published ON blog_posts(published, published_at DESC);`
> - `CREATE INDEX idx_blog_tags ON blog_posts USING GIN(tags);`
> - `CREATE INDEX idx_messages_created ON messages(created_at DESC);`
> - `CREATE INDEX idx_skills_category ON skills(category, display_order);`
> - `CREATE INDEX idx_project_images_project ON project_images(project_id, display_order);`

---

## 4. ملاحظات التصميم

| ملاحظة | الشرح |
|--------|-------|
| **لا يوجد ENUMs** | تستخدم الحقول `VARCHAR(50)` مع قيم نصوص مباشرة بدلًا من أنواع ENUM المخصصة |
| **لا يوجد RLS** | لا تُستخدم سياسات أمان مستوى الصف (Row Level Security) في هذه المرحلة |
| **لا يوجد user_id** | الجداول مستقلة ولا ترتبط بجدول المستخدمين باستثناء `project_images -> projects` |
| **settings key-value** | صُمم كجدول بسيط بمفتاح نصي وقيمة JSONB للمرونة |
| **تمت إضافة contact_log** | جدول لتسجيل عنوان IP ووكيل المستخدم لكل رسالة |
| **العلاقة الوحيدة** | `project_images` ترتبط بـ `projects` فقط عبر مفتاح خارجي |

---

## 5. استراتيجية الترحيل (Migration Strategy)

| الأداة | الغرض |
|--------|-------|
| **Raw SQL** | يتم تشغيل الملف `migrate.js` مباشرة عبر `node src/config/migrate.js` |
| **NPM Script** | يُنفذ عبر الأمر `npm run migrate` في مرحلة الإعداد |

**سير العمل:**
1. تعديل ملف `migrate.js` لإضافة/تعديل الجداول
2. تشغيل `npm run migrate` لتطبيق التغييرات
3. استخدام `CREATE TABLE IF NOT EXISTS` لتجنب التعارض عند إعادة التشغيل
4. يتم إنشاء الجداول عند أول تشغيل للتطبيق عبر `npm run setup`

---

## 6. البيانات الأولية (Seed Data)

الكود التالي يُشغّل تلقائيًا بعد إنشاء الجداول في `migrate.js`:

```sql
INSERT INTO settings (key, value) VALUES
    ('site_title',       '"طارق العمري - مهندس برمجيات"'),
    ('site_description', '"موقع طارق العمري الشخصي"'),
    ('email',            '"tareq@tareqalomari.dev"'),
    ('about_text_ar',    '"مهندس برمجيات"'),
    ('about_text_en',    '"Backend Software Engineer"')
ON CONFLICT (key) DO NOTHING;
```

**ملاحظات:**
- لم يُدرج مستخدم مسؤول في البذرة الافتراضية — يتم إنشاؤه يدويًا أو عبر واجهة الإدارة.
- تستخدم `ON CONFLICT DO NOTHING` لضمان عدم تكرار الإدخالات عند إعادة التشغيل.
- الإعدادات مخزنة بصيغة key-value لتسهيل الإضافة دون تعديل الهيكل.

---

## 7. ملخص الجداول

| الجدول | الغرض | حجم متوقع | المفتاح الخارجي |
|--------|-------|-----------|-----------------|
| `users` | المستخدمون (مسؤول واحد) | صغير جدًا (1-5 صف) | — |
| `projects` | المشاريع المعروضة | صغير (~50 صف) | — |
| `project_images` | صور المشاريع | صغير (~200 صف) | `projects(id)` |
| `blog_posts` | المقالات والمدونة | متوسط (~500 صف) | — |
| `messages` | رسائل الزوار | متوسط (~1K/سنويًا) | — |
| `skills` | المهارات المعروضة | صغير (~30 صف) | — |
| `settings` | إعدادات الموقع key-value | صغير جدًا (~10 صف) | — |
| `contact_log` | سجل التواصل (IP, User-Agent) | متوسط (~1K/سنويًا) | `messages(id)` |

---

## 8. الفرق بين التحليل والكود الفعلي

| العنصر | التحليل السابق | الكود الفعلي في migrate.js |
|--------|----------------|---------------------------|
| `users.username` | موجود | غير موجود |
| `users.full_name` | موجود | غير موجود (يُستخدم `name`) |
| `users.avatar_url` | موجود | غير موجود |
| `users.last_login` | موجود | غير موجود |
| `users.is_active` | موجود | غير موجود |
| `projects.user_id` | موجود | غير موجود |
| `projects.repo_url` | موجود | غير موجود (يُستخدم `github_url`) |
| `projects.sort_order` | موجود | غير موجود (يُستخدم `display_order`) |
| `projects.brief_en/ar` | غير موجود | موجود |
| `projects.role, year, timeline` | غير موجود | موجود |
| `projects.featured` | غير موجود | موجود |
| `project_images.image_url` | موجود | غير موجود (يُستخدم `url`) |
| `project_images.alt_en/ar` | موجود | غير موجود (يُستخدم `alt_text`) |
| `project_images.is_primary` | موجود | غير موجود |
| `project_images.created_at` | موجود | غير موجود |
| `blog_posts.user_id` | موجود | غير موجود |
| `blog_posts.slug_en, slug_ar` | موجود | غير موجود (slug واحد) |
| `blog_posts.status (ENUM)` | موجود | غير موجود (يُستخدم `published` boolean) |
| `blog_posts.view_count` | موجود | غير موجود |
| `messages.recipient_id` | موجود | غير موجود |
| `messages.sender_name` | موجود | غير موجود (يُستخدم `name`) |
| `messages.sender_email` | موجود | غير موجود (يُستخدم `email`) |
| `messages.body` | موجود | غير موجود (يُستخدم `message`) |
| `messages.is_archived` | موجود | غير موجود (يُستخدم `replaced`) |
| `contact_log` | جدول كامل | تمت الإضافة (IP, User-Agent, message_id) |
| `skills.user_id` | موجود | غير موجود |
| `skills.proficiency` | 0-100 | 1-5 |
| `skills.sort_order` | موجود | غير موجود (يُستخدم `display_order`) |
| `skills.is_highlighted` | موجود | غير موجود |
| `skills.icon` | غير موجود | موجود |
| `settings (id, user_id, columns...)` | هيكل معقد | key-value بسيط |
| `contact_action` ENUM | موجود | غير موجود |
| جميع ENUMs الأخرى | موجودة | غير موجودة (VARCHAR مباشر) |
| RLS Policies | موجودة | غير موجودة |
| الفهارس (10+) | موجودة | غير موجودة |
