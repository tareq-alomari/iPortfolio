# 21 - مخطط قاعدة البيانات (Database Schema)

## ملخص تنفيذي

مخطط قاعدة بيانات PostgreSQL كامل لنظام Portfolio طارق العمري. يتكون المخطط من **8 جداول** مصممة للأداء، سلامة البيانات، ودعم المحتوى ثنائي اللغة.

## مخطط علاقات الكيانات (نصي)

```
users (1) ────────── لا توجد علاقات مباشرة
  │
projects (1) ────── (∞) project_images
  │
blog_posts (1) ───── لا توجد علاقات مباشرة
  │
messages ──────────── لا توجد علاقات مباشرة
  │
skills ────────────── لا توجد علاقات مباشرة
  │
settings ──────────── تخزين مفتاح-قيمة
```

## الجداول

### 1. users (المستخدمون)

يخزن بيانات صلاحيات المشرف للوحة التحكم.

| العمود | النوع | القيود | الوصف |
|--------|------|--------|-------|
| id | UUID | PK, DEFAULT uuid_generate_v4() | معرف فريد |
| email | VARCHAR(255) | UNIQUE, NOT NULL | بريد الدخول |
| password_hash | VARCHAR(255) | NOT NULL | تشفير bcrypt |
| name | VARCHAR(255) | NOT NULL | الاسم المعروض |
| role | VARCHAR(50) | DEFAULT 'admin' | دور المستخدم |
| created_at | TIMESTAMP | DEFAULT NOW() | تاريخ إنشاء الحساب |
| updated_at | TIMESTAMP | DEFAULT NOW() | آخر تحديث |

**الفهارس**: UNIQUE على email

**البيانات الأولية**:
```
email: admin@tareqalomari.dev
password: admin123 (مشفّر بـ bcrypt)
name: Tareq Al-Omari
```

### 2. projects (المشاريع)

يخزن مشاريع Portfolio مع محتوى ثنائي اللغة.

| العمود | النوع | القيود | الوصف |
|--------|------|--------|-------|
| id | UUID | PK, DEFAULT uuid_generate_v4() | معرف فريد |
| title_en | VARCHAR(255) | NOT NULL | العنوان بالإنجليزية |
| title_ar | VARCHAR(255) | NOT NULL | العنوان بالعربية |
| slug | VARCHAR(255) | UNIQUE, NOT NULL | معرف صديق لـ URL |
| description_en | TEXT | — | الوصف الكامل بالإنجليزية |
| description_ar | TEXT | — | الوصف الكامل بالعربية |
| brief_en | VARCHAR(500) | — | وصف مختصر بالإنجليزية |
| brief_ar | VARCHAR(500) | — | وصف مختصر بالعربية |
| role | VARCHAR(100) | — | الدور (فردي/قائد فريق/مساهم) |
| tech_stack | JSONB | DEFAULT '[]' | مصفوفة من تقنيات المشروع |
| year | INTEGER | — | سنة المشروع |
| timeline | VARCHAR(100) | — | المدة الزمنية للتطوير |
| github_url | VARCHAR(500) | — | رابط مستودع GitHub |
| live_url | VARCHAR(500) | — | رابط العرض الحي |
| featured | BOOLEAN | DEFAULT false | عرض على الصفحة الرئيسية |
| display_order | INTEGER | DEFAULT 0 | ترتيب العرض |
| category | VARCHAR(50) | DEFAULT 'backend' | تصنيف المشروع |
| status | VARCHAR(50) | DEFAULT 'published' | منشور/مسودة |
| created_at | TIMESTAMP | DEFAULT NOW() | تاريخ الإنشاء |
| updated_at | TIMESTAMP | DEFAULT NOW() | آخر تحديث |

**الفهارس**: UNIQUE على slug، فهرس على category، فهرس على featured، فهرس على display_order

**قيم التصنيف**: `backend`, `fullstack`, `ai`, `mobile`, `innovative`, `desktop`, `other`

### 3. project_images (صور المشاريع)

يخزن الصور المرتبطة بالمشاريع.

| العمود | النوع | القيود | الوصف |
|--------|------|--------|-------|
| id | UUID | PK, DEFAULT uuid_generate_v4() | معرف فريد |
| project_id | UUID | FK → projects(id) ON DELETE CASCADE | المشروع الأب |
| url | VARCHAR(500) | NOT NULL | رابط الصورة |
| alt_text | VARCHAR(255) | — | نص بديل (إمكانية الوصول) |
| display_order | INTEGER | DEFAULT 0 | ترتيب العرض |

**الفهارس**: فهرس على project_id، CASCADE عند حذف المشروع

### 4. blog_posts (المقالات)

يخزن مقالات المدونة ثنائية اللغة مع المحتوى الكامل.

| العمود | النوع | القيود | الوصف |
|--------|------|--------|-------|
| id | UUID | PK, DEFAULT uuid_generate_v4() | معرف فريد |
| title_en | VARCHAR(255) | NOT NULL | العنوان بالإنجليزية |
| title_ar | VARCHAR(255) | NOT NULL | العنوان بالعربية |
| slug | VARCHAR(255) | UNIQUE, NOT NULL | معرف صديق لـ URL |
| excerpt_en | TEXT | — | ملخص بالإنجليزية |
| excerpt_ar | TEXT | — | ملخص بالعربية |
| content_en | TEXT | — | المحتوى الكامل بالإنجليزية (MDX) |
| content_ar | TEXT | — | المحتوى الكامل بالعربية (MDX) |
| cover_image | VARCHAR(500) | — | رابط الصورة الرئيسية |
| tags | JSONB | DEFAULT '[]' | مصفوفة من الوسوم |
| published | BOOLEAN | DEFAULT false | حالة النشر |
| published_at | TIMESTAMP | — | تاريخ النشر |
| created_at | TIMESTAMP | DEFAULT NOW() | تاريخ الإنشاء |
| updated_at | TIMESTAMP | DEFAULT NOW() | آخر تحديث |

**الفهارس**: UNIQUE على slug، فهرس على published، فهرس على published_at، فهرس GIN على tags

### 5. messages (الرسائل)

يخزن رسائل نموذج الاتصال.

| العمود | النوع | القيود | الوصف |
|--------|------|--------|-------|
| id | UUID | PK, DEFAULT uuid_generate_v4() | معرف فريد |
| name | VARCHAR(255) | NOT NULL | اسم المرسل |
| email | VARCHAR(255) | NOT NULL | بريد المرسل |
| subject | VARCHAR(500) | — | موضوع الرسالة |
| message | TEXT | NOT NULL | نص الرسالة |
| is_read | BOOLEAN | DEFAULT false | مقروءة من قبل المشرف |
| replied | BOOLEAN | DEFAULT false | تم الرد على المرسل |
| created_at | TIMESTAMP | DEFAULT NOW() | وقت الاستلام |

**الفهارس**: فهرس على is_read، فهرس على created_at

### 6. skills (المهارات)

يخزن المهارات التقنية مع مستويات الكفاءة.

| العمود | النوع | القيود | الوصف |
|--------|------|--------|-------|
| id | UUID | PK, DEFAULT uuid_generate_v4() | معرف فريد |
| name | VARCHAR(255) | NOT NULL | اسم المهارة (مثال: ".NET (C#)") |
| category | VARCHAR(50) | NOT NULL | تصنيف المهارة |
| proficiency | INTEGER | CHECK 1-5, DEFAULT 3 | المستوى (1=مبتدئ، 5=خبير) |
| display_order | INTEGER | DEFAULT 0 | ترتيب العرض |
| icon | VARCHAR(255) | — | معرف الأيقونة (اختياري) |

**الفهارس**: فهرس على category، فهرس على display_order

**قيم التصنيف**: `language`, `framework`, `database`, `devops`, `ai`, `tool`, `cloud`, `other`

### 7. settings (الإعدادات)

مخزن مفتاح-قيمة للإعدادات العامة للموقع.

| العمود | النوع | القيود | الوصف |
|--------|------|--------|-------|
| key | VARCHAR(255) | PK | مفتاح الإعداد |
| value | JSONB | NOT NULL | قيمة الإعداد (JSON) |

**البيانات الأولية**:

| key | value (JSON) |
|-----|--------------|
| site_title | "طارق العمري - مهندس برمجيات" |
| site_description | "موقع طارق العمري الشخصي" |
| site_title_en | "Tareq Al-Omari - Software Engineer" |
| site_description_en | "Tareq Al-Omari's Personal Portfolio" |
| email | "tareq@tareqalomari.dev" |
| social_github | "" |
| social_linkedin | "" |
| social_twitter | "" |
| about_text_ar | "مهندس برمجيات واجهات خلفية..." |
| about_text_en | "Backend Software Engineer..." |
| hero_tagline_ar | "مهندس واجهات خلفية. محلل مشاكل بالذكاء الاصطناعي." |
| hero_tagline_en | "Backend Engineer. AI Problem Solver." |

## سكريبت إنشاء SQL

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title_en VARCHAR(255) NOT NULL,
  title_ar VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description_en TEXT,
  description_ar TEXT,
  brief_en VARCHAR(500),
  brief_ar VARCHAR(500),
  role VARCHAR(100),
  tech_stack JSONB DEFAULT '[]',
  year INTEGER,
  timeline VARCHAR(100),
  github_url VARCHAR(500),
  live_url VARCHAR(500),
  featured BOOLEAN DEFAULT false,
  display_order INTEGER DEFAULT 0,
  category VARCHAR(50) DEFAULT 'backend',
  status VARCHAR(50) DEFAULT 'published',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE project_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  url VARCHAR(500) NOT NULL,
  alt_text VARCHAR(255),
  display_order INTEGER DEFAULT 0
);

CREATE TABLE blog_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title_en VARCHAR(255) NOT NULL,
  title_ar VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  excerpt_en TEXT,
  excerpt_ar TEXT,
  content_en TEXT,
  content_ar TEXT,
  cover_image VARCHAR(500),
  tags JSONB DEFAULT '[]',
  published BOOLEAN DEFAULT false,
  published_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  subject VARCHAR(500),
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  replied BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE skills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL,
  proficiency INTEGER DEFAULT 3 CHECK (proficiency >= 1 AND proficiency <= 5),
  display_order INTEGER DEFAULT 0,
  icon VARCHAR(255)
);

CREATE TABLE settings (
  key VARCHAR(255) PRIMARY KEY,
  value JSONB NOT NULL
);

-- الفهارس
CREATE INDEX idx_projects_category ON projects(category);
CREATE INDEX idx_projects_featured ON projects(featured);
CREATE INDEX idx_projects_order ON projects(display_order);
CREATE INDEX idx_project_images_project ON project_images(project_id);
CREATE INDEX idx_blog_posts_published ON blog_posts(published);
CREATE INDEX idx_blog_posts_published_at ON blog_posts(published_at);
CREATE INDEX idx_messages_is_read ON messages(is_read);
CREATE INDEX idx_messages_created ON messages(created_at);
CREATE INDEX idx_skills_category ON skills(category);
CREATE INDEX idx_skills_order ON skills(display_order);
```

## علاقات البيانات وسلامتها

| القيد | النوع | الوصف |
|-------|------|-------|
| projects.slug | UNIQUE | يمنع تكرار روابط URL |
| projects.id → project_images.project_id | FOREIGN KEY | CASCADE delete — حذف المشروع يحذف صوره |
| settings.key | PRIMARY KEY | لا يوجد إعدادات مكررة |
| skills.proficiency | CHECK | القيمة يجب أن تكون بين 1 و 5 |

## استراتيجية الترحيل

### التطوير
```bash
node src/config/migrate.js   # إنشاء جميع الجداول + البيانات الأولية
node src/config/seed.js      # تعبئة بيانات نموذجية
```

### الإنتاج
```bash
NODE_ENV=production node src/config/migrate.js
```

### إضافة أعمدة جديدة
1. أضف العمود إلى SQL في migrate.js
2. شغّل migrate مرة أخرى (الجداول تستخدم IF NOT EXISTS، الأعمدة تستخدم ALTER TABLE)
3. حدّث المتحكم المقابل إذا لزم الأمر

### استراتيجية النسخ الاحتياطي
```bash
pg_dump tareq_portfolio > backup_$(date +%Y%m%d).sql
```

## تحسين الأداء

| التحسين | التنفيذ |
|---------|--------|
| تجميع الاتصالات | pg Pool (وليس Client) |
| استعلامات مفهرسة | جميع أعمدة WHERE/ORDER BY مفهرسة |
| فهرسة JSONB | فهرس GIN على أعمدة JSONB للبحث في الوسوم |
| التقسيم إلى صفحات | LIMIT/OFFSET مع استعلام COUNT |
| المشاهدات المادية | غير مطلوبة في هذا النطاق |
| التخزين المؤقت | تخزين مؤقت على مستوى التطبيق للإعدادات |
| حدود الاتصال | الحد الأقصى للمجموعة: 20 اتصالاً |

## اعتبارات مستقبلية للمخطط

| الميزة | التغييرات المطلوبة |
|--------|-------------------|
| تصنيفات للمدونة | إضافة جدول `categories` + FK في blog_posts |
| تعليقات على المدونة | إضافة جدول `comments` |
| مشتركي النشرة البريدية | إضافة جدول `subscribers` |
| أحداث التحليلات | إضافة جدول `page_views` |
| إعدادات Portfolio | إضافة المزيد من الصفوف لجدول settings |
| مكتبة وسائط | إضافة جدول `media` للأصول القابلة لإعادة الاستخدام |
| عدة مشرفين | إضافة حقل role + جدول صلاحيات |

## التوصيات

1. **استخدم دائمًا استعلامات ذات معاملات** — لا تقم أبدًا بتسلسل سلاسل SQL
2. **أضف الفهارس مبكرًا** — قبل أن يكبر حجم البيانات
3. **استخدم JSONB للحقول المرنة** — tech_stack و tags يستفيدان من هذا
4. **حدد القيم الافتراضية المناسبة** — featured=false, published=false, display_order=0
5. **خطط للحذف الناعم (Soft Deletes)** — إذا ظهرت حاجة للحذف، أضف عمود `deleted_at`
6. **نسخ احتياطي منتظم** — أسبوعيًا على الأقل للإنتاج
7. **راقب الاستعلامات البطيئة** — إضافة PostgreSQL `pg_stat_statements`
